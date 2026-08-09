import { decideRoute, buildHandoff } from "./policy.js";
import schoolNotice from "./school-notice.task.json" with { type: "json" };
import appointmentChange from "./appointment-change.task.json" with { type: "json" };

for (const task of [schoolNotice, appointmentChange]) {
  const decision = decideRoute(task);
  console.log(`\n${task.id}: ${decision.route}`);
  console.log(decision.reasons.join(" "));

  if (decision.route === "HUMAN_REVIEW") {
    console.log(JSON.stringify(buildHandoff(task, decision), null, 2));
  }
}
