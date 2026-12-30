# Plant Manager Prompt Pack

30 prompts for shift handovers, downtime, OEE and daily production meetings.

**How to use:** paste shift logs, downtime records, production reports or maintenance data, then the prompt.

**0. Context setter**
> You are an operations manager at a `<process / discrete>` manufacturing plant making `<products>` on `<N>` lines with `<N>` shifts. Profile this data first: lines, shifts, date range, missing entries, and how downtime is coded. Ask before you assume what a code means.

## Shift handover
1. Turn these shift notes into a handover: output vs plan, issues open, safety items, what the next shift must do first.
2. Compare the last three shift handovers and list issues that keep coming back.
3. Draft the agenda for today's tier 1 meeting from this data.
4. List every commitment made in these meeting notes with owner and due time.

## OEE and output
5. Calculate OEE by line for the week (availability, performance, quality), showing the formula and inputs.
6. Show the biggest losses by category for `<line>`.
7. Compare output vs plan by line and shift and explain the three biggest gaps using the data.
8. Find shifts or crews with consistently different performance, and list possible reasons as hypotheses only.
9. Turn this OEE table into three sentences for the plant review.

## Downtime and root cause
10. Pareto the downtime by reason for the last `<N>` weeks.
11. Find downtime entries with vague reasons ("other", "misc") and suggest better codes.
12. Run a 5 Whys on this downtime event using the facts provided, and mark where I need more evidence.
13. Build a fishbone (people, method, machine, material, measurement, environment) for `<problem>`.
14. Find failure patterns before breakdowns in this maintenance log.
15. Draft a corrective action report for `<event>`.

## Quality and scrap
16. Calculate scrap rate by line, product and reason.
17. Find products whose scrap rose in the last month and possible causes.
18. Summarize these quality holds and what's needed to release each.

## Materials and schedule
19. Compare the production schedule with material availability and list orders at risk.
20. Suggest a re-sequence for tomorrow to reduce changeover time, given these changeover times.
21. Find work orders completed in the system later than they were produced, using these logs.
22. List material consumption variances vs BOM above 5%.

## People and safety
23. Summarize safety observations this week and the open actions.
24. Draft a toolbox talk on `<topic>` in plain language, under 3 minutes when read aloud.
25. Build a skills matrix template for `<line>` operators.

## Reporting and improvement
26. Write a weekly plant report: safety, quality, delivery, cost, people.
27. List three improvement projects suggested by this data, with expected impact labelled as estimates.
28. Document the startup procedure for `<line>` from this description: `<description>`.
29. List which plant reporting tasks an AI coworker could take over.
30. List what an AI coworker would need to write production data back to the ERP correctly.

---

## Where generic prompts break

The plant knows what happened. The ERP often finds out late or never. Writing floor data back into the ERP correctly, by work order, lot and location, is integration work plus plant-specific rules.

Heizen builds AI coworkers that capture production data from the floor and post it to the ERP safely. heizen.work
