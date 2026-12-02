# Locked release and failback policy
- Preserve original source, assets and historical story canon.
- Keep Quantum Mecha, Robotec, 32-franchise football, Volcano controls, StoryWeb and first customer-ready website in scope.
- Record exact candidate SHA, required check outcomes, previous production deployment ID and database compatibility before promotion.
- Block promotion on failed, missing, cancelled or pending required checks. Never bypass branch protection.
- Require browser acceptance for controller, save/reload, navigation and XR claims; capability probes are not XR acceptance.
- No destructive migrations or real payment/registrar actions in regression runs.
- If post-release smoke fails, stop further promotion and restore the recorded known-good deployment only after verifying database compatibility and authorization. Do not automatically revert database writes.
- Keep failed candidate and evidence for diagnosis; use a new repair commit rather than force pushing.
- This document is a procedure, not an installed automatic rollback mechanism.
