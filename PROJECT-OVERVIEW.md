# Project Overview — VedaOps

## Purpose

This file provides a concise overview of what VedaOps is, what it is for, what systems it contains, and what the current implementation focus is.

It is an orientation document, not an architecture authority document.

For architectural source of truth, see:
- `C:\dev\v-ecosystem-docs`
- `ARCHITECTURE-SOURCE-OF-TRUTH.md`

---

## What VedaOps Is

VedaOps is a desktop application built around a three-system internal architecture called the **V Ecosystem**.

The V Ecosystem consists of:

- **Project V** — planning truth
- **VEDA** — evidence / signal / observability truth
- **V Forge** — execution truth

VedaOps is the product/application.
The V Ecosystem is the internal multi-system operating model inside the product.

---

## Why VedaOps Exists

VedaOps exists to support disciplined, governed coordination between:

- planning
- observability/evidence
- execution

It is designed to keep those concerns separate, explicit, and traceable instead of collapsing them into one shapeless system.

The goal is not just to “make workflows happen.”
The goal is to make them happen with:
- clear system boundaries
- explicit schema authority
- governed seams
- durable activity trail records
- hammer-testable integrity

---

## Core System Model

### Project V
Project V owns planning truth.

It governs:
- projects
- approvals
- decisions
- handoffs
- intake outcomes
- readiness / launch planning records

### VEDA
VEDA owns evidence / signal / observability truth.

It governs:
- evidence
- signal packages
- observatory scope changes
- observability-side provenance and interpretation

### V Forge
V Forge owns execution truth.

It governs:
- tasks
- execution returns
- execution intelligence
- bounded execution findings
- content graph truth

---

## What VedaOps Is Not

VedaOps is not:

- a single-system blob where planning, evidence, and execution all own the same truth
- a convenience-first codebase that invents schema or endpoints ad hoc
- a desktop shell that replaces the actual system model
- a SQLite-only toy replacing the core canonical system persistence model
- a license to bypass workflows, interfaces, schema authority, or activity-trail obligations

The architecture model is intentional and must be preserved in implementation.

---

## Current Implementation Focus

The current implementation focus is the MVP spine:

1. Project V creates `handoff`
2. V Forge receives/confirms `handoff`
3. V Forge creates `task`
4. V Forge emits `execution_return`
5. Project V receives/processes `execution_return`
6. activity trail records are produced through the slice

This is the first real implementation slice because it proves:
- the seam contracts work
- the schema contracts are usable
- the activity trail works
- Project V and V Forge can coordinate without boundary drift

---

## Repo Split

### Authority / source docs
- `C:\dev\v-ecosystem-docs`

### Implementation / code repo
- `C:\dev\vedaops`

The docs repo is the architectural source of truth.
The code repo implements that truth.

Implementation must not silently redefine architecture.

---

## How To Use This Repo

For implementation work, start with:

- `ARCHITECTURE-SOURCE-OF-TRUTH.md`
- `dev-roadmap/00a-llm-session-bootstrap.md`
- `dev-roadmap/00b-authority-and-guardrails.md`
- `dev-roadmap/00c-current-status.md`
- `dev-roadmap/00-master-roadmap.md`
- `dev-roadmap/doc-authority-map.md`

Then read the active phase doc and the required authority docs for that phase.