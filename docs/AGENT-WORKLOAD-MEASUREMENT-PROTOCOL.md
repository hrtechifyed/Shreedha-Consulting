# ARIA agent workload measurement — evidence-first protocol (draft)

**Status:** Proposed research-informed measurement protocol, **not** an accepted industry standard, independently validated algorithm, or production certification. All examples are fictional. No change to live decision thresholds is authorized by this document.

## Why utilization alone is insufficient

The existing ARIA prototype computes `100 × committed demand / (capacity − reserve)` in declared comparable units. Its <60%, 60–<85%, 85–100%, >100–120%, and >120% bands are **illustrative policy heuristics**. The separate legacy v1 >100% rule is not a universal benchmark. The planning prototype's three-period overload trigger is likewise a configurable hypothesis, not a scientifically established threshold. The planner's 25/20/20/15/10/10 composite is a transparent demonstration, **not** a validated performance or load score. Never infer overload from tokens or tool calls alone.

## Per-task event record (synthetic or consented, redacted)

| Dimension | Capture | Interpretation / caution |
| --- | --- | --- |
| Task context | Task type, version, difficulty rubric, dependencies, ambiguity, arrival time, deadline, priority | Separate intrinsic complexity from unclear instructions; difficulty is a rubric, not an objective constant. |
| Demand | Arrival rate, queue depth, steps required, estimated effort, reserved capacity and planning horizon | Match units and horizons; do not transfer percentage points between agents. |
| Effort | Model calls, tool calls, input/output tokens, retries, handoffs | Resource consumption is not task success or difficulty by itself. |
| Time and money | Queue wait, wall-clock latency, tool latency, compute/API spend, currency, price basis | Record rate limits and provider/model changes; zero spend is not zero resource cost. |
| Outcomes | Completion, independent quality review, errors, severity, retries, policy violations, human escalation | Distinguish task completed from task correct and authorized. |
| Efficiency | Cost per **successful and reviewed** task; redundant step count and cost; throughput per fixed window | Define success and redundancy *before* measurement; do not optimize away safety checks. |
| Governance | Scope at dispatch, grant revision, accountable leader, business decision owner, HR process owner where applicable, approval, independent reviewer | Permission and segregation of duties are hard gates, not weights in an efficiency score. |

## Evaluation protocol

1. Pre-register the task mix, difficulty rubric, fixed model/version/settings, tools, time window, service limits and success rubric. Stratify results by task type and difficulty.
2. Execute **repeated** fictional or explicitly authorized runs per stratum. Record raw counts and missing observations; do not claim statistical certainty from a handful of runs.
3. Report **median, p90 and p95** for latency, tool calls, tokens, retries and cost, alongside sample size, success/error rates and independently reviewed quality. State how censored/time-out runs are counted.
4. Evaluate available throughput against arrival rate, queue depth, latency objectives, error budget, deadlines and reserve. Use *observed* sustainable capacity for a declared time horizon; keep demand uncertainty visible.
5. Apply non-negotiable permission, approval, conflict-of-interest, human accountability and quality gates **before** capacity-based delegation. Block or escalate when evidence is missing; never treat high utilization as authority to override controls.
6. Compare candidate assignment policies against a documented baseline: completion quality, p95 latency, cost per successful task, safety violations, human review load and missed deadlines. Report tradeoffs **separately**, without an arbitrary all-in-one score.
7. Recalibrate illustrative utilization bands and sustained overload triggers only after enough task-specific observations and independent challenge. Record version, change rationale, counterexamples and reviewer independence.
8. Validate on held-out cases, including revoked/restored permissions, partial transfer, hidden review conflict, high token usage with low complexity, low token usage with failure, bursty arrival and heavy-tail tool calls.

## Practical decision matrix

| Observation | Interpretation | Recommended response |
| --- | --- | --- |
| High reported utilization, low queue, good p95 latency and quality | May be efficient, not necessarily overloaded | Monitor; do not automatically delegate. |
| Low utilization, high error/retry rate | Spare capacity is not proof of suitability | Review quality, capability and task fit. |
| Long queue, rising p95 latency, missed deadlines across periods | Potential overload, subject to demand/capacity evidence | Check capacity, reprioritize, queue or propose eligible delegation. |
| High tokens/tool calls but successful complex tasks | Could be legitimate complexity | Compare within difficulty group; investigate redundant steps. |
| Recipient has headroom but lacks scope/independence | Ineligible regardless of load | Block transfer and escalate to human owner. |
| Missing telemetry, incompatible units or too few runs | Insufficient evidence | Withhold load classification; request measurements. |

## Research leads supplied for independent verification

- AAAI 2026 paper on intrinsic versus extraneous cognitive load for tool-use agents: https://ojs.aaai.org/index.php/AAAI/article/download/40650/44611 ; https://arxiv.org/html/2601.20412
- Empirical GitHub Copilot coding-agent tool/model-call distributions: https://arxiv.org/html/2608.00101
- Redundant steps and token waste in agent runs: https://arxiv.org/pdf/2611.07238

**Citation status:** These are candidate references supplied for review; ARIA has **not** independently verified the papers' claims, applicability, peer-review status, or transferability to ARIA's agents. The protocol above is a synthesis, not a claim that any paper establishes ARIA's thresholds.

## Independent reviewer questions

What would falsify the 60/85/100/120% bands? What is the minimum sample size by task family? How should burst traffic and shared resource bottlenecks affect effective capacity? What safety checks look redundant but must never be removed? Which outcomes should be compared as a Pareto frontier rather than collapsed into a score?

Post reproducible fictional challenges to https://github.com/hrtechifyed/Shreedha-Consulting/issues/16 . No personal data, external agent actions, credentials, fees or production changes.
