# Root Cause Prompt Chain

A six-step prompt chain for supply chain and manufacturing problems: late deliveries, stockouts, quality escapes, recurring invoice holds, missed OTIF. Run the steps in order in one conversation.

---

**Step 1. Define the problem**
> I want to do a root cause analysis. Problem: `<description>`. Help me write a problem statement that includes what happened, where, when, how often, and the measured impact. Ask me for any of those I haven't given. Don't suggest causes yet.

**Step 2. Gather facts**
> Here is the data and timeline I have: `<paste>`. Build a factual timeline. Separate facts (with source) from opinions or assumptions. List the evidence that's missing and who would have it.

**Step 3. Brainstorm causes (fishbone)**
> Build a fishbone diagram as a table with categories: people, method, machine, material, measurement, environment, and for supply chain problems also: system and data, supplier, policy. List possible causes under each. Mark each cause as SUPPORTED, CONTRADICTED or UNTESTED by the facts in step 2.

**Step 4. Five Whys on the strongest causes**
> Take the two causes most supported by the evidence. For each, run a 5 Whys. At each "why", say what evidence supports the answer. Stop where the answer becomes a process or policy we control. If an answer is a guess, say so.

**Step 5. Test**
> For each root cause, suggest a quick test that would confirm or rule it out with data we already have or can get within a week. Write the exact data pull or question for each test.

**Step 6. Actions**
> Write corrective actions for the confirmed root causes. For each: action, owner, due date, and how we'll measure that it worked. Separate containment (stop the bleeding now) from permanent fixes. Add one action to prevent recurrence in other plants, lines or suppliers.

---

**Bonus: check the analysis**
> Read the whole analysis as a skeptical operations director. Where did we jump to conclusions? Which causes did we dismiss too quickly? What would make this happen again even if we do every action?

---

## Where generic prompts break

Root cause analysis is only as good as the evidence. In supply chain, the evidence is spread across ERP, TMS, WMS, quality systems and email, and the same problem recurs because nobody connects the cases.

Heizen builds AI coworkers that link related exceptions across systems, so recurring root causes surface before the next incident. heizen.work
