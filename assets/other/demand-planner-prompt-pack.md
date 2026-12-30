# The Demand Planner's Prompt Pack

40 prompts built for planners who live in Excel exports, not clean data warehouses.

**How to use:** attach or paste the export, start with prompt 0, then use the rest. Replace `<angle brackets>`.

**0. Context setter**
> You are a demand planner at a `<industry>` manufacturer. My data is an export from `<system>`. First profile it: columns, periods covered, granularity (item, item-customer, family), blanks, negative values, and whether "actuals" are orders or shipments. Tell me what's missing before you analyze anything. Never fill gaps with invented numbers.

## Cleaning and understanding history
1. Find periods where shipments were probably constrained by stockouts (sudden drops followed by catch-up). List them so I can decide whether to clean them.
2. Separate the effect of one-off large orders from base demand for `<item>`. Show the orders you treated as one-offs.
3. Classify items by demand pattern: smooth, erratic, intermittent, lumpy. Use the ADI and CV-squared method and show the cut-offs.
4. Do an ABC-XYZ classification of these items by volume and variability.
5. Find new items with less than `<N>` months of history and suggest a like-item to base their forecast on.
6. Find items with no demand in the last `<N>` months that still have a forecast.

## Forecast accuracy
7. Calculate WAPE and bias by family for lag `<N>`. Explain both in one sentence each.
8. Compare stat forecast vs final forecast accuracy (Forecast Value Added) by planner and by family.
9. List the 20 items with the largest absolute error last month and suggest a likely cause for each, labelled as hypotheses.
10. Show whether we over-forecast or under-forecast consistently for any customer.
11. Turn this accuracy table into three sentences my VP will understand.

## Building the forecast
12. Suggest a forecasting method for each demand pattern in this data, and say why.
13. Build a simple baseline using a 3-month weighted moving average for `<items>`. Show the formula so I can recreate it in Excel.
14. Estimate seasonality indices by month for `<family>` from three years of history.
15. Given this promotion calendar, list the items and weeks where I need to add lift, and the lift from the last comparable promotion.
16. Write an Excel formula to calculate rolling 12-month demand per item.
17. Reconcile this bottom-up item forecast with the top-down family number from finance. Show where the gap sits.

## Consensus and S&OP
18. Draft questions to ask sales about the top 10 changes in their forecast input this month.
19. Summarize the differences between the sales forecast and the stat forecast, larger than `<X>%`, as a table for the consensus meeting.
20. Turn these consensus meeting notes into a decision log with owners.
21. Write the demand review section of the S&OP pre-read, leading with decisions needed.
22. List assumptions behind this forecast that should be reviewed next month.

## Inventory and supply handoff
23. Calculate safety stock for these items using service level `<X>%`, lead time and demand variability. Show the formula.
24. Find items with more than `<N>` weeks of supply on hand vs forecast.
25. Find items where projected inventory goes below safety stock within the lead time.
26. Explain to my supply planner, in five bullets, what changed in this month's forecast and why.
27. Show the forecast change from last cycle by family, split into volume and mix.

## Customer and market signals
28. Summarize this customer's POS or sell-through data and say whether it supports their order forecast.
29. Read this customer email and list any forecast-relevant information (volume, timing, product changes).
30. Summarize this industry news and list which of my product families it might affect, as hypotheses.
31. Compare order intake this month to the same month last year and the forecast, by region.

## New products and phase-outs
32. Build a launch curve for `<new item>` using these analog items.
33. Plan the run-out of `<old item>` before `<date>` with this inventory and forecast.
34. Find cannibalization between `<new item>` and existing items in the same family.

## Communication and process
35. Write a one-paragraph forecast commentary for this month in plain language.
36. Turn my description of how I adjust forecasts into documented rules: `<description>`.
37. List the planner decisions in my monthly cycle that could be automated, and the ones that should stay human.
38. Write a forecast override policy: when planners may override, required reason codes, and review.
39. Create a checklist for my monthly forecast cycle with timings.
40. List what data I'd need to start using an AI coworker for demand planning, and the risks.

---

## Where generic prompts break

Planning runs on context: which customer always over-orders before year-end, which promotion never performs, which plant is capacity-constrained in Q3. Prompts can analyze a file. They can't carry that context from month to month.

Heizen builds planning coworkers that do. Our demand planning and MRP work is live in production at a large consumer goods manufacturer. heizen.work
