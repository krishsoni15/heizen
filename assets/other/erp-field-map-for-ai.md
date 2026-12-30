<!--
erp-field-map.md: an ERP field map for AI from Heizen (heizen.work).
Tells an AI agent (or a new analyst) where procure-to-pay and planning data lives in SAP, Oracle and NetSuite.
These are common standard objects. Customizations change them. Confirm with your ERP team, and add your custom fields in the last column.
-->

# ERP Field Map for AI: Procure-to-Pay and Planning

**Read before use:** the names below are widely used standard tables, records and objects. Your system may use different versions, extensions or custom fields. Treat this as a starting map, not a specification, and test every query in a sandbox. Give AI agents read-only access until a write path is designed and approved.

## Purchase orders

| Data | SAP (ECC / S/4HANA) | Oracle (EBS / Fusion) | NetSuite | Your custom fields |
|---|---|---|---|---|
| PO header | EKKO | PO_HEADERS_ALL / Purchase Order header | Transaction (type PurchOrd) | |
| PO line | EKPO | PO_LINES_ALL / PO line | TransactionLine | |
| Schedule / shipment | EKET | PO_LINE_LOCATIONS_ALL / schedule | TransactionLine (expected receipt date) | |
| PO history (receipts, invoices) | EKBE | RCV_TRANSACTIONS, AP_INVOICE_LINES links | Linked transactions (item receipts, vendor bills) | |
| Supplier confirmation | EKES (confirmations) | Acknowledgment fields on PO | Custom fields or vendor portal | |

## Suppliers

| Data | SAP | Oracle | NetSuite | Custom |
|---|---|---|---|---|
| Supplier general | LFA1 (or Business Partner in S/4HANA) | AP_SUPPLIERS / POZ_SUPPLIERS | Vendor record | |
| Purchasing data | LFM1 | Supplier sites | Vendor record subtabs | |
| Info record (item-supplier price, lead time) | EINA / EINE | Approved supplier list, blanket agreements | Item vendor sublist | |

## Items and planning parameters

| Data | SAP | Oracle | NetSuite | Custom |
|---|---|---|---|---|
| Item general | MARA | MTL_SYSTEM_ITEMS_B / Item | Item record | |
| Plant-level planning | MARC (MRP type, lot size, planned delivery time, safety stock) | Item organization attributes | Item location / planning fields | |
| UoM conversions | MARM | MTL_UOM_CONVERSIONS | Units type | |
| BOM | STKO / STPO | BOM_STRUCTURES_B / BOM_COMPONENTS_B | Assembly item members / BOM records | |

## Inventory and receipts

| Data | SAP | Oracle | NetSuite | Custom |
|---|---|---|---|---|
| Stock by location | MARD (and MATDOC-based views in S/4HANA) | MTL_ONHAND_QUANTITIES | Inventory balance / item location | |
| Goods receipt | MATDOC (S/4HANA) / MKPF + MSEG (ECC) | RCV_SHIPMENT_HEADERS / RCV_TRANSACTIONS | Item receipt transaction | |
| Lot / batch | MCH1 / MCHA | MTL_LOT_NUMBERS | Inventory detail | |

## Invoices and payments

| Data | SAP | Oracle | NetSuite | Custom |
|---|---|---|---|---|
| Supplier invoice | RBKP / RSEG | AP_INVOICES_ALL / AP_INVOICE_LINES_ALL | Vendor bill | |
| Holds / blocks | Payment block on invoice; blocked invoice reasons | AP_HOLDS_ALL | Approval status, variance fields | |
| Payments | PAYR, REGUH | AP_CHECKS_ALL | Vendor payment | |

## Production

| Data | SAP | Oracle | NetSuite | Custom |
|---|---|---|---|---|
| Production order | AUFK / AFKO / AFPO | WIP_DISCRETE_JOBS / work order | Work order | |
| Confirmation / completion | AFRU | WIP_MOVE_TRANSACTIONS | Work order completion | |

## MRP output

| Data | SAP | Oracle | NetSuite |
|---|---|---|---|
| Planned orders | PLAF | MRP_RECOMMENDATIONS | Planned orders (supply planning) |
| Exception messages | Stock/requirements list exceptions (MD04 / MD06), configurable | Planning exception sets | Supply planning messages |

## Rules for AI access

1. Start read-only. Use a service account with the minimum permissions.
2. Log every query the agent runs.
3. Mask bank and tax identifiers in anything sent to a model.
4. Writes go through documented APIs (BAPIs or OData in SAP, REST or SOAP in Oracle, SuiteTalk REST or RESTlets in NetSuite), never direct table updates.
5. Every write needs: validation, idempotency (no double posting), and an audit record.

---
From Heizen, AI coworkers for supply chain. We build on SAP, Oracle and NetSuite, reading and writing safely, with full IP handoff. heizen.work
