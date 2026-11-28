// Blog posts. Every number comes from shared/PROOF-BANK.md (real work, real measurements).
// Client products are described by pattern only; code samples are small examples written
// for the post, never client code. MailValid is Techorigins' own product, so it is named.
// Plain data on purpose: vite.config.js imports this file to write one static HTML page
// per post (title, description, Open Graph) so links unfurl and search engines can read them.

export const posts = [
  {
    slug: "idempotent-payment-webhooks",
    title: "Two webhooks, one payment: making credit grants idempotent",
    description:
      "A payment provider sent the same success event twice, about a second apart, and both granted credits. The fix is a claim row inserted in the same transaction as the grant.",
    date: "2026-11-28",
    tags: ["Payments", "PostgreSQL", "Idempotency"],
    body: `
At MailValid, users buy credits to verify email addresses. We found that one payment could grant credits twice. The payment provider had sent the same success event twice, about one second apart, and our handler granted credits both times.

This is normal behaviour, not a provider bug. Webhook delivery is **at least once**. A provider retries when your server is slow to answer, when a network hop drops the response, or for its own internal reasons. If a second delivery can change money, it will eventually change money.

## The tempting fix that does not work

The first idea most people have is a check before the grant:

\`\`\`python
def handle_payment_succeeded(event):
    if Payment.objects.filter(payment_id=event.payment_id, processed=True).exists():
        return  # already handled
    grant_credits(event.user_id, event.credits)
    Payment.objects.filter(payment_id=event.payment_id).update(processed=True)
\`\`\`

Two deliveries one second apart can both run the \`exists()\` check before either one writes \`processed=True\`. Both see "not processed", both grant. This is a check-then-act race, and a one second gap is plenty of time for it, because the grant itself does a few queries.

## Claim first, in the same transaction

The fix is to make the database decide who wins. We added a table whose primary key is the provider's payment id:

\`\`\`sql
CREATE TABLE processed_payments (
    payment_id  text PRIMARY KEY,
    processed_at timestamptz NOT NULL DEFAULT now()
);
\`\`\`

The handler claims the id with an insert, and only grants credits if the insert actually created a row:

\`\`\`python
def handle_payment_succeeded(conn, event):
    with conn.transaction():
        claimed = conn.execute(
            """
            INSERT INTO processed_payments (payment_id)
            VALUES (%s)
            ON CONFLICT (payment_id) DO NOTHING
            RETURNING payment_id
            """,
            (event.payment_id,),
        ).fetchone()
        if claimed is None:
            return  # another delivery already owns this payment
        grant_credits(conn, event.user_id, event.credits)
\`\`\`

Two details matter more than the insert itself.

**The claim and the grant share one transaction.** If the grant fails halfway and rolls back, the claim rolls back with it, so the next retry can still succeed. If the claim were committed separately, a failed grant would leave the payment marked as handled forever and the customer would never get their credits.

**The second delivery waits instead of guessing.** When two transactions insert the same primary key, PostgreSQL makes the second one wait for the first to commit or roll back. If the first commits, the second gets a conflict and returns. If the first rolls back, the second inserts and does the grant. There is no window where both can win.

## One more source of double credits

While tracing this I found a second path: a \`subscription.active\` event was also granting credits, so a subscription purchase could be paid out by two different event types. We changed it so only the payment event grants credits. Idempotency per event does not help if two different events both think they own the same money.

## Testing it

The fix shipped with tests that deliver the same event more than once and check that credits are granted exactly once. A useful extra case is a grant that fails on the first delivery: a retry must still grant once, which is only true when the claim lives inside the same transaction.

## What I take from it

- Treat every webhook as "this will arrive more than once".
- Let a unique constraint decide, not a read followed by a write.
- Put the claim and the side effect in one transaction, so they succeed or fail together.
- List every event type that can move money, and make sure exactly one of them does.
`,
  },
  {
    slug: "bulk-action-7437-queries-to-13",
    title: "7,437 queries to 13: rewriting a bulk action and proving nothing changed",
    description:
      "A 500-row bulk approve ran 13 to 19 queries per row. The rewrite uses set-based writes and locks rows in id order, and 600 randomized scenarios showed the old and new code end in the same state.",
    date: "2026-11-28",
    tags: ["Django", "PostgreSQL", "Testing"],
    body: `
In a bookkeeping product I work on, users review bank transactions and approve the suggested categories in bulk. Selecting 500 rows and pressing approve took about 10 seconds. Django's query log showed why: **7,437 queries** for one request, between 13 and 19 per row.

Each row went through its own loads, checks and writes, one row at a time. None of those queries was slow on its own. There were just thousands of them.

## Set-based writes

The rewrite works on the whole selection at once:

1. Lock every selected row in one statement, **ordered by id**.
2. Group the rows by the kind of change they need.
3. Run one \`UPDATE\` per kind of change, not one per row.
4. Record rule usage with one bulk upsert.

\`\`\`python
with transaction.atomic():
    rows = list(
        Transaction.objects
        .select_for_update()
        .filter(id__in=selected_ids, owner=user)
        .order_by("id")
    )
    approve = [r.id for r in rows if r.suggested_category_id]
    Transaction.objects.filter(id__in=approve).update(
        status="approved",
        category_id=F("suggested_category_id"),
    )
\`\`\`

The result is **13 queries for any number of rows**.

## Why the lock order matters

The same rows can be touched by two endpoints at once, for example a bulk approve and a bulk assign started from two tabs. If one locks rows 1, 2, 3 and the other locks 3, 2, 1, each can end up holding a row the other needs, and PostgreSQL kills one of them with a deadlock error. Locking in id order everywhere means both requests queue up in the same order, so one simply waits for the other.

## One bad row should not sink the request

A single big transaction has a risk: one database error poisons everything after it. Each action now runs inside its own savepoint, so an error rolls back only that action instead of the whole request.

## Proving the rewrite changed nothing

A performance rewrite of business logic is easy to get subtly wrong. A row in an odd state gets skipped, or a rule counter moves differently. Hand-written tests only cover the cases you thought of.

So I kept the old implementation, frozen in the test folder as \`legacy_actions.py\`, and wrote a differential test:

1. Generate a random starting state: rows in different statuses, with and without suggestions, rules, ownership mixes.
2. Generate a random bulk action on a random selection.
3. Run the old code on one copy of the state and the new code on another.
4. Compare the final database state and the API response.

\`\`\`python
@pytest.mark.parametrize("seed", range(600))
def test_bulk_actions_match_legacy(seed):
    rng = random.Random(seed)
    state = build_random_state(rng)
    action = random_bulk_action(rng, state)

    old = run_on_copy(state, legacy_actions.apply, action)
    new = run_on_copy(state, actions.apply, action)

    assert new.response == old.response
    assert new.snapshot() == old.snapshot()
\`\`\`

600 seeds run in the normal test suite. When a seed fails, the seed number reproduces the exact case.

## What I take from it

- Count queries before you profile anything clever. Thousands of fast queries are still slow.
- Lock rows in one consistent order across every endpoint that touches them.
- When you rewrite logic for speed, keep the old version around as a test oracle and compare outputs on random inputs.
`,
  },
  {
    slug: "llm-extracts-backend-decides",
    title: "Don't let the LLM decide: extract with the model, decide in code",
    description:
      "A parts chatbot let the model pick tools and it invented details. The rewrite gives the model one job, strict JSON extraction, and the backend makes every decision. 1,420 replayed conversations produced 0 invented parts.",
    date: "2026-11-28",
    tags: ["LLM", "AI agents", "Python"],
    body: `
I work on the customer chatbot of an auto-parts marketplace. A customer describes the part they need, the bot collects the vehicle details and creates a part request that vendors can quote on.

The first version used the common agent pattern: give the model a set of tools and let it decide when to call them. In production that meant tools fired too early, too late, or with blank fields. Once the bot told a customer a VIN was not required and sent them a link to a form that could not be submitted. A smoke test even asserted that buggy reply, because it was written against the bot's real output.

The problem was not the model's intelligence. We had given it decisions that should never depend on wording.

## The new split: two model calls, and code in the middle

Every turn now makes exactly two model calls.

**Call 1 extracts.** The model reads the conversation and returns only what the customer actually said, as strict JSON. Temperature is 0 and there are 2 attempts; anything that does not parse against the schema is rejected.

\`\`\`json
{
  "part_mentions": ["front brake pads"],
  "vehicle": {"year": 2014, "make": "Honda", "model": "Civic"},
  "vin": null,
  "wants_part": true
}
\`\`\`

**The backend decides.** Code validates the JSON, matches the part against the real catalogue of 875 parts across 14 vehicle systems, decodes the VIN through the NHTSA API, works out which questions are still open, picks the tool, and builds any link itself.

**Call 2 only writes.** The model gets the decided next step and turns it into one friendly sentence. It cannot change the step.

## Why this removes invented parts

Part ids can only come from the catalogue, and vehicle details only from the decoder. The model never produces an id, so a hallucinated part has no path into a request. We also separated "a part was mentioned" from "the customer wants this part", because people say things like "I already replaced the alternator".

Some guard rails that came from real conversations:

- At most 3 clarifying questions before the bot moves on.
- After 2 failed catalogue matches the customer gets a proper "part not found" path instead of a loop.
- At most 5 tool rounds per turn.
- The VIN lookup has an 8 second timeout, a 7 day cache and a conflict check against what the customer typed.

The part matcher is lexical first. Embeddings can re-rank the shortlist but can move a score by at most 4 points, and if the embedding call takes more than 1.5 seconds we fall back to the lexical result.

## How we measured it

We recorded **1,420 real extraction inputs** and replay them offline against the new pipeline. The result: **0 invented parts**, and **161 of 161** chit-chat messages never became a part request. On top of that there are 26 live smoke scenarios and 600+ automated tests.

Splitting the work also made it cheaper. Extraction took 3.5 to 6.7 seconds on the original model; because the job is now small and well defined, it moved to a faster, cheaper model.

## What I take from it

- Give the model the job it is good at: turning messy language into structured data.
- Anything that must be correct, like ids, prices, links and the next action, belongs in code you can test.
- Keep a replay set of real inputs. It turns "the bot seems better" into a number.
`,
  },
  {
    slug: "llm-categorizer-60-to-85",
    title: "Getting an LLM transaction categorizer from 60% to over 85%",
    description:
      "Rules in code first, batches of 10 with real category definitions, an UNCERTAIN answer that goes to human review, and output validation. Accuracy went up and cost per account fell from $11 to $1.50.",
    date: "2026-11-28",
    tags: ["LLM", "Evaluation", "Fintech"],
    body: `
A bookkeeping product I work on connects a user's bank through Plaid and categorizes every transaction with an LLM, so the books are mostly done before an accountant looks at them.

The first version sent one transaction per model call and asked for a category. On a ledger the client's accountant had labelled, it was right about **60 to 65%** of the time. Worse than the number were the kinds of mistakes:

- It never said "I don't know". It always picked something.
- It booked transfers between the user's own accounts as income. For a tax product that is dangerous: people pay tax on money that is not income.
- One call per transaction meant 2,000 transactions took around 30 minutes.

## Code first, model second

The rewrite is a pipeline where the model only handles what code cannot.

1. **User rules first.** If the user has a saved rule for a merchant, it applies and the model never sees the row.
2. **Direction from the amount.** Money in or money out is a fact, not a guess. The model only gets the categories that fit that direction and the user's business type.
3. **Batches of 10.** Each request carries category definitions, rules for the confusing cases, and worked examples, shared across ten transactions instead of repeated for each one.
4. **UNCERTAIN is a valid answer.** If the model is not sure, the row goes to the user's review queue instead of being booked.
5. **Validate the output.** The answer must be a real category for that user, or it is rejected.

\`\`\`python
def categorize(rows, user):
    pending = [r for r in rows if not apply_saved_rule(r, user)]
    for batch in chunks(pending, 10):
        allowed = categories_for(direction(batch), user.business_type)
        answers = llm_categorize(batch, allowed, examples=EXAMPLES)
        for row, answer in zip(batch, answers):
            if answer == "UNCERTAIN" or answer not in allowed:
                send_to_review(row)
            else:
                row.category = answer
\`\`\`

## Measuring it properly

I tested six models on the same labelled ledger, and compared errors **per category**, not just overall accuracy. Two models with similar accuracy can fail in very different places. On service revenue, for example, one model made 7 mistakes where another made 4.

On the accountant's ledger the new pipeline measured 94 to 95%. I quote it as **over 85%**, because the labelled set was small and I would rather under-promise. Transfers are no longer booked as income.

## Cost

The new pipeline uses **88% fewer tokens**. On the same model, cost per account fell from **$11 to $1.50**.

A later round fixed the plumbing around the model: rows grouped so each batch is one call, the SDK's built-in retries turned off because they stacked on top of ours, one database upsert per batch instead of about 7 round trips per row, a version marker so rows already answered are skipped, and a Redis lock so an item is dispatched once.

## What I would do next

The evaluations are scripts I run by hand. The next step is to put them in CI, so a prompt or model change cannot ship without the per-category error table.

## What I take from it

- Remove every decision code can make before the model sees the data.
- Let the model say "I don't know", and route that to a human.
- Measure errors per category on labelled data, and check what the mistakes cost, not only how many there are.
`,
  },
  {
    slug: "postgres-rls-tenant-isolation",
    title: "Tenant isolation that fails closed: PostgreSQL row-level security with pooled connections",
    description:
      "Isolation used to depend on every query remembering the clinic filter. Now PostgreSQL enforces it on 40+ tables, the clinic is bound per transaction, and a missing binding returns no rows.",
    date: "2026-11-28",
    tags: ["PostgreSQL", "Security", "Multi-tenant"],
    body: `
I work on a clinic management system that runs live at a clinic. Each clinic must only ever see its own patients, prescriptions and bills.

Like most multi-tenant apps, isolation started in application code: every query filtered on \`clinic_id\`. That works until one query forgets the filter. Then one clinic sees another clinic's patients, and no test fails, because nobody wrote a test for the query they forgot about.

I wanted the database to enforce it, so a forgotten filter returns nothing instead of someone else's data.

## Row-level security

PostgreSQL row-level security (RLS) attaches a policy to a table. Every query on that table gets the policy added, whatever the application sends. A simplified version:

\`\`\`sql
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE patients FORCE ROW LEVEL SECURITY;

CREATE POLICY clinic_isolation ON patients
    USING (clinic_id = current_setting('app.clinic_id', true)::uuid)
    WITH CHECK (clinic_id = current_setting('app.clinic_id', true)::uuid);
\`\`\`

\`FORCE\` makes the policy apply to the table owner too, which is the role the app connects as. The \`true\` in \`current_setting\` returns NULL instead of an error when nothing is set, and \`clinic_id = NULL\` matches no rows. That is the fail-closed part: **no clinic bound means no rows**.

The policy now covers 40+ of the 53 tables. The rest are shared reference data.

## The hard part: connection pools

The clinic id lives in a session setting, and connections are pooled. If you set it once per connection, the next request that borrows that connection inherits the previous request's clinic. That is exactly the leak we were trying to prevent.

So the setting is **transaction-local**:

\`\`\`sql
SELECT set_config('app.clinic_id', '…', true);  -- true = SET LOCAL
\`\`\`

It disappears when the transaction ends. But our services commit many times per request, around 30 in some flows, and each new transaction starts without the setting. The fix is a hook that re-applies it at the start of every transaction:

\`\`\`python
@event.listens_for(Session, "after_begin")
def bind_clinic(session, transaction, connection):
    clinic_id = current_clinic.get()  # contextvar set by the request middleware
    if clinic_id is not None:
        connection.execute(
            text("SELECT set_config('app.clinic_id', :cid, true)"),
            {"cid": str(clinic_id)},
        )
\`\`\`

If the middleware never set a clinic, the hook does nothing, and the policy returns nothing.

## Escape hatch, on purpose

Migrations and seed scripts genuinely need to see every clinic. They go through an explicit \`bypass()\`. Because it is explicit, it is easy to find in review and hard to use by accident.

## Isolation is not authorization

RLS answers "which clinic's rows can this request see". It does not answer "can this doctor edit this prescription". On top of it there are 25 permissions plus ownership checks, so a doctor can only edit their own records.

## What I take from it

- Put tenant isolation where it cannot be forgotten: in the database.
- Make the empty state safe. Nothing bound must mean nothing visible.
- With pooled connections, bind tenant context per transaction, never per connection.
`,
  },
  {
    slug: "correlated-subqueries-5-minutes-to-1-second",
    title: "From about 5 minutes to under a second: the cost of correlated subqueries",
    description:
      "A news feed ran 7 correlated subqueries for every row. Reading a precomputed field instead, plus 10 indexes and a Redis cache, took it from about 5 minutes to under 1 second.",
    date: "2026-11-28",
    tags: ["PostgreSQL", "Django", "Performance"],
    body: `
In a football transfer marketplace I work on, the transfer news feed had become unusable. In my testing at the time, a full load took **about 5 minutes**.

The SQL Django generated was not one slow query. It was a fast-looking query that hid a lot of work.

## What a correlated subquery costs

For every row in the feed, the query needed to know each club's domestic league, the competition tier, and whether a couple of related records existed. In the ORM that was written as annotations with \`Subquery\` and \`Exists\`, which produce **correlated subqueries**: small queries that reference the outer row, so the database runs them once per row.

\`\`\`python
# Simplified example of the shape, not the real code
feed = Transfer.objects.annotate(
    from_league=Subquery(
        Membership.objects.filter(club=OuterRef("from_club"), domestic=True)
        .values("competition__name")[:1]
    ),
    # ... 6 more like this per row
)
\`\`\`

There were **7 of them per row**: 4 to find a domestic league, 1 for the tier, and 2 \`Exists\` checks. Multiply that by every row in the feed.

## The fix: stop computing what is already known

The domestic league of a club does not change between two page loads. A teammate had already added a precomputed league field with a backfill. My change was to **use it** and drop the subqueries:

- Read the precomputed league field directly instead of deriving it per row.
- Cache competition tiers in Redis for 30 minutes; there are few of them and they rarely change.
- Cache the feed response itself for 5 to 10 minutes.
- Add **10 indexes** matching the feed's filters and sort order.

The feed went from about 5 minutes to **under 1 second**, roughly **300x**.

## How to spot this early

- Print the SQL for any queryset with \`Subquery\`, \`Exists\` or deep annotations and read it. If the inner query mentions the outer table, it runs per row.
- Run \`EXPLAIN ANALYZE\` and look for \`SubPlan\` nodes with high loop counts.
- Ask whether the value can change between requests. If it cannot, store it once and read it.

## What I take from it

- An ORM line that looks like one join can be a query per row.
- The cheapest computation is the one you stored yesterday.
- Credit matters: the stored field existed before me. Using it well, removing the per-row work and indexing for the real access pattern was the fix.
`,
  },
  {
    slug: "one-wrong-key-third-of-unknowns",
    title: "One wrong cache key behind about a third of our 'unknown' results",
    description:
      "MailValid blocked mail servers by server name alone. Shared spam filters sit in front of thousands of domains, so one block skipped all of them. Keying by server and domain fixed it.",
    date: "2026-11-28",
    tags: ["Distributed systems", "Redis", "Email"],
    body: `
MailValid verifies email addresses by talking to the receiving mail server, the same way a sender would, and stopping before any email is sent. Sometimes a server does not give a clear answer, and the result is "unknown". Customers pay for answers, so every unknown is a small failure.

When I analysed the unknowns, about a third of them (34% in my analysis) traced back to one design choice.

## The bug: blocking by the wrong key

When a mail server rejected us or rate-limited us, we put that server on a cooldown and skipped it for a while. The cooldown was keyed by **mail server only**.

That sounds reasonable until you remember how corporate email works. Large companies often put a shared filtering service, like Mimecast or Proofpoint, in front of their mail. Thousands of unrelated domains point to the same few filter hostnames. One rejection for one domain put the shared filter on cooldown, and every other domain behind it was skipped and marked unknown.

## The fix: key by server and domain

\`\`\`python
def block_key(mx_host: str, domain: str) -> str:
    return f"block:{mx_host}:{domain}"
\`\`\`

A problem with one domain now only affects that domain. Around that change:

- **Cooldowns grow** with repeated failures: 1 hour, then 2, then 3, then 24, and a success clears it.
- **A route is only marked dead after several strikes inside a time window.** A one-off network blip used to cost 15 minutes; now it costs 2.
- **"Slow down" replies** (SMTP codes 421, 450, 451) pause that server for every worker at once, through Redis, starting at 30 seconds and doubling up to 300. That way ten workers do not keep hitting a server that just asked us to back off.
- **If Redis is down**, the pause falls back to process memory. Coordination gets weaker for a while, but verification keeps working.

\`\`\`python
async def pause_server(redis, mx_host, attempt):
    seconds = min(30 * 2 ** attempt, 300)
    try:
        await redis.set(f"pause:{mx_host}", 1, ex=seconds)
    except RedisError:
        local_pauses[mx_host] = time.monotonic() + seconds
\`\`\`

## What I take from it

- A cache or block key is a claim about what shares fate. Check that claim against how the real world is wired.
- Separate "this one thing failed" from "this whole route is dead", and require more evidence for the second.
- Shared back-off state needs a fallback that degrades gracefully, not one that stops the system.
`,
  },
  {
    slug: "thundering-herd-shared-rate-limiter",
    title: "Thundering herd against a rate-limited API: one limiter for every thread",
    description:
      "A threaded backfill kept hitting a data provider's hard limit, because every thread backed off and retried at the same moment. One shared limiter at 4 requests per second fixed it.",
    date: "2026-11-28",
    tags: ["Python", "Concurrency", "APIs"],
    body: `
A sports data product I work on syncs player and match data from an external provider with a hard request limit. For a large historical backfill I wanted a pool of worker threads, and threads that each manage their own pace run straight into HTTP 429 (too many requests).

## Why per-thread back-off fails

When the limit is hit, several threads get a 429 at nearly the same moment. Each waits its back-off time, which is the same for all of them, and then they all retry together. They hit the limit together again, back off together again, and so on. This is a **thundering herd**: the threads are synchronised by the very thing meant to calm them down.

## One limiter shared by all threads

So no thread decides on its own. All threads take a token from **one shared limiter** before every request, set below the provider's limit at **4 requests per second**, with a pool of 6 threads so there is always work ready when a token frees up.

\`\`\`python
import threading, time

class RateLimiter:
    def __init__(self, per_second: float):
        self.interval = 1.0 / per_second
        self.next_slot = time.monotonic()
        self.lock = threading.Lock()

    def wait(self):
        with self.lock:
            now = time.monotonic()
            slot = max(self.next_slot, now)
            self.next_slot = slot + self.interval
        time.sleep(max(0.0, slot - now))

limiter = RateLimiter(per_second=4)

def fetch(url):
    limiter.wait()
    return session.get(url, timeout=30)
\`\`\`

Each thread reserves the next free time slot under the lock, then sleeps outside it. Requests leave evenly spaced no matter how many threads are waiting.

If a 429 still arrives, the backfill reuses the main sync's existing back-off instead of inventing a second one.

## Make it resumable

A long backfill will be interrupted: a deploy, a crash, a laptop lid. The backfill records its progress, so a restart continues where it stopped instead of starting over and spending the request budget again.

## What I take from it

- Back-off per worker does not limit a pool. A shared budget does.
- Space requests evenly and stay under the limit, instead of finding it by hitting it.
- Anything that runs for hours should be able to stop and resume.
`,
  },
];

export const postBySlug = Object.fromEntries(posts.map((p) => [p.slug, p]));

export const readMinutes = (post) => Math.max(1, Math.round(post.body.split(/\s+/).length / 220));
