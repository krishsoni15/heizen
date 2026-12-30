# AP and Payments Prompt Pack

30 prompts for accounts payable, payments and the procure-to-pay handoff.

**How to use:** paste or attach the AP aging, hold report, invoice register or vendor master extract. Never paste full bank account numbers or tax IDs into any AI tool. Mask them first.

**0. Context setter**
> You are an AP lead at a `<industry>` company on `<ERP>`. Profile this file first: columns, invoice count, date range, currencies, blanks. Mask any bank or tax numbers you see to the last four digits. Ask before assuming anything about payment terms.

## Holds and exceptions
1. Group invoices on hold by reason and age, with total value per group.
2. For each hold reason, name the team that needs to act and draft a one-line request to them.
3. Explain the most likely cause of each price variance hold, comparing invoice and PO prices.
4. Find invoices on hold because the receipt isn't posted, grouped by receiving location.
5. List holds older than `<N>` days with the supplier, value and owner.

## Duplicates and controls
6. Find possible duplicate invoices: same supplier and amount within 30 days, similar invoice numbers, or same PO and amount.
7. Find invoices paid to vendors whose bank details changed in the last 30 days. List them for review.
8. Find vendors in the master with the same tax ID, address or bank account (last four digits) as another vendor.
9. Find invoices just under an approval threshold of `<$X>`.
10. List payments to one-time vendors over `<$X>`.

## Terms and cash
11. Calculate days payable outstanding from this data and explain the formula.
12. Find invoices paid earlier than terms and estimate the cost at `<rate>%`.
13. Find suppliers offering early payment discounts we didn't take, and the value missed.
14. List suppliers with terms below our standard of net `<N>`, with annual spend.
15. Build a payment run proposal for this week within a cash limit of `<$X>`, prioritizing `<rules>`.

## Supplier communication
16. Draft a reply to this supplier asking about payment status, using the data I give you.
17. Draft a message asking a supplier to resend an invoice with the PO number.
18. Write a short FAQ for suppliers on how to get invoices paid on time.
19. Summarize all open items with `<supplier>` for a reconciliation call.
20. Reconcile this supplier statement against our AP ledger and list differences.

## Month-end
21. List accruals needed for goods received but not invoiced.
22. Summarize the AP aging by bucket and supplier for the month-end pack.
23. Explain the change in AP balance this month in three sentences.

## Process
24. Calculate first-pass match rate and the top five reasons invoices fail to match.
25. Document our invoice exception process from this description: `<description>`.
26. List which upstream fixes (in procurement or receiving) would cut the most holds.
27. Write the rules a new AP clerk should follow when an invoice has freight that isn't on the PO.
28. List which AP tasks an AI coworker could handle, and which need human approval.
29. Draft controls an AI coworker must follow when touching vendor bank details. (Answer: it never changes them; it flags and routes.)
30. Write a one-page proposal to my CFO to pilot an AI coworker on invoice holds, with scope, risks and measures.

---

## Where generic prompts break

Most invoice holds are caused upstream: missing receipts, stale PO prices, bad master data. Fixing them means working across procurement, receiving and AP, with each company's own tolerances.

Heizen builds AI coworkers across procure-to-pay that clear holds and fix the upstream causes, with humans approving anything that touches money. heizen.work
