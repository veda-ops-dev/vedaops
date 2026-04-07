# VedaOps LLM Session Bootstrap

## Purpose

This file is the required bootstrap context for any LLM session doing implementation work in `C:\dev\vedaops`.

It exists to prevent drift, schema invention, endpoint invention, naming confusion, and cross-system ownership mistakes.

Read this file before reading any phase doc or writing any code.

---

## Project Identity

The project being built is **VedaOps**.

VedaOps is the application/product.

The **V Ecosystem** is the architecture model inside VedaOps. It consists of:

- **Project V** — planning truth
- **VEDA** — evidence / signal / observability truth
- **V Forge** — execution truth

Do not refer to the product itself as “v-ecosystem.”
The V Ecosystem is the internal multi-system architecture of VedaOps.

---

## Source Repo vs Code Repo

### Authority / source docs live in:
- `C:\dev\v-ecosystem-docs`

### Implementation / code output lives in:
- `C:\dev\vedaops`

The docs repo is the architecture and authority source.
The code repo implements that authority.

Do not silently rewrite architecture in code because implementation convenience suggests it.
If code reveals a real gap, log it explicitly and route it back to the authority docs intentionally.

## Audit and History Docs Are Not Implementation Authority

The `audit/` folders in `C:\dev\v-ecosystem-docs` are historical validation artifacts.
They explain how the repo reached its current state.
They are not the primary source for current implementation requirements.

Implementation must follow the current live authority docs — the schema authority docs,
interface docs, governance docs, and workflow docs — not stale audit commentary,
gap summaries, or pre-code notes that predate the corrections those docs now contain.

If audit content and a current authority doc conflict, the current authority doc wins.

---

## Non-Negotiable Truth Ownership

These system roles are fixed:

- **Project V** = planning truth
- **VEDA** = signal / evidence / observability truth
- **V Forge** = execution truth

No system may quietly take ownership of another system’s truth.

Examples:
- Project V must not become local evidence truth
- VEDA must not become planning truth
- V Forge must not become approval or decision truth

Cross-system references must remain thin references, not copied canonical truth.

---

## What This Session Must Not Do

Do not:

- invent new schema because it feels convenient
- invent new endpoints because it feels convenient
- bypass documented seams
- bypass documented lifecycle/state rules
- duplicate canonical truth across systems
- introduce “temporary” shortcuts that violate system boundaries
- assume old VEDA ownership rules still apply where the current V Ecosystem baseline reassigned ownership
- treat hammer tests as optional or cosmetic

If a needed field, state, or endpoint is not clearly supported by authority docs, stop and report the gap instead of improvising.

---

## Required Read Order for Coding Work

Before doing any coding task, read in this order:

1. `C:\dev\vedaops\dev-roadmap\00a-llm-session-bootstrap.md`
2. `C:\dev\vedaops\dev-roadmap\00b-authority-and-guardrails.md`
3. `C:\dev\vedaops\dev-roadmap\00c-current-status.md` *(when created / maintained)*
4. the active phase doc in `C:\dev\vedaops\dev-roadmap\`
5. the authority docs listed for that phase from `C:\dev\v-ecosystem-docs`

If the active phase doc says certain docs are required, they are required.

---

## Coding Context Rule

When implementing a phase, the LLM must use:

- the active phase doc as execution scope
- the listed authority docs as architecture truth
- the guardrails doc as implementation law
- the hammer gates doc as completion criteria

Do not code from memory alone.
Do not code from summaries alone.
Do not code from vague assumptions about how “systems like this usually work.”

---

## DB / API Discipline Summary

- DB schema must derive from authority docs
- endpoint surfaces must derive from documented seams / workflows / entities
- if schema is partial, report it before adding fields
- if an endpoint is not supported by authority docs, do not invent it
- no convenience endpoints that blur Project V / VEDA / V Forge boundaries
- SQLite is for desktop/local app concerns only
- the main system persistence uses the canonical system databases, not SQLite stand-ins

---

## Hammer Discipline Summary

Hammer tests are gates.

Hammer is not just happy-path verification.
Hammer exists to verify:

- allowed behavior works
- forbidden behavior fails
- boundary violations fail
- invalid state transitions fail
- rollback and atomicity claims are real
- DB constraints are actually enforced

A phase is not complete because code runs.
A phase is complete when its hammer gate passes.

---

## System Pattern Reminder

Each system has a distinct operating pattern:

- **Project V**  
  `entity + decision + approval + lifecycle`

- **VEDA**  
  `entity + observation + time + interpretation`

- **V Forge**  
  `entity + task + execution + return`

If a proposed implementation does not fit the owning system’s pattern, ownership is probably wrong.

---

## Final Rule

If implementation convenience conflicts with documented authority, convenience loses.

If a real gap exists, report it explicitly.
Do not improvise architecture in code.
