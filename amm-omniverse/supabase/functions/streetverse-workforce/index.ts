import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.55.0";

const allowedOrigins = new Set(
  (Deno.env.get("CORS_ALLOWED_ORIGINS") ?? "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
);
const corsHeaders = (origin: string | null) => {
  const headers: Record<string, string> = {
    "content-type": "application/json",
    "vary": "Origin",
  };
  if (origin && allowedOrigins.has(origin)) {
    headers["access-control-allow-origin"] = origin;
    headers["access-control-allow-headers"] = "authorization, apikey, x-client-info, content-type";
    headers["access-control-allow-methods"] = "POST, OPTIONS";
    headers["access-control-max-age"] = "600";
  }
  return headers;
};
const json = (body: unknown, status = 200, origin: string | null = null) =>
  new Response(JSON.stringify(body), { status, headers: corsHeaders(origin) });
const validTimestamp = (value: unknown): value is string =>
  typeof value === "string" && value.length <= 40 && Number.isFinite(Date.parse(value));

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
  const origin = req.headers.get("Origin");
  if (origin && !allowedOrigins.has(origin)) return json({ error: "Origin not allowed" }, 403);
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders(origin) });
  }
  if (req.method !== "POST") return json({ error: "POST required" }, 405, origin);

  const contentType = req.headers.get("Content-Type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) return json({ error: "Content-Type must be application/json" }, 415, origin);
  const contentLength = Number(req.headers.get("Content-Length") ?? "0");
  if (contentLength > 65536) return json({ error: "Request body too large" }, 413, origin);
  const authorization = req.headers.get("Authorization") ?? "";
  if (!authorization.startsWith("Bearer ")) return json({ error: "Authentication required" }, 401, origin);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !anonKey || !serviceKey) return json({ error: "Backend configuration unavailable" }, 503, origin);

  const userClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const admin = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: authData, error: authError } = await userClient.auth.getUser();
  const user = authData.user;
  if (authError || !user) return json({ error: "Valid user session required" }, 401, origin);

  const rawBody = await req.text();
  if (new TextEncoder().encode(rawBody).byteLength > 65536) return json({ error: "Request body too large" }, 413, origin);
  let body: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(rawBody);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("invalid body");
    body = parsed as Record<string, unknown>;
  } catch {
    return json({ error: "Valid JSON object required" }, 400, origin);
  }
  const action = String(body.action ?? "");

  if (action === "submit_claim") {
    const claimType = String(body.claimType ?? "");
    const shipmentReference = String(body.shipmentReference ?? "").trim();
    const idempotencyKey = String(body.idempotencyKey ?? "").trim();
    const requestedAmountCents = Number(body.requestedAmountCents);
    const freeTimeMinutes = Number(body.freeTimeMinutes ?? 0);
    const rateCentsPerHour = Number(body.rateCentsPerHour ?? 0);
    const evidenceManifest = body.evidenceManifest ?? [];

    if (!allowedClaimTypes.has(claimType)) return json({ error: "Unsupported accessorial claim type" }, 400, origin);
    if (!shipmentReference || shipmentReference.length > 120) return json({ error: "Valid shipment reference required" }, 400, origin);
    if (!idempotencyKey || idempotencyKey.length > 120) return json({ error: "Idempotency key required" }, 400, origin);
    if (!Number.isSafeInteger(requestedAmountCents) || requestedAmountCents < 0) return json({ error: "Requested amount must be non-negative integer cents" }, 400, origin);
    if (!Number.isInteger(freeTimeMinutes) || freeTimeMinutes < 0 || freeTimeMinutes > 100000) return json({ error: "Invalid free-time minutes" }, 400, origin);
    if (!Number.isInteger(rateCentsPerHour) || rateCentsPerHour < 0) return json({ error: "Invalid hourly rate" }, 400, origin);
    if (body.arrivedAt != null && !validTimestamp(body.arrivedAt)) return json({ error: "Invalid arrival timestamp" }, 400, origin);
    if (body.releasedAt != null && !validTimestamp(body.releasedAt)) return json({ error: "Invalid release timestamp" }, 400, origin);
    if (body.arrivedAt && body.releasedAt && Date.parse(body.releasedAt as string) < Date.parse(body.arrivedAt as string)) return json({ error: "Release cannot precede arrival" }, 400, origin);
    if (!Array.isArray(evidenceManifest) || evidenceManifest.length > 30 || evidenceManifest.some((item) =>
      typeof item !== "string" || item.length > 500 || !item.startsWith(`${user.id}/`) ||
      item.includes("\\") || item.split("").some((character) => character.charCodeAt(0) < 32) ||
      item.split("/").some((segment) => segment === "" || segment === "." || segment === "..")
    )) {
      return json({ error: "Evidence must be a list of safe, user-owned storage object references" }, 400, origin);
    }

    const payload = {
      driver_user_id: user.id,
      claim_type: claimType,
      shipment_reference: shipmentReference,
      contract_reference: typeof body.contractReference === "string" ? body.contractReference.slice(0, 120) : null,
      arrived_at: body.arrivedAt == null ? null : body.arrivedAt,
      released_at: body.releasedAt == null ? null : body.releasedAt,
      free_time_minutes: freeTimeMinutes,
      rate_cents_per_hour: rateCentsPerHour,
      requested_amount_cents: requestedAmountCents,
      driver_share_basis_points: 10000,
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
    if (error) return json({ error: "Claim could not be recorded" }, 500, origin);
    if (data) return json({ claim: data, replayed: false }, 201, origin);

    const { data: existing, error: lookupError } = await admin
      .from("streetverse_driver_accessorial_claims")
      .select("*")
      .eq("driver_user_id", user.id)
      .eq("idempotency_key", idempotencyKey)
      .single();
    if (lookupError || !existing) return json({ error: "Idempotency lookup failed" }, 500, origin);
    const sameTimestamp = (a: unknown, b: unknown) =>
      a == null ? b == null : b != null && Date.parse(String(a)) === Date.parse(String(b));
    const samePayload =
      existing.claim_type === payload.claim_type &&
      existing.shipment_reference === payload.shipment_reference &&
      existing.contract_reference === payload.contract_reference &&
      existing.requested_amount_cents === payload.requested_amount_cents &&
      existing.free_time_minutes === payload.free_time_minutes &&
      existing.rate_cents_per_hour === payload.rate_cents_per_hour &&
      sameTimestamp(existing.arrived_at, payload.arrived_at) &&
      sameTimestamp(existing.released_at, payload.released_at) &&
      JSON.stringify(existing.evidence_manifest ?? []) === JSON.stringify(payload.evidence_manifest);
    if (!samePayload) return json({ error: "Idempotency key was already used for different claim details" }, 409, origin);
    return json({ claim: existing, replayed: true }, 200, origin);
  }

  if (action === "list_my_claims") {
    const { data, error } = await admin
      .from("streetverse_driver_accessorial_claims")
      .select("id,claim_type,shipment_reference,requested_amount_cents,approved_amount_cents,currency,status,created_at,reviewed_at,paid_at")
      .eq("driver_user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) return json({ error: "Claims could not be loaded" }, 500, origin);
    return json({ claims: data ?? [] }, 200, origin);
  }

  if (action === "review_claim") {
    if (!hasRole(user, adminRoles)) return json({ error: "Workforce reviewer authorization required" }, 403, origin);
    const claimId = String(body.claimId ?? "");
    const decision = String(body.decision ?? "");
    const allowedDecisions = new Set(["approved", "rejected", "disputed"]);
    if (!claimId || !allowedDecisions.has(decision)) return json({ error: "Claim ID and valid decision required" }, 400, origin);

    const { data: claim, error: readError } = await admin
      .from("streetverse_driver_accessorial_claims")
      .select("id,requested_amount_cents,status")
      .eq("id", claimId)
      .single();
    if (readError || !claim) return json({ error: "Claim not found" }, 404, origin);
    if (!["submitted", "under_review", "disputed"].includes(claim.status)) return json({ error: "Claim is not reviewable in its current state" }, 409, origin);

    const approvedAmount = decision === "approved" ? Number(body.approvedAmountCents) : null;
    if (decision === "approved" && (!Number.isSafeInteger(approvedAmount) || approvedAmount < 0 || approvedAmount > claim.requested_amount_cents)) {
      return json({ error: "Approved amount must be non-negative integer cents and cannot exceed the requested amount" }, 400, origin);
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
      .in("status", ["submitted", "under_review", "disputed"])
      .select("id,status,requested_amount_cents,approved_amount_cents,driver_share_basis_points,reviewer_user_id,reviewed_at")
      .maybeSingle();
    if (error) return json({ error: "Claim review could not be saved" }, 500, origin);
    if (!data) return json({ error: "Claim was already reviewed; refresh before trying again" }, 409, origin);
    return json({ claim: data, note: "Approval records a reviewed amount only; it does not initiate payroll or transfer funds." }, 200, origin);
  }

  if (action === "create_onboarding") {
    if (!hasRole(user, adminRoles)) return json({ error: "HR authorization required" }, 403, origin);
    const userId = String(body.userId ?? "");
    const workerType = String(body.workerType ?? "");
    const roleCode = String(body.roleCode ?? "").trim();
    const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (!uuidPattern.test(userId) || !roleCode || roleCode.length > 80) return json({ error: "Valid user ID and role code required" }, 400, origin);
    if (!["employee", "owner_operator", "contractor", "applicant"].includes(workerType)) return json({ error: "Invalid worker type" }, 400, origin);
    const { data: targetUser, error: targetUserError } = await admin.auth.admin.getUserById(userId);
    if (targetUserError || !targetUser.user) return json({ error: "Onboarding user not found" }, 404, origin);
    const { data, error } = await admin
      .from("streetverse_workforce_onboarding")
      .upsert({ user_id: userId, worker_type: workerType, role_code: roleCode, onboarding_status: "draft" }, { onConflict: "user_id,role_code", ignoreDuplicates: true })
      .select("id,user_id,worker_type,role_code,onboarding_status,training_status,created_at")
      .maybeSingle();
    if (error) return json({ error: "Onboarding record could not be created" }, 500, origin);
    if (data) return json({ onboarding: data, created: true }, 201, origin);
    const { data: existing, error: lookupError } = await admin
      .from("streetverse_workforce_onboarding")
      .select("id,user_id,worker_type,role_code,onboarding_status,training_status,created_at")
      .eq("user_id", userId)
      .eq("role_code", roleCode)
      .single();
    if (lookupError || !existing) return json({ error: "Existing onboarding record could not be retrieved" }, 500, origin);
    return json({ onboarding: existing, created: false, replayed: true }, 200, origin);
  }

  return json({ error: "Unsupported action" }, 400, origin);
});
