import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.55.0";

const headers = { "content-type": "application/json" };
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers });

const allowedClaimTypes = new Set([
  "detention", "layover", "tonu", "stop_off", "driver_assist",
  "lumper", "tolls", "parking", "redelivery", "storage", "washout", "other",
]);
const adminRoles = new Set(["hr_admin", "fleet_admin", "payroll_admin", "workforce_admin"]);

function hasRole(user: { app_metadata?: Record<string, unknown> }, roles: Set<string>) {
  const metadata = user.app_metadata ?? {};
  const values = [
    ...(Array.isArray(metadata.roles) ? metadata.roles : []),
    metadata.role,
  ];
  return values.some((value) => typeof value === "string" && roles.has(value));
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return json({ error: "POST required" }, 405);

  const authorization = req.headers.get("Authorization") ?? "";
  if (!authorization.startsWith("Bearer ")) return json({ error: "Authentication required" }, 401);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !anonKey || !serviceKey) return json({ error: "Backend configuration unavailable" }, 503);

  const userClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const admin = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: authData, error: authError } = await userClient.auth.getUser();
  const user = authData.user;
  if (authError || !user) return json({ error: "Valid user session required" }, 401);

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) return json({ error: "JSON object required" }, 400);
  const action = String(body.action ?? "");

  if (action === "submit_claim") {
    const claimType = String(body.claimType ?? "");
    const shipmentReference = String(body.shipmentReference ?? "").trim();
    const idempotencyKey = String(body.idempotencyKey ?? "").trim();
    const requestedAmountCents = Number(body.requestedAmountCents);
    const freeTimeMinutes = Number(body.freeTimeMinutes ?? 0);
    const rateCentsPerHour = Number(body.rateCentsPerHour ?? 0);
    const driverShareBasisPoints = Number(body.driverShareBasisPoints ?? 10000);
    const evidenceManifest = body.evidenceManifest ?? [];

    if (!allowedClaimTypes.has(claimType)) return json({ error: "Unsupported accessorial claim type" }, 400);
    if (!shipmentReference || shipmentReference.length > 120) return json({ error: "Valid shipment reference required" }, 400);
    if (!idempotencyKey || idempotencyKey.length > 120) return json({ error: "Idempotency key required" }, 400);
    if (!Number.isSafeInteger(requestedAmountCents) || requestedAmountCents < 0) return json({ error: "Requested amount must be non-negative integer cents" }, 400);
    if (!Number.isInteger(freeTimeMinutes) || freeTimeMinutes < 0 || freeTimeMinutes > 100000) return json({ error: "Invalid free-time minutes" }, 400);
    if (!Number.isInteger(rateCentsPerHour) || rateCentsPerHour < 0) return json({ error: "Invalid hourly rate" }, 400);
    if (!Number.isInteger(driverShareBasisPoints) || driverShareBasisPoints < 0 || driverShareBasisPoints > 10000) return json({ error: "Driver share must be 0–10000 basis points" }, 400);
    if (!Array.isArray(evidenceManifest) || evidenceManifest.length > 30 || evidenceManifest.some((item) => typeof item !== "string" || item.length > 500 || !item.startsWith(`${user.id}/`))) {
      return json({ error: "Evidence must be a list of up to 30 storage object references" }, 400);
    }

    const payload = {
      driver_user_id: user.id,
      claim_type: claimType,
      shipment_reference: shipmentReference,
      contract_reference: typeof body.contractReference === "string" ? body.contractReference.slice(0, 120) : null,
      arrived_at: body.arrivedAt ?? null,
      released_at: body.releasedAt ?? null,
      free_time_minutes: freeTimeMinutes,
      rate_cents_per_hour: rateCentsPerHour,
      requested_amount_cents: requestedAmountCents,
      driver_share_basis_points: driverShareBasisPoints,
      currency: "USD",
      status: "submitted",
      evidence_manifest: evidenceManifest,
      driver_notes: typeof body.driverNotes === "string" ? body.driverNotes.slice(0, 2000) : null,
      idempotency_key: idempotencyKey,
    };

    const { data, error } = await admin
      .from("streetverse_driver_accessorial_claims")
      .upsert(payload, { onConflict: "driver_user_id,idempotency_key", ignoreDuplicates: true })
      .select("*")
      .maybeSingle();
    if (error) return json({ error: "Claim could not be recorded" }, 500);
    if (data) return json({ claim: data, replayed: false }, 201);

    const { data: existing, error: lookupError } = await admin
      .from("streetverse_driver_accessorial_claims")
      .select("*")
      .eq("driver_user_id", user.id)
      .eq("idempotency_key", idempotencyKey)
      .single();
    if (lookupError || !existing) return json({ error: "Idempotency lookup failed" }, 500);
    return json({ claim: existing, replayed: true });
  }

  if (action === "list_my_claims") {
    const { data, error } = await admin
      .from("streetverse_driver_accessorial_claims")
      .select("id,claim_type,shipment_reference,requested_amount_cents,approved_amount_cents,currency,status,created_at,reviewed_at,paid_at")
      .eq("driver_user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) return json({ error: "Claims could not be loaded" }, 500);
    return json({ claims: data ?? [] });
  }

  if (action === "review_claim") {
    if (!hasRole(user, adminRoles)) return json({ error: "Workforce reviewer authorization required" }, 403);
    const claimId = String(body.claimId ?? "");
    const decision = String(body.decision ?? "");
    const allowedDecisions = new Set(["approved", "rejected", "disputed"]);
    if (!claimId || !allowedDecisions.has(decision)) return json({ error: "Claim ID and valid decision required" }, 400);

    const { data: claim, error: readError } = await admin
      .from("streetverse_driver_accessorial_claims")
      .select("id,requested_amount_cents,status")
      .eq("id", claimId)
      .single();
    if (readError || !claim) return json({ error: "Claim not found" }, 404);
    if (!["submitted", "under_review", "disputed"].includes(claim.status)) return json({ error: "Claim is not reviewable in its current state" }, 409);

    const approvedAmount = decision === "approved" ? Number(body.approvedAmountCents) : null;
    if (decision === "approved" && (!Number.isSafeInteger(approvedAmount) || approvedAmount < 0 || approvedAmount > claim.requested_amount_cents)) {
      return json({ error: "Approved amount must be non-negative integer cents and cannot exceed the requested amount" }, 400);
    }
    const { data, error } = await admin
      .from("streetverse_driver_accessorial_claims")
      .update({
        status: decision,
        approved_amount_cents: approvedAmount,
        reviewer_user_id: user.id,
        reviewed_at: new Date().toISOString(),
        review_note: typeof body.reviewNote === "string" ? body.reviewNote.slice(0, 2000) : null,
      })
      .eq("id", claimId)
      .select("id,status,requested_amount_cents,approved_amount_cents,driver_share_basis_points,reviewer_user_id,reviewed_at")
      .single();
    if (error) return json({ error: "Claim review could not be saved" }, 500);
    return json({ claim: data, note: "Approval records a reviewed amount only; it does not initiate payroll or transfer funds." });
  }

  if (action === "create_onboarding") {
    if (!hasRole(user, adminRoles)) return json({ error: "HR authorization required" }, 403);
    const userId = String(body.userId ?? "");
    const workerType = String(body.workerType ?? "");
    const roleCode = String(body.roleCode ?? "").trim();
    if (!userId || !roleCode || roleCode.length > 80) return json({ error: "User ID and role code required" }, 400);
    if (!["employee", "owner_operator", "contractor", "applicant"].includes(workerType)) return json({ error: "Invalid worker type" }, 400);
    const { data, error } = await admin
      .from("streetverse_workforce_onboarding")
      .upsert({ user_id: userId, worker_type: workerType, role_code: roleCode, onboarding_status: "draft" }, { onConflict: "user_id,role_code", ignoreDuplicates: true })
      .select("id,user_id,worker_type,role_code,onboarding_status,training_status,created_at")
      .single();
    if (error) return json({ error: "Onboarding record could not be created" }, 500);
    return json({ onboarding: data }, 201);
  }

  return json({ error: "Unsupported action" }, 400);
});
