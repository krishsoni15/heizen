# 50 Procurement Prompts That Survive Real ERP Data

Most prompt lists assume clean data. ERP exports aren't clean. These prompts tell the model how to handle blanks, mixed units, duplicate vendors and date formats before it answers.

**How to use:** paste your export (or attach the file) first, then the prompt. Replace anything in `<angle brackets>`. Start every session with prompt 0.

---

**0. Context setter (use first, every time)**
> You are a procurement analyst at a `<industry>` manufacturer using `<SAP / Oracle / NetSuite>`. Before answering anything, profile the data I give you: list the columns, row count, blank rates, date formats, currencies and units of measure you see. Flag duplicates and anything that looks like a data entry error. Don't fix anything silently. Ask me before you make an assumption that changes a number.

## Spend analysis
1. Group this spend by supplier, merging obvious duplicate vendor names (for example "ACME Inc" and "Acme, Inc."). Show me every merge you made so I can approve it.
2. Classify each spend line into a category taxonomy with no more than 12 categories. Show lines you were unsure about separately.
3. Find the suppliers that make up 80% of spend, and the long tail of suppliers under `<$X>` per year. Count both.
4. Show spend by month for `<category>` and point out any month that is more than 2 standard deviations from the average. Explain what might cause it, labelled as hypotheses.
5. Find purchases made without a PO (or with a PO dated after the invoice). Group by requester or cost center.
6. List suppliers we paid in the last 12 months who are not on the approved supplier list I'm pasting.
7. Find items we buy from more than one supplier and compare their unit prices, normalized to the same unit of measure.
8. Identify spend that is split across many small POs to the same supplier in the same week.

## Price and cost
9. For each item bought more than 5 times, show the price trend and flag any increase above `<X>%` that wasn't in the previous contract price.
10. Compare the PO prices in this file with the contract price list I'm pasting. List every line above contract price and the total overpaid.
11. For `<item>`, list the cost drivers I should ask the supplier to break out in a should-cost conversation.
12. Draft a price increase pushback email to `<supplier>` using these facts: `<facts>`. Ask for the index or cost data behind the increase.
13. Calculate the effect on annual spend if prices in `<category>` rise by `<X>%`, using last year's volume.
14. Find payments made early compared with payment terms, and estimate the working capital cost at `<rate>%`.

## Supplier performance
15. Calculate on-time delivery by supplier using promised date vs receipt date. Use a tolerance of `<N>` days. Show your formula.
16. Rank suppliers by a simple scorecard: on-time %, quantity accuracy %, and price variance %. Weight them `<a, b, c>`.
17. Find suppliers whose lead times got longer over the last 6 months, comparing the first and last quarter.
18. For `<supplier>`, summarize every late delivery in this data and the parts affected.
19. Draft a supplier business review agenda for `<supplier>` based on this performance data.
20. List single-source items with more than `<$X>` annual spend.

## Open orders and expediting
21. From this open PO report, list lines past their promised date, ranked by how soon production needs them.
22. Group past-due lines by supplier and draft one expedite email per supplier with a table of lines.
23. Find POs where the confirmed date is later than the need date.
24. Find open PO lines with no supplier confirmation after `<N>` days.
25. Find old open PO lines (older than `<N>` days, no receipts) that are probably dead and should be closed. Explain each.
26. Compare this supplier confirmation email to the PO and list every difference.

## Contracts and sourcing
27. From this contract text, extract price, term, renewal, notice period, MOQ, lead time and penalties into a table with clause numbers.
28. List contracts expiring in the next `<N>` days with annual spend, so I can plan renewals.
29. Build an RFQ for `<item / service>` from this specification. Include the commercial questions suppliers must answer.
30. Normalize these quotes from three suppliers into one bid tab with the same unit basis and terms.
31. Write clarification questions for each supplier so their quotes become comparable.
32. Suggest negotiation levers for `<supplier>` given our spend share, their performance, and alternatives in this data.
33. Draft a sourcing event timeline for `<category>` with owners and dates.

## Invoices and AP handoff
34. Match these invoices to POs and receipts and list every mismatch with its likely cause.
35. Find possible duplicate invoices: same supplier and amount within 30 days, or same invoice number with different formatting.
36. List invoices on hold for more than `<N>` days, grouped by reason, with the owner who needs to act.
37. Find freight or surcharges billed that are not on the PO.

## Risk
38. List suppliers in this data located in `<country / region>` and the items that depend on them.
39. For each critical item, show how many qualified suppliers we have and the share of spend with the largest.
40. Draft a supplier risk questionnaire with 15 questions for `<category>` suppliers.
41. Summarize this news article and tell me which of our suppliers or items in my list might be affected, and why.

## Communication
42. Rewrite this supplier email to be firm, short and clear, without being rude.
43. Turn these meeting notes with `<supplier>` into a list of commitments with owners and dates.
44. Write a one-page update for my CFO on procurement savings using only the numbers in this file.
45. Explain this purchasing variance to a non-procurement manager in three sentences.

## Process improvement
46. From this list of PO exceptions over the last quarter, find the five root causes that create the most rework.
47. Map the steps in this requisition-to-PO process and point out handoffs where work waits.
48. Write the business rules a junior buyer should follow when a supplier confirms a different price, based on my description: `<description>`.
49. Turn this tribal-knowledge description from my senior buyer into a numbered SOP: `<description>`.
50. List the questions I should ask before automating `<task>` with AI, including what data it needs and what decisions it must never make alone.

---

## Where generic prompts break

These prompts work on a snapshot. In real procurement teams, the hard part is the exceptions behind the numbers: contract side letters, suppliers who always confirm late but deliver on time, plant-specific rules, and buyers' judgment calls. A prompt can't know those unless someone captures them as rules.

Heizen builds AI coworkers that do this work every day inside your ERP, using rules captured from your own team by our forward-deployed domain experts. heizen.work
