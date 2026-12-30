<!--
exceptions.md: an exceptions playbook template from Heizen (heizen.work).
25 common supply chain exceptions, five per function, with how to recognize them, what to do, and who owns them.
Edit the "what to do" column to match how your team actually works.
-->

# Exceptions Playbook

Owner: <role>   Last reviewed: <date>

How to use: each row is one exception type. "Signal" is how you spot it in data. "First move" is what happens in the first hour. "Owner" decides. "Close when" says what done means.

## Planning

| # | Exception | Signal | First move | Owner | Close when |
|---|---|---|---|---|---|
| P1 | Projected stockout inside lead time | Projected available < 0 within lead time | Check open supply, alternates, other sites | Supply planner | Covered or customer informed |
| P2 | Excess inventory | Weeks of supply > target band | Review open POs to defer or cancel | Supply planner | Plan within band |
| P3 | Forecast change above threshold | Change vs last cycle > <X>% | Ask demand owner for reason | Demand planner | Reason logged |
| P4 | Capacity overload | Load > <X>% of available capacity | Re-sequence, overtime, alternate line | Production planner | Load feasible |
| P5 | Master data mismatch | MRP "no BOM" or lead time anomaly | Raise master data ticket | Master data | Fixed and re-planned |

## Procurement

| # | Exception | Signal | First move | Owner | Close when |
|---|---|---|---|---|---|
| B1 | No supplier confirmation | No confirmation after <N> days | Reminder, then call | Buyer | Confirmed |
| B2 | Price mismatch | Confirmed price outside tolerance | Compare to contract, ask supplier | Buyer | PO or supplier corrected |
| B3 | Late confirmation date | Confirmed date > need date | Check cover, expedite or re-plan | Buyer with planner | Agreed date |
| B4 | Supplier substitution | Different item on confirmation | Hold, involve quality | Buyer | Approved or rejected |
| B5 | Supplier capacity warning | Allocation notice or news | Assess exposure, alternates | Category manager | Mitigation in place |

## Receiving and quality

| # | Exception | Signal | First move | Owner | Close when |
|---|---|---|---|---|---|
| Q1 | Over or under delivery | Receipt vs PO outside tolerance | Receive per rules, notify buyer | Receiving | PO adjusted |
| Q2 | Damaged goods | Damage noted at receipt | Photos, reject, notify | Receiving | Credit or replacement |
| Q3 | Failed inspection | QC result fail | Quarantine, notify supplier | Quality | Disposition decided |
| Q4 | Receipt not posted | Delivery without receipt > 24h | Chase dock | Receiving lead | Posted |
| Q5 | Wrong lot or expiry | Lot or date outside spec | Hold, contact supplier | Quality | Replaced or accepted with deviation |

## Logistics

| # | Exception | Signal | First move | Owner | Close when |
|---|---|---|---|---|---|
| L1 | Missed pickup | No pickup event by window end | Rebook, inform customer if needed | Transport planner | Picked up |
| L2 | Late delivery risk | ETA > customer required date | Expedite or notify | Control tower | Delivered or customer agreed |
| L3 | Tender rejected | Carrier rejects load | Next carrier in routing guide | Transport planner | Covered |
| L4 | Customs hold | Hold status from broker | Provide documents | Trade compliance | Released |
| L5 | Freight bill variance | Billed > rated | Dispute with evidence | Freight audit | Resolved |

## Finance and customer

| # | Exception | Signal | First move | Owner | Close when |
|---|---|---|---|---|---|
| F1 | Invoice on hold | Match failure | Route by hold reason | AP | Released or rejected |
| F2 | Possible duplicate invoice | Duplicate rule hit | Hold, verify | AP | Confirmed or cleared |
| F3 | Customer deduction | Deduction on remittance | Classify, gather evidence | Deductions team | Accepted or disputed |
| F4 | Credit hold blocks order | Order on credit block | Notify credit and sales | Credit | Released or cancelled |
| F5 | Vendor bank change request | Request received | Never change by email; route to verification | Vendor master | Verified by callback |

## Escalation timing
| Severity | Definition | Escalate after |
|---|---|---|
| 1 | Line down or key customer miss within 48 hours | Immediately |
| 2 | Customer miss within lead time, or > $<X> exposure | 4 working hours |
| 3 | Everything else | Next daily review |

---
From Heizen, AI coworkers for supply chain. Exceptions are where supply chain teams spend most of their time. Heizen builds AI coworkers that own exception queues like these inside your systems. heizen.work
