# Agent Task Orchestration Reference

A small, runnable reference for agentic systems that must turn a messy request into a controlled next action.

It models a rule that is easy to say and easy to miss in implementation: an agent may automate low-risk work, but it must hand off when the request is ambiguous, requires a sensitive action, or exceeds the authority it has been given.

This is a public reference implementation, not a client codebase. It contains no credentials, client data, vendor secrets, or production integrations.

## What it demonstrates

- A durable task contract: request, normalized task, evidence, status, and audit events.
- Explicit authority boundaries before a tool action is allowed.
- Deterministic human handoff with the context and decision needed to finish a task.
- Task-specific state instead of unconstrained permanent memory.
- A testable policy layer that can sit behind a chat interface, workflow engine, or operations queue.

## Design

```mermaid
flowchart LR
  Request[Messy user request] --> Normalize[Normalize task]
  Normalize --> Policy{Authority + confidence check}
  Policy -->|Low-risk / clear| Automate[Tool action]
  Policy -->|Ambiguous / sensitive| Handoff[Human operations queue]
  Automate --> Evidence[Evidence + audit event]
  Handoff --> Evidence
  Evidence --> Result[Verified next action]
```

The policy is intentionally deterministic. An LLM can classify, summarize, research, and propose a plan, but it does not get to decide that it may spend money, change an account, make a high-impact commitment, or act on an unclear instruction.

## Run it

Requires Node.js 18 or newer.

```bash
npm test
npm run demo
```

The demo evaluates two tasks:

1. A school-notice reminder with sufficient context — routed for automated preparation.
2. An appointment change without the required authorization — routed to a human with a structured handoff.

## What I would add in a product

- Per-user or per-family database isolation and authenticated access.
- Source links and citations for research-derived answers.
- Tool adapters with idempotency keys, retries, and auditable execution receipts.
- A human queue with service-level expectations, ownership, and approval capture.
- Evaluation cases that measure correct completion, duplicate prevention, and escalation quality.

## Evidence of a live constrained-agent workflow

This reference is paired with a redacted live walkthrough of an SOP-executing agent: Markdown procedure → constrained plan → live CRM actions → JSONL audit record → completion or failure result.

https://www.loom.com/share/940142ac6cab4f6e825989273f1d5412

