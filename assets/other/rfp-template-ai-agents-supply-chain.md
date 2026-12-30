# RFP Template: Buying AI Agents for Supply Chain

*A template from Heizen (heizen.work). Use it with any vendor, including us. Delete what doesn't apply.*

---

## 1. About us (buyer fills in)
- Company, industry, revenue band, sites
- ERP and other systems in scope
- Functions in scope: planning / procurement / payments / manufacturing / logistics
- Our AI and security policies (attach)

## 2. The workflow(s)
For each workflow in scope:
- Description, volume per week, team size today
- The pain, in our words
- Current measures and baseline (if known)
- What "success" means to us
- Out of scope

## 3. What we're asking vendors to propose
An AI solution that takes on part of the workflow(s) above, works with our systems, follows our business rules, and escalates to our people within agreed authority.

## 4. Questions for vendors

### A. Approach and domain knowledge
1. Describe how you learn our business rules and exceptions. Who does that work, and what's their supply chain background?
2. Show a rules document or equivalent from a past deployment (redacted).
3. How do you handle rules that differ between plants, suppliers or customers?
4. What part of this workflow would you recommend we NOT automate, and why?

### B. Product and build
5. Is your solution configured software, custom-built, or a mix? What's standard and what's built for us?
6. Which models do you use? Can we choose or change them? What happens when a model is updated?
7. How does the agent decide when to act and when to escalate? Show the escalation design.
8. What does the agent do when it's uncertain or data is missing?

### C. Integration
9. How do you read from and write to our ERP? Which APIs? Any direct table access?
10. How do you prevent duplicate or incorrect postings?
11. What access do you need, and what's the minimum for a pilot?
12. What happens to the solution if we change ERP versions or migrate?

### D. Evaluation and proof
13. Will you test on our historical cases before contract? How many cases, and who builds the test set?
14. Report accuracy by case type, not one overall number. What are your go-live criteria?
15. Provide two references for deployments in a similar workflow, reachable by phone.
16. What has failed in past deployments, and what did you change?

### E. Governance, security and audit
17. What is logged for each agent action? How long is it retained? Can we export it?
18. How do we pause or roll back the agent?
19. Security certifications (for example SOC 2), data residency, subprocessors, model provider data terms.
20. How is our data used? Is it ever used to train models?

### F. People and change
21. Who will be on our account day to day? Are they embedded with our team?
22. How do you handle team concerns about AI taking work?
23. What training and documentation do our people get?

### G. Commercials and ownership
24. Pilot structure, duration, price, and what's included.
25. Production pricing model and what drives it.
26. Who owns the code, prompts, rules and models built for us? What happens if we end the contract?
27. Exit plan: how do we take over or transition?

## 5. Evaluation criteria (buyer sets weights)
| Criterion | Weight |
|---|---|
| Domain depth and approach to our rules | |
| Evidence on our own cases | |
| Integration and write-back safety | |
| Governance and audit | |
| People and embedding | |
| Ownership and exit | |
| Price | |

## 6. Timeline
RFP issued, questions due, responses due, demos on our data, references, decision.

---
Heizen builds AI coworkers for supply chain, with forward-deployed domain experts and AI engineers, on your existing ERP, with full IP handoff. We'd welcome being evaluated against this template. heizen.work
