<!--
hitl-spec.md: a human-in-the-loop design spec template from Heizen (heizen.work).
Use it to design how people and an AI coworker share a workflow: who sees what, when, and how they approve or correct it.
-->

# Human-in-the-Loop Design Spec

Workflow: <name>   AI coworker: <name>   Business owner: <name>   Date: <date>

## 1. Where humans stay in the loop
| Decision point | Why a human | Approver role | Max wait before escalation |
|---|---|---|---|
| | <risk, judgment, relationship, regulation> | | |

## 2. What the human sees
For each approval, the coworker must show:
- The recommendation, in one sentence
- The evidence (source documents, values compared, rule applied)
- The alternatives it considered
- Its confidence and why
- What happens if the human does nothing

Design check: can the approver decide in under 30 seconds for a routine case? If not, simplify the view.

## 3. Where approvals happen
| Channel | Used for | Notes |
|---|---|---|
| <Teams / Slack> | Fast approvals | Approve, reject, edit buttons |
| <Email> | Supplier-facing drafts | |
| <ERP work queue> | Transactions | |
| <Dashboard> | Bulk review | |

Rule: meet people where they already work. Don't add a new tool unless there's no alternative.

## 4. Corrections and learning
- When a human rejects or edits, capture why (choose a reason plus optional note).
- Weekly: review corrections, decide whether to change a rule, add an exception, or leave as judgment.
- Monthly: decide whether any decision type can move to a higher autonomy level (see escalation.md).

## 5. Load and fatigue
- **Expected approvals per person per day:** <N>
- If approvals exceed <N>, batch them or adjust thresholds
- Watch for rubber-stamping: if approval time drops near zero and acceptance is near 100%, sample-check those approvals

## 6. Failure modes
| Failure | Detection | Response |
|---|---|---|
| Approver unavailable | No response in <X> hours | Route to backup |
| Coworker low confidence | Confidence below <X> | Route to expert with explanation |
| System outage | Health check | Pause and return work to manual queue |
| Disagreement between approvers | Conflicting decisions | Escalate to business owner; add rule |

## 7. Audit
Every action logs: who (agent or person), what, when, evidence, rule, approver if any. Retained for <period>.

---
From Heizen, AI coworkers for supply chain. Heizen designs human-in-the-loop into every coworker from day one. heizen.work
