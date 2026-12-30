# What to Automate Before (and After) Your SAP ECC Migration

*A playbook for supply chain leaders running SAP ECC. From Heizen (heizen.work).*

## The deadline in one paragraph
SAP has stated that mainstream maintenance for SAP Business Suite 7 core applications, including SAP ERP 6.0 (ECC) on enhancement packages 6 to 8, ends on December 31, 2027. Optional extended maintenance is available from 2028 through the end of 2030 at an additional fee, and SAP has described a further transition option for some customers who move to a private cloud edition. Systems without extended maintenance move to customer-specific maintenance. Check your own contract and SAP's current notes; this summary is not contract advice.

*Sources (checked December 2026): [SAPinsider on 2027, 2030 and 2033 deadlines](https://sapinsider.org/blogs/sap-support-deadlines-2027-2030-2033/), [Computer Weekly on the 2020 extension](https://www.computerweekly.com/news/252477873/SAP-gives-ECC-user-a-five-year-reprieve), [The Register, February 2026](https://www.theregister.com/2026/02/27/dsag_ecc_sap/).*

## The supply chain trap
Most ECC migrations are planned as IT programs. Supply chain teams then face a long stretch, often years, where:
- Every change to ECC is frozen or discouraged ("we're moving anyway")
- Workarounds multiply in spreadsheets and email
- The people who know the exceptions are pulled onto migration workstreams
- The new system goes live with the same unwritten rules, now harder to see

## Three choices for each workflow

| Choice | When it fits | Risk |
|---|---|---|
| **Automate now, on ECC** | High-volume, rule-driven workflows causing pain today (confirmations, invoice holds, MRP exception triage, expediting) | Rework at migration if built on direct table access |
| **Capture rules now, automate after** | Workflows that the migration will redesign (planning parameters, approval flows) | Delay in benefits |
| **Leave alone** | Low volume, or being replaced by standard S/4HANA functionality | Missed savings if standard doesn't fit |

## Build it so it survives the migration
1. **Rules outside the ERP.** Keep business rules in a rules register, not in custom ABAP. They move with you.
2. **Standard interfaces only.** Read and write through BAPIs, IDocs or OData services, not direct table updates. Map each to its S/4HANA equivalent before you build.
3. **Abstract the data layer.** Agents talk to a thin service layer ("get open PO lines"), not to EKKO and EKPO directly. At cut-over you swap the layer, not the agent.
4. **Log everything.** Exception logs from the ECC period become the test data for the new system.
5. **Plan cut-over for the agents.** Run the AI coworker in shadow mode on S/4HANA before go-live, using the same eval set (eval.md).

## The workflows to look at first
| Workflow | Why now |
|---|---|
| Supplier confirmation and expediting | High volume, rule-driven, independent of planning redesign |
| Invoice hold resolution | Direct cash and supplier relationship impact; rules are well defined |
| MRP exception triage | Planners overwhelmed during migration; logic stays similar in S/4HANA |
| Master data cleansing | Needed for migration anyway; AI can find duplicates and stale parameters |
| Tribal knowledge capture | The people who know will be busy or gone by go-live |

## Questions to ask your migration program
- Which supply chain workflows are being redesigned, and which are lifted as-is?
- Where do our business rules live today, and where will they live after?
- What is the change freeze policy on ECC, and does it cover integrations through standard APIs?
- Who owns exception handling during hypercare?

---
Heizen builds AI coworkers on SAP, Oracle and NetSuite, with rules kept outside the ERP and full IP handoff, so they move with you through a migration. heizen.work
