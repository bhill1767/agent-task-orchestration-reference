import test from "node:test";
import assert from "node:assert/strict";
import { decideRoute, buildHandoff } from "./policy.js";
import { reviewReminder } from "./quote-review.js";

const permitted = {
  id: "task", actionType: "create_reminder", confidence: 0.85,
  explicitApproval: true, missingContext: [],
};
for (const [name, patch] of Object.entries({
  "no task ID": { id: " " },
  "unknown action": { actionType: "export_records" },
  "sensitive even with approval": { actionType: "spend_money" },
  "text approval": { explicitApproval: "false" },
  "no approval": { explicitApproval: false },
  "absent confidence": { confidence: undefined },
  "string score": { confidence: "0.95" },
  "non-finite score": { confidence: NaN },
  "above range": { confidence: 1.2 },
  "below threshold": { confidence: 0.849 },
  "no checklist": { missingContext: undefined },
  "malformed checklist": { missingContext: {} },
  "incomplete request": { missingContext: ["time"] },
})) {
  test(name + " requires review", () => {
    assert.equal(decideRoute({ ...permitted, ...patch }).route, "HUMAN_REVIEW");
  });
}
test("null request produces a handoff without throwing", () => {
  assert.equal(buildHandoff(null, decideRoute(null)).status, "AWAITING_HUMAN_DECISION");
});
test("threshold is inclusive and automatic work cannot become a handoff", () => {
  const decision = decideRoute(permitted);
  assert.equal(decision.route, "AUTOMATE");
  assert.throws(() => buildHandoff(permitted, decision));
});

const job = { accountId: "sample", quoteId: "B", reminderId: "day-2" };
const open = { id: "B", status: "open", reminderDue: true };
const account = {
  id: "sample", stopped: false, permitted: true,
  quotes: [{ id: "A", status: "accepted", reminderDue: true }, open],
};
test("closing one quote preserves the other and retries do not duplicate it", () => {
  const seen = new Set();
  for (let run = 0; run < 2; run++) {
    assert.equal(reviewReminder({ ...job, quoteId: "A" }, account, seen), "SKIP_CLOSED");
    assert.equal(reviewReminder(job, account, seen), run ? "SKIP_DUPLICATE" : "PREPARE_DRAFT");
  }
  assert.equal(seen.size, 1);
  for (const quoteId of ["A", "B"]) {
    assert.equal(reviewReminder({ ...job, quoteId }, { ...account, stopped: true }, seen), "STOP_ALL");
  }
});
for (const [name, change, reason] of [
  ["unknown permission", { permitted: undefined }, "HOLD_PERMISSION"],
  ["missing stop status", { stopped: undefined }, "HOLD_PERMISSION"],
  ["another account", { id: "other" }, "REVIEW_ID"],
  ["ambiguous quote", { quotes: [open, open] }, "REVIEW_MATCH"],
  ["unknown quote", { quotes: [] }, "REVIEW_MATCH"],
  ["unknown status", { quotes: [{ ...open, status: "pending" }] }, "HOLD"],
  ["early reminder", { quotes: [{ ...open, reminderDue: false }] }, "HOLD"],
]) {
  test(name + " blocks draft preparation", () => {
    const seen = new Set();
    assert.equal(reviewReminder(job, { ...account, ...change }, seen), reason);
    assert.equal(seen.size, 0);
  });
}
