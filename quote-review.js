// Each job requests one specific reminder. Recheck the supplied snapshot on every attempt.
const validId = id => typeof id === "string" && id.trim() === id && id.length > 0;
export function reviewReminder(job, account, prepared) {
  if (!validId(job?.accountId) || !validId(job?.quoteId) ||
      !validId(job?.reminderId) || job.accountId !== account?.id) {
    return "REVIEW_ID";
  }
  if (account.stopped === true) return "STOP_ALL";
  if (account.stopped !== false || account.permitted !== true) return "HOLD_PERMISSION";
  if (!Array.isArray(account.quotes)) return "REVIEW_MATCH";
  const matches = account.quotes.filter(quote => quote?.id === job.quoteId);
  if (matches.length !== 1) return "REVIEW_MATCH";
  const quote = matches[0];
  if (["accepted", "declined", "expired"].includes(quote.status)) return "SKIP_CLOSED";
  if (quote.status !== "open" || quote.reminderDue !== true) return "HOLD";
  const key = JSON.stringify([job.accountId, job.quoteId, job.reminderId]);
  if (prepared.has(key)) return "SKIP_DUPLICATE";
  prepared.add(key);
  return "PREPARE_DRAFT";
}
