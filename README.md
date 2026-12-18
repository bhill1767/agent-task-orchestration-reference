# When should a CRM reminder stop?

A customer accepts quote A. Quote B stays open. If the CRM closes every reminder for that customer, the sales team loses a legitimate follow-up. If the CRM ignores the acceptance, the customer gets a reminder for something they already bought.

## Quote follow-up

This [JavaScript example](./quote-review.js) checks each reminder against a fictional account and quote. It returns a decision without sending a message or changing a CRM record.

| Event | Result | Reason |
| --- | --- | --- |
| Quote A accepted | `SKIP_CLOSED` | The old reminder no longer applies. |
| Quote B open and due | `PREPARE_DRAFT` | The account allows reminders and exactly 1 quote matches. |
| Same reminder retries | `SKIP_DUPLICATE` | This run already recorded the same account, quote, and reminder. |
| Customer opts out | `STOP_ALL` | The stop applies across quotes, including retries. |

If 2 quotes match the same ID, the rule returns `REVIEW_MATCH`. Missing permission holds the reminder. The [tests](./review.test.js) show both cases.

## Run the examples

Use Node.js 18 or later. The examples use built-in modules and fictional records. No install, account, or API key is required.

```sh
npm test
npm run demo
```

The first 4 lines of demo output show the decisions in the table.

## Human review

The [task policy](./policy.js) also evaluates 2 structured requests. With a complete checklist, explicit approval, and a confidence score from 0.85 through 1, it allows preparation of a school reminder. An ambiguous appointment change goes to a person with the missing details and the reason for review. Unrecognized actions always go to review.

The examples start with structured data. They do not call a model, authenticate approvals, execute tasks, or store decisions between runs. The quote example uses a supplied account snapshot and an in-memory set. A production worker needs fresh permission checks before delivery and a durable way to prevent duplicates across workers and restarts.

## Related walkthrough

[Watch the GoHighLevel audit trail](https://www.loom.com/share/940142ac6cab4f6e825989273f1d5412). This separate recording covers a written procedure, CRM updates, and a record of each action.

Brian Hill · Clearline Creative
