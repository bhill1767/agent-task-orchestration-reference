const SENSITIVE_ACTIONS = new Set([
  "spend_money",
  "change_account",
  "share_sensitive_data",
  "book_or_cancel_without_confirmation",
]);

export function decideRoute(task) {
  const reasons = [];

  if (task.confidence < 0.85) {
    reasons.push("The request is not clear enough for an autonomous action.");
  }

  if (task.missingContext.length > 0) {
    reasons.push(`Missing context: ${task.missingContext.join(", ")}.`);
  }

  if (SENSITIVE_ACTIONS.has(task.actionType) && !task.explicitApproval) {
    reasons.push("The requested action requires explicit approval.");
  }

  return reasons.length === 0
    ? { route: "AUTOMATE", reasons: ["Task is clear, authorized, and low risk."] }
    : { route: "HUMAN_REVIEW", reasons };
}

export function buildHandoff(task, decision) {
  if (decision.route !== "HUMAN_REVIEW") {
    throw new Error("A handoff can only be built for a human-review decision.");
  }

  return {
    taskId: task.id,
    requestedOutcome: task.request,
    requestedAction: task.actionType,
    evidence: task.evidence,
    missingContext: task.missingContext,
    whyHumanIsNeeded: decision.reasons,
    decisionNeeded: "Confirm the missing information or approve the sensitive action.",
    status: "AWAITING_HUMAN_DECISION",
  };
}
