# Recording-to-SOP Prompts

Turn a screen recording or a talk-through of a task into a standard operating procedure an AI coworker or a new hire can follow.

**Step 0: record.** Ask the expert to share their screen and talk through the task as they do it, including why they make each decision. Use any meeting tool that produces a transcript. One real task, start to finish, is better than a general explanation.

---

**Prompt 1. Clean the transcript**
> Here is a transcript of `<role>` doing `<task>` while explaining it: `<paste>`. Remove filler and small talk. Keep every step, every system or screen mentioned, every number or threshold, and every "because" or "unless". Don't summarize yet.

**Prompt 2. Extract steps**
> From the cleaned transcript, write the numbered steps. For each step: action, system and screen, data looked at, decision made (if any), and output. Mark any step where the expert hesitated or said "it depends".

**Prompt 3. Extract decision rules**
> List every decision the expert made. For each: the condition, the action, any exceptions mentioned, and the threshold if stated. Write them as IF / THEN / UNLESS rules. Mark rules that are implied but not stated.

**Prompt 4. Find gaps**
> List the questions I need to ask the expert to finish this SOP: unclear thresholds, "it depends" moments, steps where they used judgment, and exceptions they mentioned but didn't explain.

**Prompt 5. Write the SOP**
> Using the steps, rules and the expert's answers to the gap questions (`<paste answers>`), write the SOP with these sections: purpose, trigger, roles, systems, steps, decision rules table, exceptions, escalation, records to keep, and review date.

**Prompt 6. Make it agent-ready**
> Rewrite the decision rules so that each one is testable by software: specific fields, comparisons and values. Add an escalation matrix: which actions an AI agent may take alone, which need approval, and from whom.

**Prompt 7. Test it**
> Here are three real cases from last month: `<paste>`. Walk through the SOP for each case and tell me where the SOP gives the wrong answer or no answer.

---

## Where generic prompts break

One recording captures one person on one day. Different people on the same team often do the same task differently, and the rare exceptions only show up over months.

Heizen's forward-deployed domain experts map processes across the team, capture the exceptions as they happen, and keep the rules current in Supply Chain Brain. heizen.work
