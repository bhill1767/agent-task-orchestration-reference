// Only approved reminder preparation is in scope. This module never executes actions.
const text = value => typeof value === "string" && value.trim().length > 0;

export function decideRoute(task) {
  const reasons = [];
  if (!text(task?.id)) reasons.push("Identify the task.");
  if (task?.actionType !== "create_reminder") {
    reasons.push("Only reminder preparation can proceed automatically.");
  }
  if (task?.explicitApproval !== true) reasons.push("Confirm approval.");
  const confidence = task?.confidence;
  if (!Number.isFinite(confidence) || confidence < 0.85 || confidence > 1) {
    reasons.push("Check the request and its confidence score.");
  }
  if (!Array.isArray(task?.missingContext) || !task.missingContext.every(text)) {
    reasons.push("Verify the missing-context checklist.");
  } else if (task.missingContext.length) {
    reasons.push("Missing context: " + task.missingContext.join(", ") + ".");
  }
  if (reasons.length) return { route: "HUMAN_REVIEW", reasons };
  return { route: "AUTOMATE", reasons: ["Prepare the approved reminder locally."] };
}

export function buildHandoff(task, decision) {
  if (decision.route !== "HUMAN_REVIEW") {
    throw new Error("A handoff requires a human-review decision.");
  }
  return {
    taskId: task?.id ?? null,
    requestedOutcome: task?.request ?? null,
    requestedAction: task?.actionType ?? null,
    evidence: Array.isArray(task?.evidence) ? task.evidence : [],
    missingContext: Array.isArray(task?.missingContext) ? task.missingContext : null,
    whyHumanIsNeeded: decision.reasons,
    decisionNeeded: "Review the reasons and confirm the next step.",
    status: "AWAITING_HUMAN_DECISION",
  };
}
