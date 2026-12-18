import { readFileSync } from "node:fs";
import { decideRoute, buildHandoff } from "./policy.js";
import { reviewReminder } from "./quote-review.js";

const account = {
  id: "sample", stopped: false, permitted: true,
  quotes: [
    { id: "A", status: "accepted", reminderDue: true },
    { id: "B", status: "open", reminderDue: true },
  ],
};
const prepared = new Set();
function check(quoteId, label) {
  const job = { accountId: account.id, quoteId, reminderId: "day-2" };
  console.log(label + " -> " + reviewReminder(job, account, prepared));
}
check("A", "A accepted");
check("B", "B open");
check("B", "B retry");
account.stopped = true;
check("B", "B after STOP");

for (const file of ["appointment-change.task.json", "school-notice.task.json"]) {
  const task = JSON.parse(readFileSync(new URL(file, import.meta.url), "utf8"));
  const decision = decideRoute(task);
  console.log("\n" + task.id + ": " + decision.route);
  if (decision.route === "HUMAN_REVIEW") {
    console.log(JSON.stringify(buildHandoff(task, decision), null, 2));
  }
}
