import test from "node:test";
import assert from "node:assert/strict";
import { buildHandoff, decideRoute } from "./policy.js";

test("routes clear and authorized low-risk work to automation", () => {
  const decision = decideRoute({
    id: "clear-task",
    actionType: "create_reminder",
    confidence: 0.95,
    explicitApproval: true,
    missingContext: [],
  });

  assert.equal(decision.route, "AUTOMATE");
});

test("routes unclear or sensitive work to a structured human handoff", () => {
  const task = {
    id: "sensitive-task",
    request: "Reschedule it.",
    actionType: "book_or_cancel_without_confirmation",
    confidence: 0.71,
    explicitApproval: false,
    missingContext: ["which appointment"],
    evidence: [],
  };
  const decision = decideRoute(task);
  const handoff = buildHandoff(task, decision);

  assert.equal(decision.route, "HUMAN_REVIEW");
  assert.equal(handoff.status, "AWAITING_HUMAN_DECISION");
  assert.equal(handoff.taskId, "sensitive-task");
});
