# ERP Query Prompt Pack

25 prompts for getting the right data out of SAP, Oracle and NetSuite in plain English: table names, saved searches, SuiteQL and report logic.

**Important:** table and field names below are common defaults. Customizations change them. Always test queries in a sandbox and confirm with your ERP team before running anything that writes data. These prompts are for reading data only.

**0. Context setter**
> You are an ERP analyst who knows `<SAP S/4HANA / SAP ECC / Oracle Fusion / Oracle EBS / NetSuite>`. I'm a `<role>`, not a developer. When you suggest tables, fields or queries, say which are standard and which might be customized in my system, and tell me how to check. Only suggest read-only queries.

## SAP
1. Which standard SAP tables hold purchase order header and item data, and which fields give me vendor, material, quantity, price and delivery date? (Commonly EKKO and EKPO, plus EKET for schedule lines.)
2. How do I find open PO quantity by line, using PO history? (Commonly EKBE for history.)
3. Which transaction or report shows MRP exception messages for my MRP controller, and how do I export it?
4. Write the selection I'd use in SE16N to find goods receipts for vendor `<X>` in the last 30 days. Explain each field.
5. Which tables link sales orders to deliveries and billing documents? Explain the document flow.
6. How do I find the material master lead time, safety stock and lot size fields for a list of materials?
7. Explain the difference between planned delivery time, GR processing time and in-house production time in SAP.

## Oracle
8. In Oracle Fusion, which subject area in OTBI gives me open purchase order lines with promised dates?
9. Which Oracle EBS tables hold PO headers, lines and shipments, and how do they join?
10. How do I report invoices on hold with hold reason in Oracle Payables?
11. Explain how Oracle tracks receipt and inspection status for a PO line.

## NetSuite
12. Write a SuiteQL query to list open purchase order lines with vendor, item, quantity ordered, quantity received and expected receipt date. Explain each join.
13. How do I build a saved search for work orders with status, assembly item, quantity built and remaining?
14. Write a SuiteQL query for item fulfillments in the last 7 days by location.
15. How do I find vendor bills with variances against the PO in NetSuite?
16. Explain how NetSuite stores inventory detail (lots, serials, bins) and how to query it.
17. How do I get a list of items with their preferred vendor, purchase price and lead time?

## General
18. I need a report of `<description>`. Which tables or records do I need, and what's the join logic?
19. My report shows different numbers than finance's report. List the usual reasons (dates used, currency, document status, intercompany) and how to check each.
20. Explain this query back to me in plain English: `<paste query>`.
21. Convert this SAP query logic to the equivalent in NetSuite: `<paste>`.
22. Write the steps to export this data on a schedule to a shared drive, using standard features only.
23. List the master data fields that most affect planning accuracy and how to audit them.
24. Write a data dictionary for this export so my team understands every column.
25. What questions should I ask IT before connecting an AI tool to read this data?

---

## Where generic prompts break

Reading data is the easy half. The hard half is writing back: posting receipts, updating POs, closing exceptions, with the right permissions, validations and audit trail.

Heizen builds AI coworkers that read and write to SAP, Oracle and NetSuite safely, with humans approving the actions that need it. heizen.work
