# Order Status Prompt Pack for Customer Service

20 prompts for customer service and order management teams answering "where's my order?" and related questions.

**How to use:** paste the order, shipment and inventory data, plus the customer's message.

**0. Context setter**
> You are a customer service representative at a `<B2B manufacturer / CPG company>`. Our customers are `<distributors / retailers / OEMs>`. Use only the order and shipment data I give you. Never promise a date the data doesn't support. If you don't know, say when we'll know.

## Answering customers
1. Read this customer email and list every question they're asking.
2. Using this order data, answer the customer: status of each line, ship date, tracking, and anything backordered.
3. Draft a reply for a partially shipped order: what shipped, what didn't, when the rest ships.
4. Draft a delay notice with the reason, new date and what we're doing, without blaming anyone.
5. Rewrite my reply to be shorter and warmer, keeping every fact.
6. Draft a reply declining an expedite request politely, with an alternative.
7. Translate this reply into `<language>` keeping a professional tone.

## Investigating
8. Compare the customer's PO with our sales order and list differences in items, quantities, prices and dates.
9. Trace order `<X>` from entry to delivery using this data and find where it got stuck.
10. Find all open orders for `<customer>` with lines at risk of missing the requested date.
11. Check whether we have inventory at another location that could fill this backorder.

## Patterns
12. Group this week's customer inquiries by type and count them.
13. Find customers who ask for status most often, and what's driving it.
14. List the top five reasons orders are late, from these case notes.
15. Suggest proactive notifications that would remove the most inbound inquiries.

## Process
16. Turn my explanation of how we handle backorders into a step-by-step SOP: `<description>`.
17. Write a macro library: 10 reply templates for common order questions.
18. Write rules for when a customer issue must go to a manager.
19. List which order status questions an AI coworker could answer on its own, and which need a person.
20. List the data an AI coworker needs to answer order status questions accurately, and from which systems.

---

## Where generic prompts break

Customers ask "where's my order?" because the answer is spread across ERP, WMS, TMS and carrier sites. Answering accurately, at scale, means connecting all of them and knowing which customers have special handling.

Heizen builds AI coworkers that answer order status from live systems and send proactive updates before customers ask. heizen.work
