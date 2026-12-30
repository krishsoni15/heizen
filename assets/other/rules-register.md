<!--
rules.md: a business rules register template from Heizen (heizen.work).
Use it to write down the decisions your team makes every day, in a form a new hire or an AI agent can follow.
The 30 example rules cover procure-to-pay. Replace them with your own.
-->

# Rules Register: Procure-to-Pay

Owner: <role>   Last reviewed: <date>   Review cycle: <quarterly>

## How to write a rule
- **When:** the trigger, in data terms (field, comparison, value)
- **Then:** the action
- **Unless:** the exceptions
- **Authority:** who may do it (agent alone, buyer, manager)
- **Source:** who told us, and when

A good rule can be checked by software. "Watch prices carefully" is not a rule. "If invoice price exceeds PO price by more than 2%, hold the invoice" is.

## Requisition and PO

| ID | When | Then | Unless | Authority |
|---|---|---|---|---|
| R01 | Requisition has no catalog item and value < $<X> | Route to buyer queue for spot buy | Category is restricted (chemicals, IT) | Agent routes |
| R02 | Requisition value > $<X> | Require sourcing event or justification | Contracted item with valid price | Buyer |
| R03 | Requested supplier is not approved | Block and suggest approved alternatives | Emergency flag set by plant manager | Agent blocks, buyer overrides |
| R04 | Same requester creates 3+ POs to one supplier in 5 days totaling > approval limit | Flag possible split | | Agent flags |
| R05 | Item has a contract price | Use contract price on PO | Contract expired | Agent |
| R06 | Need date is inside supplier lead time | Flag expedite and ask buyer | | Agent flags |

## Supplier confirmation

| ID | When | Then | Unless | Authority |
|---|---|---|---|---|
| R07 | No confirmation 3 working days after PO sent | Send reminder | Supplier on EDI with known delay | Agent |
| R08 | Confirmed price within +/- 2% of PO price | Accept | Supplier has a price hold in contract | Agent |
| R09 | Confirmed price outside tolerance | Hold and email category manager | | Buyer decides |
| R10 | Confirmed qty differs by one pack size or less | Accept and update PO | Item is serialized | Agent |
| R11 | Confirmed date later than need date | Check safety stock cover; if < 5 days, escalate to planner | | Agent checks, planner decides |
| R12 | Supplier substitutes an item | Never accept automatically | | Buyer plus quality |
| R13 | UoM on confirmation differs from PO | Treat as exception even if quantity converts | | Buyer |

## Receiving

| ID | When | Then | Unless | Authority |
|---|---|---|---|---|
| R14 | Received qty exceeds PO by > 5% | Receive PO qty, hold excess | Bulk materials with +10% tolerance | Receiving |
| R15 | Received goods damaged | Reject and notify buyer with photos | | Receiving |
| R16 | Receipt not posted within 24 hours of delivery | Alert receiving lead | | Agent |
| R17 | Quality inspection required | Post to inspection stock, not unrestricted | | Receiving |

## Invoice

| ID | When | Then | Unless | Authority |
|---|---|---|---|---|
| R18 | Invoice matches PO and receipt within tolerance | Approve for payment | Vendor bank details changed in last 30 days | Agent |
| R19 | Price variance > 2% or > $<X> | Hold, route to buyer | | Buyer |
| R20 | Qty billed > qty received | Hold until receipt or short-pay | | AP |
| R21 | Freight billed but not on PO | Accept if < $<X> and terms are prepaid-and-add | | Agent |
| R22 | Same vendor, amount, and date within 30 days | Hold as possible duplicate | | AP |
| R23 | Invoice has no PO number | Return to supplier with request | Vendor is on non-PO list (utilities) | Agent |

## Payment

| ID | When | Then | Unless | Authority |
|---|---|---|---|---|
| R24 | Early payment discount available and value > $<X> | Schedule to capture discount | Cash constraint flag from treasury | Agent proposes, AP approves |
| R25 | Payment would go out earlier than terms | Re-date to terms | Discount captured | Agent |
| R26 | Vendor bank details change requested | Never change. Route to vendor master team for callback verification | | Vendor master only |

## Supplier management

| ID | When | Then | Unless | Authority |
|---|---|---|---|---|
| R27 | Supplier on-time below 85% for 2 months | Open performance review | | Category manager |
| R28 | Insurance certificate expires in 30 days | Request renewal | | Agent |
| R29 | Single-source item with spend > $<X> | Flag for dual sourcing review annually | | Category manager |
| R30 | Supplier inactive 18 months | Propose deactivation | Spare parts supplier | Vendor master |

## Open questions
- <rules the team disagrees on>
- <thresholds nobody is sure of>

---
From Heizen, AI coworkers for supply chain. Our forward-deployed domain experts build registers like this with your team and keep them live in Supply Chain Brain. heizen.work
