<!--
supply-chain-context.md
A template from Heizen (heizen.work). Fill it in once, then attach it to any AI chat,
Claude Project, custom GPT or agent so it knows how your company runs.
Delete the guidance comments as you fill each section.
-->

# Supply Chain Context: <Company Name>

Last updated: <YYYY-MM-DD>   Owner: <name, role>

## 1. Who we are
- **Industry and products:** <e.g. industrial pumps and spare parts; or snacks and beverages>
- **Business model:** <make-to-stock / make-to-order / engineer-to-order / mixed>
- **Customers:** <distributors, retailers, OEMs, direct>; top customers by share: <list>
- **Sites:** <plants, DCs, 3PLs, with codes as they appear in systems>

## 2. Systems
| Purpose | System | Notes |
|---|---|---|
| ERP | <SAP S/4HANA / ECC / Oracle / NetSuite> | <instance, company codes> |
| Planning | <APS, Excel, IBP> | |
| Warehouse | <WMS> | |
| Transportation | <TMS, carrier portals> | |
| Procurement | <Ariba, Coupa, ERP> | |
| Other | <MES, QMS, EDI provider> | |

## 3. Definitions (the words people argue about)
| Term | Our definition |
|---|---|
| On time | <e.g. delivered on or before the first promised date, +0 days> |
| In full | <line-level or order-level, tolerance> |
| Demand | <orders / shipments / sell-through> |
| Lead time | <calendar or working days; includes transit?> |
| Backorder | |
| Fiscal calendar | <e.g. 4-4-5, year starts first Monday of February> |
| Week | <Sunday-Saturday or Monday-Sunday> |

## 4. Units and conversions
- **Base units by product group:** <eaches, kg, lb, cases>
- **Common conversions:** <1 case = 24 EA; 1 pallet = 40 cases>
- **Currency:** <USD; others used and where>
- **Time zones:** <HQ and sites>

## 5. Planning parameters
- **Planning horizon and frozen period:** <e.g. 18 months, frozen 2 weeks>
- **Forecast lag we measure accuracy at:** <lag 1 / lag 2>
- **Safety stock policy:** <method, service level targets by class>
- **Review cadence:** <S&OP monthly, weekly supply review>

## 6. Procurement rules (summary; full detail in rules.md)
- **Price tolerance:** <+/- X%>
- **Quantity tolerance:** <+/- X% or pack size>
- **Approval limits:** <by role>
- **Preferred and single-source suppliers:** <where listed>

## 7. Customer rules
- **Partial shipments allowed for:** <customers>
- **Customers with special labelling, appointment or compliance rules:** <list>
- **Allocation rules when short:** <policy>

## 8. Known data issues
<!-- This section is the most valuable one for AI. Be honest. -->
- <e.g. lead times in item master not updated since 2023 for category X>
- <e.g. vendor duplicates: ACME has 3 records>
- <e.g. receipts at plant 2 posted 1 to 3 days late>

## 9. Who decides what
| Decision | Owner | Backup |
|---|---|---|
| Expedite spend above $<X> | | |
| Customer allocation | | |
| Accept price increase | | |

## 10. Things an AI must never do
- <e.g. change vendor bank details>
- <e.g. send anything to a customer without review>
- <e.g. approve a PO change above an approval limit>

---
Why this file matters: most AI failures in supply chain come from missing context, not weak models. A file like this fixes some of that. Keeping it current and wiring it into live systems is the work Heizen does. heizen.work
