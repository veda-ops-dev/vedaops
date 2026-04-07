# tests/hammer

Hammer gate tests for VedaOps.

Hammer is not a cosmetic test suite. Hammer is the structural integrity gate.

Hammer tests verify:
- allowed behavior works
- forbidden behavior fails
- boundary violations are rejected
- invalid state transitions are rejected
- DB constraints are actually enforced
- rollback and atomicity claims are real

A phase is not complete because code runs.
A phase is complete when the relevant hammer gate passes.

Hammer implementation grows with each phase starting from Phase 3/4.
