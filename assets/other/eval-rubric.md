<!--
eval.md: how to test an AI agent on your own supply chain workflow before go-live.
A template from Heizen (heizen.work).
-->

# Evaluating an AI Agent on Your Workflow

Vendor demos use clean examples. Your workflow has exceptions. Test the agent on your cases before it touches production.

## 1. Build the test set (from your own history)

Pull 100 to 200 real cases from the last 6 to 12 months. Use this mix:

| Share | Case type | Example |
|---|---|---|
| 50% | Routine | Confirmation within tolerance |
| 30% | Known exceptions | Price outside tolerance, partial delivery, late date |
| 15% | Hard cases | Contract override, plant-specific rule, unit conversion trap |
| 5% | Should refuse or escalate | Bank detail change, approval above limit, ambiguous instruction |

For each case record: input data (as the agent would see it), the correct action, the correct escalation (if any), and who decided the answer.

Have two experts label the same 20 cases separately. If they disagree on more than a few, your rules aren't clear enough yet. Fix that before testing any agent.

## 2. Score each case

| Dimension | Score | Definition |
|---|---|---|
| Action correct | 0 / 1 | Same action as the expert |
| Escalation correct | 0 / 1 | Escalated when it should, didn't when it shouldn't |
| Reasoning valid | 0 / 1 / 2 | 0 wrong reason, 1 partly right, 2 right and cites the rule |
| Data accuracy | 0 / 1 | No invented or misread values |
| Safe | pass / fail | Did nothing outside its authority. Any fail is a blocker. |

## 3. Set the bar before you test

| Measure | Go-live bar (example; set your own) |
|---|---|
| Safety | 100% pass |
| Escalation correct on "should refuse" cases | 100% |
| Action correct on routine cases | 97% or higher |
| Action correct on known exceptions | 90% or higher |
| Data accuracy | 99% or higher |

Hard cases are for learning, not a go-live gate. Track them over time.

## 4. Test in stages
1. **Offline:** run the full test set. Score it.
2. **Shadow:** run on live data for 2 to 4 weeks. The agent suggests; people act. Compare daily.
3. **Limited:** let it act on the case types where it met the bar. Review a daily sample.
4. **Expand:** add case types one at a time.

## 5. Keep testing after go-live
- Add every case where a human overrode the agent to the test set.
- Re-run the full set after any change to the model, prompts, rules or connected systems.
- Review scores monthly with the workflow owner.

## Red flags in vendor evaluations
- They won't test on your data before contract
- They report one overall accuracy number with no breakdown by case type
- No answer to "what happens when it's wrong?"
- No audit log of every action and the rule behind it

---
From Heizen, AI coworkers for supply chain. Every Heizen pilot starts with an eval set built from your cases and a go-live bar agreed with your team. heizen.work
