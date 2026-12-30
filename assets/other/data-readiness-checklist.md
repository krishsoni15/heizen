<!-- data-readiness.md: a data readiness checklist for AI coworkers in supply chain, from Heizen (heizen.work). -->

# Data Readiness Checklist for an AI Coworker

Workflow: <name>   Owner: <name>   Date: <date>

Mark each item: ✅ ready, ⚠️ partly, ❌ not ready, ❓ unknown.

## 1. Inputs exist in systems
- [ ] Every input the person uses today is in a system (not only in email, paper or someone's head)
- [ ] Inputs that live in email or documents are in a shared mailbox or folder the coworker can be given access to
- [ ] Spreadsheets used in the workflow are identified, with owners

## 2. Access
- [ ] Read access path identified for each system (API, export, database view)
- [ ] Service account can be created, with least privilege
- [ ] Security review process and timeline known
- [ ] Write path identified (API, import, workflow) if the coworker will act

## 3. Master data quality
- [ ] Units of measure and conversions correct for items in scope
- [ ] Lead times reviewed in the last 12 months
- [ ] Vendor duplicates identified (same tax ID, address or name pattern)
- [ ] Customer and site codes consistent across systems
- [ ] Planning parameters (safety stock, lot size) reviewed

## 4. Definitions
- [ ] Key terms defined in writing (on time, demand, lead time, fiscal periods) (supply-chain-context.md)
- [ ] Tolerances and thresholds written down (rules.md)
- [ ] Approval limits documented

## 5. History for testing
- [ ] 6 to 12 months of historical cases available
- [ ] Outcomes recorded (what was decided, by whom)
- [ ] At least 100 cases can be pulled for an eval set (eval.md)

## 6. Timeliness
- [ ] Data is current enough for the decision (for example, receipts posted same day)
- [ ] Known delays documented (for example, plant 2 posts receipts 1 to 3 days late)

## 7. Sensitive data
- [ ] Personal data, bank details and confidential pricing identified
- [ ] Masking or exclusion rules agreed
- [ ] Model provider data terms reviewed by legal or security

## Scoring
- Mostly ✅: ready to pilot
- Several ⚠️: pilot possible, fix in week 1
- Any ❌ in sections 1, 2 or 7: fix first

---
From Heizen, AI coworkers for supply chain. heizen.work
