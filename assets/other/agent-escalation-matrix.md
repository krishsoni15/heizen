<!--
escalation.md: an escalation matrix template from Heizen (heizen.work).
Decide, before deployment, what an AI agent may do alone, what it must ask about, and what it must never touch.
-->

# Agent Escalation Matrix

Workflow: <name>   Agent: <name>   Owner: <role>   Last reviewed: <date>

## The four levels

| Level | Name | Meaning |
|---|---|---|
| L0 | Observe | Agent reads and reports. Takes no action. |
| L1 | Suggest | Agent prepares the action. A human clicks to execute. |
| L2 | Act and notify | Agent acts within rules and tells the owner after. |
| L3 | Act silently | Agent acts within rules. Shows up in the audit log and weekly summary only. |

New agents start at L0 or L1. Move a decision up one level only after it meets the accuracy bar for a set number of weeks.

## Decision matrix

| Decision | Value or risk band | Level today | Target level | Approver if L1 | Promotion criteria |
|---|---|---|---|---|---|
| Accept supplier confirmation within tolerance | Any | L1 | L3 | Buyer | 98% buyer agreement over 4 weeks |
| Send supplier reminder | Any | L2 | L3 | | 2 weeks without complaint |
| Accept later date than need date | Cover > 10 days | L1 | L2 | Planner | |
| Accept later date than need date | Cover <= 10 days | L1 | L1 | Planner | Stays human |
| Release invoice hold | < $<X> | L1 | L2 | AP | |
| Release invoice hold | >= $<X> | L1 | L1 | AP lead | Stays human |
| Customer delay notice | Strategic account | L1 | L1 | Account owner | Stays human |
| Customer delay notice | Other | L1 | L2 | CS lead | |
| <add rows> | | | | | |

## Never (any level)
- Change vendor bank details
- Change prices on POs or sales orders
- Approve anything above the agent's delegated limit
- Send external messages that create a commitment (price, date, quantity) not already in a system of record
- <add your own>

## Kill switch
- **Who can pause the agent:** <roles>
- **How:** <button, command, ticket>
- **What happens to work in progress:** <returns to human queue>

## Escalation routes
| Trigger | Route to | Channel | Response time expected |
|---|---|---|---|
| Rule conflict | Workflow owner | <Teams / Slack / email> | |
| Data missing | Data owner | | |
| Low confidence | Approver for that decision | | |
| System error | IT support | | |

---
From Heizen, AI coworkers for supply chain. We design every coworker with a matrix like this, and move decisions up a level only when your team agrees. heizen.work
