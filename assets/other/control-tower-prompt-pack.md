# Control Tower Prompt Pack for Logistics Analysts

35 prompts for transportation, warehouse and visibility work.

**How to use:** paste or attach the TMS, WMS, carrier or visibility export, then the prompt.

**0. Context setter**
> You are a logistics analyst at a `<industry>` company shipping `<modes>` from `<number>` DCs or plants. Profile this data first: shipment count, date range, modes, carriers, lanes, missing timestamps, and time zones. Ask before assuming anything about time zones or what a status code means.

## Daily exceptions
1. List shipments that are late or at risk versus the customer's required delivery date, not only the carrier ETA.
2. Group today's exceptions by reason and by carrier.
3. Write a two-line internal alert for each late shipment with owner and next action.
4. Draft a customer delay notice for `<shipment>`: what happened, new ETA or next update time, what we're doing.
5. List shipments with no tracking update in more than `<N>` hours.
6. Find delivery appointments that will be missed based on current ETAs.

## Carrier performance
7. Calculate on-time pickup and on-time delivery by carrier and lane, with the definitions shown.
8. Rank carriers by cost per shipment and on-time %, and flag the ones worse on both.
9. Find lanes where tender rejections exceed `<X>%`.
10. Summarize this carrier's performance for a quarterly business review.
11. Draft a corrective action request to `<carrier>` with this data.

## Cost
12. Compare billed freight vs quoted or contracted rate by shipment and total the variance.
13. Find accessorials by type and carrier, and flag ones with no supporting event.
14. Find shipments that should have been consolidated (same origin, destination and day).
15. Compare cost per unit shipped by mode for `<lane>`.
16. Estimate the effect of moving `<lane>` from LTL to truckload using these volumes, showing assumptions.
17. Find expedited shipments and the reason recorded for each.

## Warehouse
18. Calculate order cycle time from order release to ship by DC and by day of week.
19. Find orders that missed the cut-off and why, from this data.
20. Calculate dock-to-stock time for inbound receipts by supplier.
21. Find SKUs picked most often and suggest slotting changes, as hypotheses.
22. Summarize inventory accuracy from these cycle counts by location.

## Inbound and international
23. List inbound containers by ETA at port and at DC, and flag ones at risk of demurrage or detention.
24. Summarize customs holds and the documents requested.
25. Compare supplier ASN quantities with received quantities and list differences.
26. Draft a message to the forwarder asking for status on these containers.

## Planning
27. Forecast weekly outbound shipment volume by DC for the next 8 weeks from this history.
28. Find peak days and suggest labor or carrier capacity actions.
29. Model the effect of closing `<DC>` on transit times to customers, using only the data provided.

## Reporting
30. Build a weekly control tower summary: volume, on-time, cost, top exceptions, actions.
31. Turn this table into three sentences for the COO.
32. List KPIs we should track and how to calculate each from this data.

## Process and automation
33. Document how our team handles a missed pickup, from this description: `<description>`.
34. List which control tower tasks could be done by an AI coworker and which need a person.
35. List the systems and data an AI coworker would need to act on exceptions, not just report them.

---

## Where generic prompts break

A prompt can report exceptions. Fixing them means rebooking, re-sequencing, reallocating and talking to customers, inside TMS, WMS and ERP, with judgment about which customers need what.

Heizen builds control tower coworkers that act, not just report. heizen.work
