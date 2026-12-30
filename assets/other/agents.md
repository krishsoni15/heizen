<!--
AGENTS.md for supply chain data teams, from Heizen (heizen.work).
Put this file at the root of the repository where your team keeps supply chain analytics code, SQL, notebooks and automation scripts.
Coding agents (Claude Code, Codex, Cursor and others) read AGENTS.md for project instructions.
-->

# AGENTS.md

## What this repo is
Supply chain analytics and automation for <Company>. Code here reads from <ERP / data warehouse> and produces reports, alerts and, where approved, writes back to systems of record.

## Domain rules (read before writing any code)
- **Definitions live in `/context`.** Use `context/supply-chain-context.md` and `context/glossary.md`. Never invent a definition of OTIF, lead time, demand or fiscal periods.
- **Fiscal calendar:** use the `dim_fiscal_calendar` table. Never use calendar months for fiscal reporting.
- **Units of measure:** always convert to base UoM using `dim_uom_conversion` before summing quantities. Never sum quantities across different UoMs.
- **Currency:** convert using the rate table for the transaction date. Report the currency in every output column name.
- **Demand vs shipments:** "demand" means `<orders / unconstrained demand table>`. Shipments are not demand.
- **Time zones:** store UTC; report in site local time using `dim_site.timezone`.
- **Vendors:** group by `vendor_parent_id`, not vendor name.

## Data access
- Default to read-only connections (`<connection name>`).
- Never write to production ERP tables directly. Writes go through `/writeback` services that call approved APIs.
- Never print or log bank account numbers, tax IDs or personal data. Mask to the last four characters.
- Large queries: filter by date and site first. Don't select `*` from transaction tables.

## Code conventions
- SQL: one CTE per logical step, named for what it holds (`open_po_lines`, not `t1`).
- Python: pandas for analysis, type hints on functions, no notebooks in `/src`.
- Every metric function has a docstring with its business definition and a test with a hand-calculated example.

## Testing
- Run `<test command>` before proposing changes.
- Metric changes need a reconciliation note: old value, new value, and why.
- Changes to writeback code need a dry-run log on sandbox data attached to the PR.

## Things you must not do
- Change thresholds in `/rules` without a linked approval from the rule owner.
- Silence or delete alerts to make tests pass.
- Add new data sources without updating `context/data-sources.md`.

## Who to ask
| Topic | Owner |
|---|---|
| Planning definitions | <name> |
| Procurement rules | <name> |
| ERP access | <name> |
| Data warehouse | <name> |

---
From Heizen, AI coworkers for supply chain. heizen.work
