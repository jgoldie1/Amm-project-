# HoloGPT research and evaluation protocol
Research reviewed at abstract level; these are inspirations, not claims of reproduced results or full paper implementations.
- RouteLLM https://arxiv.org/abs/2406.18665: compare routers using held-out quality and cost, not latency alone.
- Conservative Q-Learning https://arxiv.org/abs/2006.04779: avoid extrapolation from sparse offline evidence; existing tabular one-step prototype is NOT CQL.
- FrugalGPT https://arxiv.org/abs/2305.05176: cost-budgeted escalation with measured quality.
- Llumnix https://arxiv.org/abs/2406.03243: record queue delay and p95/p99 under competing workloads.
- PagedAttention https://arxiv.org/abs/2309.06180: candidate only for compatible self-hosted inference.
- HELM https://arxiv.org/abs/2211.09110: multi-dimensional evaluation rather than a single ungrounded intelligence claim.
## Test protocol
Freeze release SHA, prompt set, model IDs, tool permissions, budget, and workload. Use separate tuning and evaluation cases. Compare fixed provider, existing deterministic routing, and offline candidate; repeat paired cases under comparable load. Record accuracy, citation grounding, robustness, privacy/security, task completion, latency (TTFT and p50/p95/p99 total), cost per successful task, and accessibility. Include fairness, calibration and harmful-output review as separate reports. Report sample counts, failure rates, uncertainty and evidence artifacts. No real credentials or personal documents in fixtures. No automatic promotion from synthetic results.
## Rating
Run node --test tests/hologpt-research-scorecard.test.mjs from amm-omniverse. The evaluator requires held-out non-synthetic, same-version evidence, minimum 20 cases per dimension and explicit zero critical security failures and unauthorized writes. These are provisional minimums, not statistical certification. Inputs must be independently validated; a string artifact reference does not prove the artifact exists. A rating is not a model leaderboard or security certification. Critical failures block release; additional production, privacy and performance gates remain necessary.
