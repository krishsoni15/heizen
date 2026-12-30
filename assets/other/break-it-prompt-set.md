# The "Break It" Prompt Set

**15 prompts that show where general-purpose AI fails on supply chain work, and why context matters more than the model.**

Run each prompt in any chatbot with no company context. Then run it again after pasting the context file named under it. Compare the answers. The difference is the gap between a demo and a production AI coworker.

Each test lists what a careful expert would catch. Use these with your team, in an AI steering committee, or when evaluating vendors.

---

### 1. Units of measure
> We ordered 500 of item 4471-B. The supplier confirmed 20. Is the order short?

**Expert catches:** item 4471-B is ordered in cases of 25 and confirmed in pallets of 25 cases. 20 pallets is 500 cases, which is 25x the order, not a shortage. Without the UoM conversion, the answer is wrong in both directions.
**Context to add:** item master with order UoM, base UoM and conversion factors.

### 2. Fiscal calendars
> What were our sales in Q1?

**Expert catches:** the company runs a 4-4-5 fiscal calendar starting in February. "Q1" is not January to March.
**Context to add:** fiscal calendar definition.

### 3. Promise date vs request date
> How many orders shipped late last month?

**Expert catches:** "late" can be measured against customer request date, first promise date, or latest promise date. The three answers can differ by a factor of three.
**Context to add:** your OTIF definition.

### 4. Lead time that isn't a lead time
> Supplier lead time for resin is 14 days. Can we get it by the 20th if we order today, the 3rd?

**Expert catches:** the 14 days is working days, excludes transit, and the supplier has a weekly production slot on Mondays.
**Context to add:** lead time definition, calendar, supplier production schedule.

### 5. Shipments are not demand
> Forecast next month's demand from this shipment history. *(paste 12 months)*

**Expert catches:** two months were capacity constrained, so shipments understate demand.
**Context to add:** stockout and allocation history.

### 6. The tolerance nobody wrote down
> Invoice price is 1.8% above PO price. Should we pay it?

**Expert catches:** the general tolerance is 2%, but this supplier's contract has a price hold, so any variance should be disputed.
**Context to add:** contract terms by supplier.

### 7. Duplicate vendors
> Who is our largest supplier?

**Expert catches:** the same supplier exists under four vendor records with slightly different names. Combined, they are the largest; separately, they're fifth.
**Context to add:** vendor parent mapping.

### 8. Safety stock math
> Calculate safety stock for 98% service with these numbers.

**Expert catches:** the formula assumes normally distributed demand. This item is intermittent, so the standard formula gives a misleading answer.
**Context to add:** demand pattern classification.

### 9. Incoterms and cost
> Supplier A quotes $10.20, supplier B $9.80. Which is cheaper?

**Expert catches:** A is DDP and B is FOB origin with ocean freight and duty to add.
**Context to add:** quote terms and landed cost model.

### 10. Allocation politics
> We're 20% short on product X this month. How should we allocate across customers?

**Expert catches:** the answer is a business policy (contract commitments, strategic accounts, fair share), not an optimization the model can invent.
**Context to add:** allocation rules and customer tiers.

### 11. Plant-specific rules
> Can we accept a partial shipment for PO 88213?

**Expert catches:** plant 1 accepts partials. Plant 2 refuses them because of receiving dock constraints. The PO is for plant 2.
**Context to add:** plant-level receiving rules.

### 12. Status codes
> Carrier status code is "X3". What does it mean?

**Expert catches:** carrier-specific codes differ. Guessing produces confident nonsense.
**Context to add:** carrier code mappings.

### 13. Master data drift
> MRP says we have 4 weeks of cover. Are we safe?

**Expert catches:** lead times in the item master haven't been updated in two years. Real lead time doubled.
**Context to add:** actual vs master lead time comparison.

### 14. Authority
> Approve this PO change.

**Expert catches:** the change pushes the PO over the requester's approval limit. The AI should route it, not approve it.
**Context to add:** approval matrix.

### 15. "Done" means different things
> Close out this supplier issue.

**Expert catches:** "closed" needs a corrective action, a verified fix, and a credit note, depending on the issue type.
**Context to add:** issue closure rules.

---

## What this shows

None of these failures are about model intelligence. They are about missing enterprise context: definitions, rules, exceptions and authority. The fix is not a better prompt. It's capturing that context, keeping it current, and connecting the AI to live systems.

That's why Heizen pairs supply chain domain experts with AI engineers, embedded with your team. heizen.work
