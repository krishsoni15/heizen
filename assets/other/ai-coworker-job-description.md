<!--
job.md: an AI Coworker Job Description template from Heizen (heizen.work).
Write one of these before you deploy any AI agent into a supply chain workflow.
If you can't fill it in, the workflow isn't ready for an agent yet.
A filled-in example follows the template.
-->

# AI Coworker Job Description

## Role
- **Title:** <e.g. PO Confirmation Coworker>
- **Team:** <Procurement, Plant 2>
- **Reports to (human manager):** <name, role>
- **Works alongside:** <roles>

## Responsibility
One sentence. What business outcome does this coworker own?
> <e.g. Every open PO line has a supplier confirmation that matches the PO, or a human is working on it.>

## Scope
| In scope | Out of scope |
|---|---|
| | |

## Daily work
1. <trigger and action>
2.
3.

## Systems and access
| System | Access | Why |
|---|---|---|
| <ERP> | Read POs; update confirmation fields only | |
| <Email> | Read supplier inbox; send from shared mailbox | |

## Authority
| The coworker may do alone | Needs approval from | Must never do |
|---|---|---|
| | | |

## Rules it follows
Link to rules.md. List the rule IDs.

## Escalation
| Situation | Escalate to | How | Within |
|---|---|---|---|

## KPIs
| Measure | Definition | Target | Reviewed |
|---|---|---|---|

## Evidence and audit
What it records for every action so a human can check it later.

## Onboarding plan
- Week 1 to 2: shadow mode (suggests, human acts)
- Week 3 to 4: acts on low-risk cases, human reviews daily
- Week 5 onward: acts within authority, weekly review

## Performance review
Who reviews it, how often, and what triggers retraining or a rules update.

---

# Example: PO Confirmation Coworker

**Team:** Procurement, direct materials. **Reports to:** Procurement Manager. **Works alongside:** 4 buyers, 2 supply planners.

**Responsibility:** Every open PO line has a supplier confirmation that matches the PO, or a buyer is working on it.

| In scope | Out of scope |
|---|---|
| Direct material POs at plants 1 and 2 | Capital and services POs |
| Confirmations by email, portal and EDI | Price negotiations |

**Daily work**
1. 07:00: read new confirmations from email, portal and EDI
2. Compare each to the PO using rules R07 to R13
3. Accept within-tolerance lines and update the confirmation fields
4. Chase missing confirmations with suppliers
5. Send buyers a ranked queue of exceptions with a recommendation for each
6. 16:00: summary to the procurement manager

**Authority**

| Alone | Needs approval | Never |
|---|---|---|
| Accept confirmations within tolerance | Accept price outside tolerance (buyer) | Change PO price or supplier |
| Send reminders to suppliers | Accept date later than need date (planner) | Accept substitute items |
| Update confirmed date and quantity within rules | | Change vendor master data |

**KPIs**

| Measure | Definition | Target |
|---|---|---|
| Confirmation coverage | Open lines with a valid confirmation | Set from baseline after 4 weeks |
| Exception age | Median hours an exception waits for a human | Set from baseline |
| Accuracy | Sampled actions a buyer agrees with | Reviewed weekly |

**Evidence:** for every action, the source document, rule applied, before and after values, and timestamp.

---
This is how Heizen thinks about AI in supply chain: not tools, but coworkers that own a specific business responsibility, the way someone on your team would. heizen.work
