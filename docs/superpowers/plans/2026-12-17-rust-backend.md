# Job Rotator Rust Backend Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the browser-only demo store with a real Rust REST API, Postgres database, Clerk sign-in, file storage, payments and email, with the site's screens unchanged.

**Architecture:** A Rust crate in `api/` builds two binaries: `api` (Axum HTTP server) and `worker` (the 5-minute rotation tick on a Railway cron). Both use Railway Postgres through `sqlx`. The rotation rules from `src/lib/platform/rotation.ts` are ported to pure Rust functions and every line-changing action runs in one locked transaction. The Next.js site on Vercel signs people in with Clerk and calls the API with the Clerk session token; its TypeScript API types are generated from the Rust types with `ts-rs`.

**Tech Stack:** Rust 1.99, axum 0.8 (features `multipart`, `macros`), tokio, sqlx 0.8 (`postgres`, `runtime-tokio`, `tls-rustls`, `uuid`, `chrono`, `macros`, `migrate`), serde/serde_json, chrono + chrono-tz, uuid v4, thiserror, jsonwebtoken 9, reqwest (rustls, json), ts-rs 10 (`chrono-impl`, `uuid-impl`, `serde-compat`), tower-http (`cors`, `trace`, `limit`), tracing + tracing-subscriber (json), aws-sdk-s3 + aws-config, hmac + sha2 + hex + base64, garde (validation), clap (subcommands). Site: Next 16, `@clerk/nextjs`, SWR.

**Spec:** `docs/superpowers/specs/2026-12-17-rust-backend-design.md`

## Global Constraints

- Every response uses the envelope `{ "ok": true, ... }` or `{ "ok": false, "message": string, "errors"?: { field: string } }`, matching `src/lib/api.ts`.
- Money is integer cents in the database and API; currency `CAD`.
- Times are `timestamptz` (RFC 3339 in JSON); dates are `date` (`YYYY-MM-DD`).
- Business timezone is `America/Toronto` for anything that turns a date into a moment (the TS rule uses `${start}T08:00:00` local).
- `OFFER_HOURS = 48`. Offer window: 2 hours if the work starts within 12 hours, else `min(48, max(4, floor(hours_until_start / 2)))`.
- The membership plan never changes anyone's place in a line. No paid plan is needed to receive offers.
- Employers never receive a member's email, phone, groups, referred_by, plan, credential proof, or any member outside their own openings' lines and placements.
- Uploads: PDF, JPEG or PNG only, 5 MB max, checked by magic bytes not file name.
- Signed file URLs are valid for 5 minutes. Every admin read of a CV or proof writes an `audit_log` row.
- CORS allows only origins in `ALLOWED_ORIGINS`.
- Site copy: no em dashes, no invented facts about the company.
- Commits on this repo carry no Claude attribution or Co-Authored-By lines.
- Stripe stays on test keys until Sandra's company finishes signup; switching is env vars only.

## Review Focus

1. **Server clock vs Toronto:** Railway runs in UTC. An opening starting tomorrow must get the same answer window as in the demo, computed from 08:00 Toronto time, not 08:00 UTC. Test pinned in Task 4.
2. **Accepting an offer that has already run out:** a member who clicks "accept" after `respond_by` but before the worker runs must get a 409 "This offer has ended" and the line must move on, not a placement. Test pinned in Task 11.
3. **Pausing while holding an offer:** a member who pauses (or is paused by an admin) while holding offers should have those offers passed to the next person at once, the same as a buyout acceptance. The demo leaves them hanging. Test pinned in Task 11.
4. **A renamed file:** a `.exe` renamed to `cv.pdf`, or a 6 MB PDF, gets a clear 422/413 JSON message and nothing is stored. Tests pinned in Tasks 9 and 16.
5. **Onboarding twice:** a Clerk user who already has a member profile calling `POST /v1/members` again (double click, retry) or then `POST /v1/employers` gets a 409 and no second profile. Tests pinned in Tasks 8 and 10.

---

## File structure

```
api/
  Cargo.toml  Dockerfile  .sqlx/ (offline query data)  .env.example
  migrations/0001_init.sql  0002_files_payments.sql
  src/
    lib.rs              app(state) -> Router; pub mods
    main.rs             api binary: config, migrate, serve
    bin/worker.rs       worker binary: one tick then exit
    bin/admin.rs        CLI: grant-admin <email>, seed <json>
    config.rs           Config::from_env()
    error.rs            ApiError, IntoResponse, envelope
    state.rs            AppState { db, config, jwks, storage, mailer, stripe, clerk }
    types.rs            shared enums + DTOs (derive TS)
    rotation/mod.rs     re-exports
    rotation/eligibility.rs  match_tier, missing_credentials, is_eligible, eligible_but_for_credentials
    rotation/queue.rs   offer_window_hours, compare, build_queue, advance, respond, place_in_line, queue_counts
    db/members.rs  db/employers.rs  db/openings.rs  db/buyouts.rs  db/files.rs
    engine.rs           transactional actions that change lines (the only writer of queue_entries)
    auth.rs             Clerk JWT verification + extractors
    storage.rs          Storage trait, S3Storage, MemoryStorage (tests)
    mail.rs             Mailer trait, ResendMailer, MemoryMailer (tests), templates
    stripe.rs           checkout + webhook signature verify
    clerk.rs            Clerk Backend API client (set role) + Svix verify
    routes/{public,members,employers,offers,buyouts,admin,forms,payments,webhooks}.rs
  tests/common/mod.rs   test app, signed test tokens, fixtures
  tests/*.rs            one file per route module
scripts/
  export-seed.ts        writes the demo seedState() to JSON for staging
src/lib/api-types/      generated by ts-rs (checked in)
src/lib/apiClient.ts    fetch wrapper with Clerk token
src/lib/platform/remote.ts   SWR hooks + actions with the platform.* names
src/proxy.ts            Clerk middleware (Next 16 name for middleware)
```

Test database: `docker run -d --name jr-pg -e POSTGRES_PASSWORD=pg -p 5433:5432 postgres:17`, and `DATABASE_URL=postgres://postgres:pg@localhost:5433/jobrotator`. Integration tests use `#[sqlx::test(migrations = "./migrations")]`, which creates a fresh database per test.

---

### Task 1: Crate skeleton, config, error envelope, health

**Files:**
- Create: `api/Cargo.toml`, `api/src/{lib.rs,main.rs,config.rs,error.rs,state.rs}`, `api/.env.example`, `api/Dockerfile`, `api/tests/common/mod.rs`, `api/tests/health.rs`
- Modify: `.gitignore` (add `api/target`, `api/.env`)

**Interfaces:**
- Produces:
  - `pub struct Config { database_url: String, allowed_origins: Vec<String>, clerk_issuer: String, clerk_jwks_url: String, clerk_authorized_parties: Vec<String>, clerk_secret_key: String, clerk_webhook_secret: String, s3_bucket: String, s3_endpoint: String, s3_region: String, resend_api_key: Option<String>, email_from: String, contact_inbox: Option<String>, stripe_secret_key: Option<String>, stripe_webhook_secret: Option<String>, site_url: String, port: u16 }` with `Config::from_env() -> anyhow::Result<Config>` (missing required var = error naming it).
  - `pub enum ApiError { BadRequest(String), Validation(String, BTreeMap<String,String>), Unauthorized, Forbidden, NotFound, Conflict(String), PayloadTooLarge(String), Upstream(String), Internal(anyhow::Error) }` implementing `IntoResponse` with statuses 400/422/401/403/404/409/413/502/500 and the envelope. `Internal` logs the error and returns message "Something went wrong. Please try again."
  - `pub type ApiResult<T> = Result<Json<T>, ApiError>`; `pub fn ok<T: Serialize>(body: T) -> Json<Value>` merges `"ok": true` into `body`.
  - `pub fn app(state: AppState) -> Router` in `lib.rs`, with CORS from `allowed_origins`, `TraceLayer`, a 6 MB body limit, and routes nested under `/v1`.
  - `tests/common::spawn() -> TestApp { addr, client, db: PgPool, storage: MemoryStorage, mailer: MemoryMailer }` (later tasks extend it).

- [ ] **Step 1: Write the failing test** `tests/health.rs`

```rust
#[sqlx::test(migrations = "./migrations")]
async fn health_reports_ok(db: PgPool) {
    let app = common::spawn(db).await;
    let res = app.get("/v1/health").await;
    assert_eq!(res.status(), 200);
    assert_eq!(res.json::<Value>().await.unwrap(), json!({ "ok": true, "db": "up" }));
}

#[sqlx::test(migrations = "./migrations")]
async fn unknown_route_is_enveloped_404(db: PgPool) {
    let res = common::spawn(db).await.get("/v1/nope").await;
    assert_eq!(res.status(), 404);
    assert_eq!(res.json::<Value>().await.unwrap()["ok"], false);
}
```

- [ ] **Step 2: Run** `cd api && cargo test --test health` — Expected: FAIL (crate does not compile yet).
- [ ] **Step 3: Implement** config, error, state, `app()`, `GET /v1/health` (runs `SELECT 1`), a fallback returning `ApiError::NotFound`, an empty `migrations/0001_init.sql` placeholder, `main.rs` (load config, `sqlx::migrate!().run()`, bind `0.0.0.0:$PORT`). Dockerfile: `rust:1.99-slim` builder with `SQLX_OFFLINE=true`, building `--bins`, copying `api`, `worker` and `admin` into `debian:bookworm-slim` with `ca-certificates`.
- [ ] **Step 4: Run** `cargo test --test health` — Expected: PASS. Run `cargo clippy -- -D warnings` — Expected: no warnings.
- [ ] **Step 5: Commit** `git add api .gitignore && git commit -m "api: crate skeleton, config, error envelope, health"`

---

### Task 2: Shared types and TypeScript generation

**Files:**
- Create: `api/src/types.rs`, `src/lib/api-types/` (generated), `scripts/check-api-types.sh`
- Modify: `package.json` (scripts `api:types`, `api:types:check`)

**Interfaces:**
- Produces (all `#[derive(Serialize, Deserialize, TS, Clone, Debug, PartialEq, sqlx::Type)]`, `#[serde(rename_all = "kebab-case")]` where the TS uses kebab values, `#[ts(export, export_to = "../../src/lib/api-types/")]`):
  - Enums with exactly the TS values: `Role`, `Category` (from `CATEGORIES` in `src/data/jobs.ts`), `Location` (`LOCATIONS`), `PayPeriod`, `WorkKind`, `Group` (`"fair-chance"` kebab), `CredentialKind`, `Hours { Full, Part, Either }`, `OpeningHours { Full, Part }`, `Workplace` (`"On-site" | "Hybrid" | "Remote"` via per-variant rename), `CoverReason`, `MemberStatus`, `OpeningStatus`, `QueueState`, `BuyoutStatus`, `MembershipId`, `Origin`.
  - Structs mirroring `src/lib/platform/types.ts` field-for-field in camelCase JSON: `Skill`, `Credential` (with `proof: Option<ProofMeta>`), `Placement`, `Member`, `Employer`, `Pay`, `QueueEntry`, `Opening`, `Buyout`. Ids are `Uuid`; timestamps `DateTime<Utc>`; dates `NaiveDate`.
  - Employer-facing DTOs (Task 10 fills them): `LineEntry { firstName, skills, tier, sameCity, state, offeredAt, respondBy }`, `PlacedPerson { memberId, firstName, title, start, end }`.

- [ ] **Step 1: Write the failing test** in `types.rs`:

```rust
#[test]
fn enums_serialise_like_the_site() {
    assert_eq!(serde_json::to_value(Group::FairChance).unwrap(), "fair-chance");
    assert_eq!(serde_json::to_value(Workplace::OnSite).unwrap(), "On-site");
    assert_eq!(serde_json::to_value(Category::CustomerService).unwrap(), "Customer Service");
    assert_eq!(serde_json::to_value(PayPeriod::Placement).unwrap(), "placement");
}
```

- [ ] **Step 2: Run** `cargo test enums_serialise_like_the_site` — Expected: FAIL.
- [ ] **Step 3: Implement** the types. `npm run api:types` runs `cd api && cargo test export_bindings` (ts-rs export tests) then `prettier --write src/lib/api-types`. `api:types:check` runs it and fails if `git diff --exit-code src/lib/api-types` is non-empty.
- [ ] **Step 4: Run** `cargo test` and `npm run api:types`, then `npx tsc --noEmit` — Expected: PASS, generated files compile.
- [ ] **Step 5: Commit** `git add api src/lib/api-types scripts package.json && git commit -m "api: shared types generated for the site"`

---

### Task 3: Rotation eligibility

**Files:**
- Create: `api/src/rotation/{mod.rs,eligibility.rs}`

**Interfaces:**
- Consumes: `Member`, `Opening`, `Credential` from Task 2.
- Produces:
  - `pub fn match_tier(m: &Member, o: &Opening) -> Option<u8>` (0, 1, 2)
  - `pub fn missing_credentials(m: &Member, o: &Opening) -> Vec<String>`
  - `pub fn is_eligible(m: &Member, o: &Opening) -> bool`
  - `pub fn eligible_but_for_credentials(m: &Member, o: &Opening) -> bool`

Port `rotation.ts` lines 33–85 exactly, including the loose name match (lowercase, strip non-alphanumerics, equal or either contains the other, `have.len() > 2`, credential current when `expires` is none or `>= opening.start`).

- [ ] **Step 1: Write the failing tests** in `eligibility.rs` with a `fixtures` module (`member()` and `opening()` builders returning an eligible pair: available, primary skill Culinary, kinds [cover], hours either, Toronto, pay 20/hour, start in 7 days):

```rust
#[test] fn tiers_follow_skill_order() { /* skills [Culinary, Tech, Finance]; opening Tech → Some(1); Healthcare → None */ }
#[test] fn loose_certificate_names_match() { /* holds "Food handler cert."; requires "Food Handler Certificate" → missing == [] */ }
#[test] fn expired_certificate_does_not_count() { /* expires day before start → missing == ["Food Handler Certificate"] */ }
#[test] fn two_letter_names_never_match() { /* holds "FH" → still missing */ }
#[test] fn paused_member_is_not_eligible() {}
#[test] fn hours_must_fit_unless_either() { /* member Part, opening Full → false; member Either → true */ }
#[test] fn not_available_yet() { /* available_from after start → false */ }
#[test] fn unpaid_roles_only_for_volunteers() { /* pay None + plan Standard → false; groups [Volunteer] → true */ }
#[test] fn volunteer_plan_never_gets_paid_roles() { /* plan Volunteer + pay Some → false */ }
#[test] fn reachability() { /* Ottawa member, Toronto on-site → false; any_location → true; Remote → true */ }
#[test] fn eligible_but_for_credentials_only_when_certs_missing() {}
```

Each test body asserts the stated outcome with `assert_eq!`/`assert!`.

- [ ] **Step 2: Run** `cargo test rotation::eligibility` — Expected: FAIL.
- [ ] **Step 3: Implement** the four functions.
- [ ] **Step 4: Run** `cargo test rotation::eligibility` — Expected: 11 passed.
- [ ] **Step 5: Commit** `git add api/src/rotation && git commit -m "api: rotation eligibility rules"`

---

### Task 4: Rotation queue

**Files:**
- Create: `api/src/rotation/queue.rs`

**Interfaces:**
- Consumes: Task 3 functions.
- Produces:
  - `pub const OFFER_HOURS: i64 = 48;`
  - `pub fn offer_window_hours(o: &Opening, now: DateTime<Utc>) -> i64` (start at 08:00 `America/Toronto`)
  - `pub fn compare(o: &Opening) -> impl Fn(&Member, &Member) -> Ordering` (tier, same city first, `last_placed.unwrap_or(joined)` oldest first, `joined` oldest first)
  - `pub fn build_queue(o: &Opening, members: &[Member]) -> Vec<QueueEntry>`
  - `pub fn advance(o: Opening, now: DateTime<Utc>) -> Opening`
  - `pub fn respond(o: Opening, member_id: Uuid, accept: bool, now: DateTime<Utc>) -> Opening`
  - `pub fn withdraw_offers(o: Opening, member_id: Uuid, now: DateTime<Utc>) -> Opening` (= `respond(.., false, ..)`; named for the pause/buyout/hire cases)
  - `pub fn place_in_line(o: &Opening, member_id: Uuid) -> Option<usize>`
  - `pub struct QueueCounts { waiting, offered, accepted, passed }` + `pub fn queue_counts(o: &Opening) -> QueueCounts`

- [ ] **Step 1: Write the failing tests:**

```rust
#[test] fn window_is_two_hours_for_same_day_cover() // start today, now 07:00 Toronto → 2
#[test] fn window_caps_at_48() // start in 10 days → 48
#[test] fn window_is_half_the_time_left() // start tomorrow 08:00 Toronto, now today 08:00 Toronto → 12
#[test] fn window_uses_toronto_not_utc() // now = 2026-12-17T13:00Z (08:00 Toronto), start 2026-12-18 → 12, not 9.5→9
#[test] fn order_is_tier_then_city_then_wait_then_joined()
#[test] fn plan_never_changes_order() // identical members on Student and Standard plans → ordered by joined only
#[test] fn settled_entries_keep_their_place_and_new_matches_join_behind()
#[test] fn deleted_members_drop_from_settled()
#[test] fn advance_offers_up_to_spots() // spots 2, 5 waiting → 2 offered
#[test] fn advance_expires_late_offers_and_offers_next() // respond_by < now → expired with responded_at = respond_by; next offered
#[test] fn filled_when_accepted_reaches_spots() // status Filled
#[test] fn advance_ignores_non_open()
#[test] fn decline_moves_to_next()
#[test] fn place_in_line_counts_waiting_and_offered_only()
```

- [ ] **Step 2: Run** `cargo test rotation::queue` — Expected: FAIL.
- [ ] **Step 3: Implement** per `rotation.ts` lines 18–183.
- [ ] **Step 4: Run** `cargo test rotation` — Expected: all pass.
- [ ] **Step 5: Commit** `git add api/src/rotation && git commit -m "api: rotation queue, offers and answer window"`

---

### Task 5: Database schema

**Files:**
- Create: `api/migrations/0001_init.sql` (replace placeholder), `api/tests/schema.rs`

Tables exactly as in the spec's Data model, plus:
- `queue_entries.reminded_at timestamptz` (Task 18) and `position int not null` (order inside the line).
- `openings.featured_until timestamptz` (set by an advert payment, Task 17; featured listings sort first in Task 15).
- `audit_log (id uuid pk, actor_clerk_id text, action text, target text, at timestamptz default now())`.
- `stripe_events (id text pk, received_at timestamptz default now())` for webhook idempotency.
- Postgres enums named after the Rust enums (`member_status`, `queue_state`, ...) with identical values.
- Constraints: `unique (lower(email))` on members and on employers; `accounts.clerk_user_id` PK; check that exactly one of member_id/employer_id is set unless role = admin; `member_skills unique (member_id, rank)` and `rank between 0 and 2`; `buyouts.amount_cents > 0`; `openings.spots >= 1`; FKs `on delete cascade` from skills/credentials/placements/queue_entries to their parent.
- Indexes: `queue_entries (member_id, state)`, `queue_entries (state, respond_by)`, `openings (status)`, `buyouts (member_id)`, `buyouts (employer_id)`.

- [ ] **Step 1: Write the failing test** `tests/schema.rs`:

```rust
#[sqlx::test(migrations = "./migrations")]
async fn emails_are_unique_ignoring_case(db: PgPool) {
    insert_member(&db, "Ana@x.com").await.unwrap();
    assert!(insert_member(&db, "ana@X.com").await.is_err());
}
#[sqlx::test(migrations = "./migrations")]
async fn deleting_a_member_removes_their_lines(db: PgPool) { /* insert member+opening+queue entry, delete member, count entries == 0 */ }
```

- [ ] **Step 2: Run** `cargo test --test schema` — Expected: FAIL.
- [ ] **Step 3: Write** the migration.
- [ ] **Step 4: Run** `cargo test --test schema` — Expected: PASS. Then `cargo sqlx prepare -- --all-targets` and commit `.sqlx/`.
- [ ] **Step 5: Commit** `git add api && git commit -m "api: database schema"`

---

### Task 6: Data access and the engine

**Files:**
- Create: `api/src/db/{members.rs,employers.rs,openings.rs,buyouts.rs}`, `api/src/engine.rs`, `api/tests/engine.rs`

**Interfaces:**
- Produces (`Tx = sqlx::Transaction<'static, Postgres>`):
  - `db::members::load(tx, id) -> Result<Option<Member>>` (with skills, credentials, placements), `load_all_available(tx) -> Result<Vec<Member>>`, `insert(tx, NewMember) -> Result<Member>`, `update(tx, id, MemberPatch) -> Result<Member>`, `lock(tx, id)` (`SELECT ... FOR UPDATE`).
  - `db::openings::load_for_update(tx, id) -> Result<Option<Opening>>`, `load_open_for_update(tx) -> Result<Vec<Opening>>` (ordered by id to avoid deadlocks), `save_queue(tx, &Opening) -> Result<()>` (replace entries, keep `position`), `set_status(tx, id, OpeningStatus)`.
  - `engine::rerun(tx, now) -> Result<Vec<OfferEvent>>` — for every open opening: `advance(build_queue(..))`, save, return new offers (for emails).
  - `engine::post_opening(tx, NewOpening, origin, now) -> Result<(Opening, Vec<OfferEvent>)>`
  - `engine::respond_to_offer(tx, opening_id, member_id, accept, now) -> Result<Vec<OfferEvent>, EngineError>`
  - `engine::set_member_status(tx, member_id, MemberStatus, now) -> Result<Vec<OfferEvent>>` — pausing or hiring withdraws their offers first.
  - `engine::set_opening_status(tx, opening_id, OpeningStatus, now) -> Result<Vec<OfferEvent>>`
  - `engine::respond_to_buyout(tx, buyout_id, member_id, accept, now) -> Result<Vec<OfferEvent>, EngineError>`
  - `engine::tick(tx, now) -> Result<TickReport { expired: usize, freed: usize, offers: Vec<OfferEvent> }>` — free placed members whose last placement `end < today (Toronto)`, then rerun.
  - `pub struct OfferEvent { member_id: Uuid, opening_id: Uuid, respond_by: DateTime<Utc> }`
  - `pub enum EngineError { NotFound, OfferEnded, NotOffered, AlreadyAnswered }` → mapped to 404/409 in routes.

Every engine function takes the opening/member locks it needs before reading. `rerun` is a full re-run in this task; narrowing is optional later and must keep `engine_matches_full_rerun` passing.

- [ ] **Step 1: Write the failing tests** `tests/engine.rs`:

```rust
#[sqlx::test] async fn posting_offers_first_in_line(db: PgPool) // 3 eligible, spots 1 → one OfferEvent for the best-ranked
#[sqlx::test] async fn accept_places_member_and_withdraws_other_offers(db: PgPool) // member offered on A and B; accept A → status Placed, placement row, B offered to next
#[sqlx::test] async fn two_accepts_on_last_spot_one_wins(db: PgPool)
    // spots 1, offers forced to two members (spots 2 then set to 1 via SQL); run both respond_to_offer concurrently in separate transactions with tokio::join!
    // assert exactly one Ok, one Err(NotOffered | AlreadyAnswered), accepted count == 1
#[sqlx::test] async fn tick_frees_members_whose_placement_ended(db: PgPool)
#[sqlx::test] async fn pausing_opening_returns_offers_to_waiting(db: PgPool)
#[sqlx::test] async fn engine_matches_full_rerun(db: PgPool) // after a sequence of actions, rerun() produces no changes
```

- [ ] **Step 2: Run** `cargo test --test engine` — Expected: FAIL.
- [ ] **Step 3: Implement** data access and engine.
- [ ] **Step 4: Run** `cargo test --test engine` — Expected: PASS. Run it 20 times (`for i in $(seq 20); do cargo test --test engine two_accepts -q || break; done`) — Expected: never fails.
- [ ] **Step 5: Commit** `git add api && git commit -m "api: data access and the locked rotation engine"`

---

### Task 7: Clerk authentication

**Files:**
- Create: `api/src/auth.rs`, `api/tests/auth.rs`; extend `tests/common` with a test RSA key, a JWKS served by the test app's mock server, and `token_for(clerk_id) -> String`.

**Interfaces:**
- Produces:
  - `pub struct Jwks` with `get(kid) -> Result<DecodingKey>`; caches keys for 1 hour; refetches once on an unknown `kid`.
  - Extractors: `AuthUser { clerk_id: String, email: Option<String> }` (any valid token), `MemberUser { clerk_id, member_id: Uuid }`, `EmployerUser { clerk_id, employer_id: Uuid }`, `AdminUser { clerk_id }`. Role extractors read the `accounts` row; a token for a user with no account gets 403 for role extractors.
  - Validation: RS256 only, `iss == clerk_issuer`, `exp`/`nbf` with 5 s leeway, `azp` in `clerk_authorized_parties` when present.

- [ ] **Step 1: Write the failing tests:**

```rust
#[sqlx::test] async fn missing_token_is_401(db: PgPool)                 // GET /v1/me/member
#[sqlx::test] async fn expired_token_is_401(db: PgPool)
#[sqlx::test] async fn wrong_issuer_is_401(db: PgPool)
#[sqlx::test] async fn hs256_token_is_401(db: PgPool)                   // alg confusion
#[sqlx::test] async fn foreign_azp_is_401(db: PgPool)
#[sqlx::test] async fn member_token_on_admin_route_is_403(db: PgPool)   // GET /v1/admin/members
```

- [ ] **Step 2: Run** `cargo test --test auth` — Expected: FAIL.
- [ ] **Step 3: Implement** `auth.rs` and stub routes `GET /v1/me/member` (MemberUser) and `GET /v1/admin/members` (AdminUser) returning `ok(json!({}))`, so these tests can run before Tasks 8 and 13.
- [ ] **Step 4: Run** `cargo test --test auth` — Expected: PASS.
- [ ] **Step 5: Commit** `git add api && git commit -m "api: Clerk token verification and role extractors"`

---

### Task 8: Member onboarding and profile

**Files:**
- Create: `api/src/routes/members.rs`, `api/src/clerk.rs` (Backend API: `set_role(clerk_id, Role)`), `api/tests/members.rs`

**Interfaces:**
- Consumes: `AuthUser`, `MemberUser`, `engine::set_member_status`, `engine::rerun`, `clerk::Clerk` (trait with `ClerkHttp` and `ClerkFake` for tests).
- Produces routes:
  - `POST /v1/members` body `NewMemberInput` (Member minus id/status/joined/lastPlaced/placements/email; email comes from the token) → creates account + member, sets Clerk role, reruns. 201 `{ ok, member }`.
  - `GET /v1/me/member` → `{ ok, member, lines: [{ openingId, title, employer, place, state }] }`
  - `PATCH /v1/me/member` body `MemberPatchInput` (no status, plan change allowed) → reruns.
  - `POST /v1/me/member/status` `{ status: "available" | "paused" }` → `engine::set_member_status`.
- Validation (garde): name 2–80, phone `^\+?[\d\s().-]{7,20}$`, 1–3 skills with distinct fields, headline ≤ 120, about ≤ 2000, available_from a date, groups subset.

- [ ] **Step 1: Write the failing tests:**

```rust
#[sqlx::test] async fn joining_creates_profile_and_sets_role(db: PgPool) // ClerkFake records set_role(id, Member)
#[sqlx::test] async fn joining_twice_is_409(db: PgPool)                  // Review Focus 5
#[sqlx::test] async fn employer_cannot_also_join_as_member(db: PgPool)   // 409
#[sqlx::test] async fn bad_phone_is_422_with_field_error(db: PgPool)     // errors.phone present
#[sqlx::test] async fn joining_enters_matching_lines(db: PgPool)         // open opening exists → lines.len() == 1
#[sqlx::test] async fn changing_plan_never_changes_place(db: PgPool)     // place before == place after PATCH plan
```

- [ ] **Step 2: Run** `cargo test --test members` — Expected: FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** `cargo test --test members` — Expected: PASS.
- [ ] **Step 5: Commit** `git add api && git commit -m "api: member onboarding and profile"`

---

### Task 9: Credentials and proof uploads

**Files:**
- Create: `api/src/storage.rs`, `api/src/db/files.rs`, `api/tests/credentials.rs`; add `0002_files_payments.sql` only if columns are missing from 0001.

**Interfaces:**
- Produces:
  - `#[async_trait] pub trait Storage { async fn put(&self, key: &str, bytes: Bytes, content_type: &str) -> Result<()>; async fn signed_get(&self, key: &str, ttl: Duration) -> Result<String>; async fn delete(&self, key: &str) -> Result<()>; }` with `S3Storage` (path-style, endpoint from config) and `MemoryStorage`.
  - `pub fn sniff(bytes: &[u8]) -> Option<&'static str>` → `application/pdf` (`%PDF-`), `image/jpeg` (`FF D8 FF`), `image/png` (`89 50 4E 47`).
  - Routes: `POST /v1/me/credentials` (JSON, no proof) → credential; `DELETE /v1/me/credentials/:id`; `POST /v1/me/credentials/:id/proof` (multipart field `file`) → stores at `proof/{member_id}/{credential_id}/{uuid}`, resets `verified` to false, reruns.

- [ ] **Step 1: Write the failing tests:**

```rust
#[sqlx::test] async fn upload_pdf_proof(db: PgPool)              // 200, MemoryStorage holds 1 object, credential.proof.type == "application/pdf"
#[sqlx::test] async fn renamed_exe_is_rejected(db: PgPool)       // "MZ\x90.." named cv.pdf → 422 "Proof must be a PDF, JPEG or PNG." and storage empty
#[sqlx::test] async fn six_megabytes_is_413(db: PgPool)          // message "Files must be 5 MB or smaller."
#[sqlx::test] async fn cannot_touch_another_members_credential(db: PgPool) // 404
#[sqlx::test] async fn new_proof_clears_verified(db: PgPool)
```

- [ ] **Step 2: Run** `cargo test --test credentials` — Expected: FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** — Expected: PASS.
- [ ] **Step 5: Commit** `git add api && git commit -m "api: credentials and private proof uploads"`

---

### Task 10: Employers, openings and the employer's view of the line

**Files:**
- Create: `api/src/routes/employers.rs`, `api/tests/employers.rs`

**Interfaces:**
- Consumes: `engine::post_opening`, `engine::set_opening_status`, `LineEntry`, `PlacedPerson`.
- Produces routes:
  - `POST /v1/employers` `{ name, contact, location }` (email from token) → 201; sets Clerk role Employer.
  - `GET /v1/me/employer`, `PATCH /v1/me/employer`
  - `GET /v1/me/openings` → `[{ opening (no queue), counts: QueueCounts }]`
  - `POST /v1/me/openings` `NewOpeningInput` (Opening minus id/status/posted/queue/origin/employerId) → origin Posted.
  - `PATCH /v1/me/openings/:id/status` `{ status }`
  - `GET /v1/me/openings/:id/line` → `[LineEntry]` (first name = text before the first space)
  - `GET /v1/me/placed` → `[PlacedPerson]` for placements at this employer.
- Validation: title 2–120, spots 1–50, end ≥ start when present, cover_reason present iff kind Cover, pay amount > 0 when present, required_credentials ≤ 10.

- [ ] **Step 1: Write the failing tests:**

```rust
#[sqlx::test] async fn posting_goes_live_and_offers(db: PgPool)
#[sqlx::test] async fn line_view_never_leaks_private_fields(db: PgPool)
    // member has email, phone "416 555 0100", groups ["fair-chance"], referredBy "Ms Lee", a proof
    // let body = res.text(); for s in ["@", "416 555 0100", "fair-chance", "Ms Lee", "proof", "plan"] { assert!(!body.contains(s)) }
#[sqlx::test] async fn other_employers_line_is_404(db: PgPool)
#[sqlx::test] async fn member_cannot_register_as_employer(db: PgPool)     // 409
#[sqlx::test] async fn cover_without_reason_is_422(db: PgPool)
```

- [ ] **Step 2–4:** run (FAIL), implement, run (PASS) with `cargo test --test employers`.
- [ ] **Step 5: Commit** `git add api && git commit -m "api: employers, openings and a private line view"`

---

### Task 11: Offers

**Files:**
- Create: `api/src/routes/offers.rs`, `api/tests/offers.rs`

**Interfaces:**
- Produces routes:
  - `GET /v1/me/offers` → `[{ openingId, title, employer, location, start, end, pay, respondBy }]` (state Offered only)
  - `POST /v1/me/offers/:openingId` `{ accept: bool }` → `{ ok, message }`; `EngineError::OfferEnded` → 409 "This offer has ended.", `NotOffered`/`AlreadyAnswered` → 409 "You have already answered this offer."

`respond_to_offer` must treat `respond_by < now` as ended even if the worker has not run: mark expired, advance, return `OfferEnded`.

- [ ] **Step 1: Write the failing tests:**

```rust
#[sqlx::test] async fn accept_places_member(db: PgPool)
#[sqlx::test] async fn accepting_after_deadline_is_409_and_line_moves(db: PgPool) // Review Focus 2: next member now Offered
#[sqlx::test] async fn pausing_passes_offers_on(db: PgPool)                       // Review Focus 3: POST status paused → next member Offered
#[sqlx::test] async fn answering_twice_is_409(db: PgPool)
#[sqlx::test] async fn cannot_answer_someone_elses_offer(db: PgPool)              // 409 NotOffered, their entry unchanged
```

- [ ] **Step 2–4:** `cargo test --test offers` FAIL → implement → PASS.
- [ ] **Step 5: Commit** `git add api && git commit -m "api: members answer offers"`

---

### Task 12: Buyouts

**Files:**
- Create: `api/src/routes/buyouts.rs`, `api/tests/buyouts.rs`

**Interfaces:**
- Produces routes:
  - Employer `POST /v1/me/buyouts` `{ memberId, openingId?, role, amount (cents), message }` → only for a member placed with this employer (else 404); amount 1–10,000,000 cents.
  - Employer `GET /v1/me/buyouts`; Member `GET /v1/me/buyouts` (employer name, role, amount, message, status).
  - Member `POST /v1/me/buyouts/:id` `{ accept }` → `engine::respond_to_buyout` (accept: status Hired, last placement at that employer gets `hired = true` or a new open-ended placement, every outstanding offer passes on).
  - Admin `POST /v1/admin/buyouts/:id/paid` → only from Accepted (else 409), sets `paid_at`.

- [ ] **Step 1: Write the failing tests:**

```rust
#[sqlx::test] async fn employer_can_only_buy_out_people_placed_with_them(db: PgPool)
#[sqlx::test] async fn accepting_hires_and_frees_their_offers(db: PgPool)
#[sqlx::test] async fn declined_buyout_cannot_be_paid(db: PgPool)   // 409
#[sqlx::test] async fn second_answer_is_409(db: PgPool)
```

- [ ] **Step 2–4:** `cargo test --test buyouts` FAIL → implement → PASS.
- [ ] **Step 5: Commit** `git add api && git commit -m "api: contract buyouts"`

---

### Task 13: Admin

**Files:**
- Create: `api/src/routes/admin.rs`, `api/tests/admin.rs`

**Interfaces:**
- Produces routes (all `AdminUser`):
  - `GET /v1/admin/overview` → counts (members by status, open openings, offers out, buyouts by status) + `activity: [{ at, text }]` (last 30 events from placements, buyouts, new members, new openings).
  - `GET /v1/admin/members?status=&q=` (q matches name/email/skill title, case-insensitive), `GET /v1/admin/members/:id` (full Member), `PATCH /v1/admin/members/:id` (status via engine; other fields as MemberPatch)
  - `POST /v1/admin/credentials/:id/verify` `{ verified }`
  - `GET /v1/admin/credentials/:id/proof` → `{ ok, url }` signed 5 min; writes audit_log `("proof.read", credential_id)`
  - `GET /v1/admin/employers`, `GET /v1/admin/openings`, `POST /v1/admin/openings` (NewOpeningInput + employerId), `PATCH /v1/admin/openings/:id/status`
  - `GET /v1/admin/buyouts`
- `api/src/bin/admin.rs`: `grant-admin <email>` looks up the Clerk user by email (Clerk Backend API), inserts an admin `accounts` row, sets Clerk role Admin.

- [ ] **Step 1: Write the failing tests:**

```rust
#[sqlx::test] async fn proof_url_is_logged(db: PgPool)        // audit_log has 1 row with actor = admin clerk id
#[sqlx::test] async fn admin_pause_passes_offers_on(db: PgPool)
#[sqlx::test] async fn search_finds_by_skill_title(db: PgPool)
#[sqlx::test] async fn employer_token_is_403(db: PgPool)
```

- [ ] **Step 2–4:** `cargo test --test admin` FAIL → implement → PASS.
- [ ] **Step 5: Commit** `git add api && git commit -m "api: admin views, verification and audit log"`

---

### Task 14: Worker

**Files:**
- Create: `api/src/bin/worker.rs`, `api/tests/worker.rs`

**Interfaces:**
- Consumes: `engine::tick`, `mail::send_offer_emails` (Task 18; until then a no-op hook `fn on_offers(&[OfferEvent])`).
- Produces: `pub async fn run_tick(db: &PgPool, mailer: &dyn Mailer, now: DateTime<Utc>) -> Result<TickReport>` in `lib.rs`; the binary calls it once and exits 0, logging the report as JSON. Uses `pg_try_advisory_lock(4242)` so two overlapping runs never both work; the second logs "skipped: running" and exits 0.

- [ ] **Step 1: Write the failing tests:**

```rust
#[sqlx::test] async fn tick_expires_and_reoffers(db: PgPool)   // report.expired == 1, next member Offered
#[sqlx::test] async fn overlapping_ticks_do_not_double_work(db: PgPool) // hold the advisory lock in another connection → report is skipped
```

- [ ] **Step 2–4:** `cargo test --test worker` FAIL → implement → PASS.
- [ ] **Step 5: Commit** `git add api && git commit -m "api: rotation worker"`

---

### Task 15: Public job board

**Files:**
- Create: `api/src/routes/public.rs`, `api/tests/public.rs`

**Interfaces:**
- Produces: `GET /v1/jobs` → `[JobListing]` and `GET /v1/jobs/:id`, where `JobListing` mirrors `Job` in `src/data/jobs.ts` (built like `openingToJob` in `src/lib/platform/postedJobs.ts`: type from kind/hours, salary from pay, requirements = required credentials with " (required)" then requirements). Only `origin = posted` and `status = open`, featured (`featured_until > now`) first, then newest. `Cache-Control: public, max-age=60`.

- [ ] **Step 1: Write the failing tests:**

```rust
#[sqlx::test] async fn lists_only_open_posted(db: PgPool)
#[sqlx::test] async fn listing_has_no_queue(db: PgPool)   // body has no "queue" key, no member ids
```

- [ ] **Step 2–4:** `cargo test --test public` FAIL → implement → PASS. Add `JobListing` to ts-rs exports and run `npm run api:types`.
- [ ] **Step 5: Commit** `git add api src/lib/api-types && git commit -m "api: public job listings"`

---

### Task 16: Forms, applications and team email

**Files:**
- Create: `api/src/mail.rs`, `api/src/routes/forms.rs`, `api/tests/forms.rs`

**Interfaces:**
- Produces:
  - `#[async_trait] pub trait Mailer { async fn send(&self, msg: Mail) -> Result<()>; }`, `pub struct Mail { to: Vec<String>, subject: String, html: String, text: String, reply_to: Option<String>, attachments: Vec<Attachment> }`; `ResendMailer` (no key configured = log and succeed, like `src/lib/email.ts`), `MemoryMailer`.
  - `pub fn team_notification(subject: &str, fields: &[(&str, String)]) -> Mail` rendering the same table as `src/lib/email.ts`.
  - Routes, each validating with the same rules as `src/lib/schemas.ts` (contact, subscribe, talent request, sponsor, startup) and the honeypot `jr_hp` (filled → 200 with the success message, nothing saved):
    `POST /v1/forms/contact|subscribe|talent|sponsor|startup` → save `submissions` row first, then email the team, then set `email_sent`.
    `POST /v1/applications` multipart: fields from `applySchema`, plus `cvSource = upload|builder`; upload → sniffed PDF or DOCX (DOCX = zip magic `PK\x03\x04` and `.docx` name), ≤ 5 MB, stored at `cv/{uuid}`, attached to the team email; builder → `builtCv` JSON saved in `applications.built_cv`.
  - Admin: `GET /v1/admin/submissions?kind=`, `GET /v1/admin/applications`, `GET /v1/admin/applications/:id/cv` → signed 5-min URL, writes audit_log `("cv.read", application_id)`.
  - Success messages copied verbatim from the current Next.js routes in `src/app/api/*/route.ts`.

- [ ] **Step 1: Write the failing tests:**

```rust
#[sqlx::test] async fn startup_form_saves_then_emails(db: PgPool) // 1 submission row, email_sent true, MemoryMailer subject starts "Startup help: "
#[sqlx::test] async fn submission_kept_when_email_fails(db: PgPool) // FailingMailer → 200, row with email_sent false
#[sqlx::test] async fn honeypot_saves_nothing(db: PgPool)
#[sqlx::test] async fn application_with_renamed_exe_is_422(db: PgPool) // Review Focus 4
#[sqlx::test] async fn application_cv_is_private(db: PgPool) // no public route returns cv key
#[sqlx::test] async fn cv_read_is_logged(db: PgPool) // admin GET .../cv → audit_log row
```

- [ ] **Step 2–4:** `cargo test --test forms` FAIL → implement → PASS.
- [ ] **Step 5: Commit** `git add api && git commit -m "api: forms and applications saved and emailed"`

---

### Task 17: Payments (Stripe)

**Files:**
- Create: `api/src/stripe.rs`, `api/src/routes/payments.rs`, `api/tests/payments.rs`

**Interfaces:**
- Produces:
  - `pub fn verify_signature(payload: &[u8], header: &str, secret: &str, now: i64) -> Result<(), ()>` — Stripe scheme `t=...,v1=...`, HMAC-SHA256 of `"{t}.{payload}"`, constant-time compare, 300 s tolerance.
  - `POST /v1/checkout/advert` `{ planId: "standard" | "featured" }` (prices 9900 / 24900 cents from `src/lib/plans.ts`, `tax_code txcd_10000000`) → `{ ok, url }`; optional EmployerUser links the payment.
  - `POST /v1/me/subscription/checkout` (MemberUser) → mode `subscription`, CAD monthly at the member plan's price from `src/lib/platform/membership.ts` (student 500, standard 1000, senior 500); volunteer → 422 "The volunteer plan is free."
  - `POST /v1/webhooks/stripe` → verify; skip if `stripe_events` has the id; handle `checkout.session.completed` (payments row; when metadata has `openingId`, set that opening's `featured_until = now + 30 days` for `featured`), `customer.subscription.created|updated|deleted` (subscriptions row). Never touches lines.
  - `GET /v1/admin/payments`.
  - Stripe is called over REST with `reqwest` form encoding; no Stripe SDK crate.

- [ ] **Step 1: Write the failing tests:**

```rust
#[test] fn signature_accepts_valid_and_rejects_tampered()
#[test] fn signature_rejects_old_timestamp()
#[sqlx::test] async fn webhook_is_idempotent(db: PgPool)       // same event twice → 1 payments row
#[sqlx::test] async fn lapsed_subscription_keeps_place(db: PgPool) // subscription.deleted → member still Available, same place
#[sqlx::test] async fn volunteer_checkout_is_422(db: PgPool)
```

- [ ] **Step 2–4:** `cargo test --test payments` FAIL → implement → PASS.
- [ ] **Step 5: Commit** `git add api && git commit -m "api: Stripe checkout and webhooks"`

---

### Task 18: Member emails

**Files:**
- Modify: `api/src/mail.rs`, `api/src/lib.rs` (`run_tick`), action routes in Tasks 8–13 to call `send_offer_emails` after commit
- Create: `api/tests/member_mail.rs`

**Interfaces:**
- Produces:
  - `pub async fn send_offer_emails(db, mailer, events: &[OfferEvent])` — "You have an offer: {title}" with employer, start date, pay and "Answer by {respond_by in Toronto time, e.g. Fri 18 Dec, 3:00 pm}" and a link to `{site_url}/account`.
  - Reminder in `run_tick`: offers with `respond_by - now <= 2h` (or ≤ half the window for windows under 4h) and `reminded_at is null` get "Your offer ends soon", then `reminded_at = now`.
  - Buyout offered → "{employer} would like to hire you".
  - Emails are sent after the transaction commits; a send failure is logged, never rolls back.
  - Copy: plain, no em dashes.

- [ ] **Step 1: Write the failing tests:**

```rust
#[sqlx::test] async fn offer_sends_one_email(db: PgPool)
#[sqlx::test] async fn reminder_sent_once(db: PgPool)    // two ticks inside the window → 1 reminder
#[sqlx::test] async fn mail_failure_does_not_undo_accept(db: PgPool)
```

- [ ] **Step 2–4:** `cargo test --test member_mail` FAIL → implement → PASS.
- [ ] **Step 5: Commit** `git add api && git commit -m "api: offer, reminder and buyout emails"`

---

### Task 19: Clerk webhook and staging seed

**Files:**
- Create: `api/src/routes/webhooks.rs` (Clerk), `scripts/export-seed.ts`, seed subcommand in `api/src/bin/admin.rs`, `api/tests/clerk_webhook.rs`

**Interfaces:**
- Produces:
  - `pub fn verify_svix(id: &str, timestamp: &str, signature_header: &str, body: &[u8], secret: &str, now: i64) -> Result<(), ()>` (secret `whsec_` base64; HMAC-SHA256 of `"{id}.{ts}.{body}"`; any `v1,` signature matches; 300 s tolerance).
  - `POST /v1/webhooks/clerk`: `user.updated` → update member/employer email from primary email; `user.deleted` → delete the account row and the member/employer (cascade), withdrawing offers first through the engine.
  - `npx tsx scripts/export-seed.ts > seed.json` writes `seedState()` (members, employers, openings without queues, buyouts) with stable ids mapped to UUIDs v5.
  - `admin seed seed.json` inserts them (staging only: refuses when `RAILWAY_ENVIRONMENT_NAME == "production"`), then runs `engine::rerun`.

- [ ] **Step 1: Write the failing tests:**

```rust
#[test] fn svix_signature_round_trip()
#[sqlx::test] async fn deleted_clerk_user_frees_their_offers(db: PgPool)
#[sqlx::test] async fn seed_refuses_production(db: PgPool)
```

- [ ] **Step 2–4:** `cargo test --test clerk_webhook` FAIL → implement → PASS.
- [ ] **Step 5: Commit** `git add api scripts && git commit -m "api: Clerk webhook and staging seed"`

---

### Task 20: Railway infrastructure and staging deploy

**Files:**
- Create: `api/railway.json` (builder Dockerfile, start `api`, healthcheck `/v1/health`), `docs/backend-runbook.md` (env vars, deploy, rollback, grant-admin, seed)

Needs from Kimani before this task: a Clerk application (publishable key, secret key, issuer, JWKS URL, webhook secret) and permission to create Railway resources (cost: Postgres + 2 services + bucket, about $10–20/month for staging and production together at this size).

- [ ] **Step 1:** `railway init -n jobrotator`; create environments `staging` and `production`; in each add Postgres, a bucket, service `api` (root `api/`, start `/app/api`), service `worker` (same image, start `/app/worker`, cron `*/5 * * * *`).
- [ ] **Step 2:** Set variables per `Config` in each environment (`railway variables --set ...`), with `ALLOWED_ORIGINS` = the Vercel production and preview URLs.
- [ ] **Step 3:** `railway up --service api --environment staging`, then `curl https://<staging-api>/v1/health` — Expected: `{"ok":true,"db":"up"}`.
- [ ] **Step 4:** Run `admin seed seed.json` on staging; `admin grant-admin` for Kimani's and Sandra's emails (Sandra's only once she has a Clerk account).
- [ ] **Step 5: Commit** `git add api/railway.json docs/backend-runbook.md && git commit -m "Railway setup and runbook"`

---

### Task 21: Site: Clerk sign-in

**Files:**
- Create: `src/proxy.ts` (`clerkMiddleware`, protect `/account`, `/hire`, `/admin`), `src/components/auth/ClerkTheme.ts` (appearance matching the site: Inter, royal blue `#1b3a9a`, card radius 1rem)
- Modify: `src/app/layout.tsx` (`ClerkProvider`), `src/app/signin/page.tsx`, `src/app/signup/page.tsx`, `src/app/join/page.tsx`, `src/app/register/page.tsx`, `src/components/auth/SignInForm.tsx`, `src/components/auth/EmployerSignUpForm.tsx`, `src/components/platform/JoinWizard.tsx`, `.env.example`

Read `node_modules/next/dist/docs/` on `proxy.ts` before writing it (Next 16 renamed middleware). The page shells, headings and copy stay. The password step becomes Clerk's `<SignIn>`/`<SignUp>` with `ClerkTheme`; the join wizard and employer form collect profile details after Clerk sign-up and call `POST /v1/members` / `POST /v1/employers`. After sign-in, route by role: member `/account`, employer `/hire`, admin `/admin`.

- [ ] **Step 1:** Write a Playwright check `e2e/auth.spec.ts`: visiting `/admin` signed out redirects to `/signin`.
- [ ] **Step 2:** Run it against `npm run dev` — Expected: FAIL (no redirect yet).
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run it — Expected: PASS. `npx tsc --noEmit && npx eslint src --quiet` — Expected: clean.
- [ ] **Step 5: Commit** `git add -A src e2e .env.example && git commit -m "Site: Clerk sign-in"`

---

### Task 22: Site: API client and hooks

**Files:**
- Create: `src/lib/apiClient.ts`, `src/lib/platform/remote.ts`, `src/lib/platform/index.ts`
- Modify: `src/lib/platform/store.ts` (export unchanged, used only in demo mode)

**Interfaces:**
- Produces:
  - `apiFetch<T>(path: string, init?: RequestInit & { json?: unknown }): Promise<T>` — adds `Authorization: Bearer ${await getToken()}`, base `NEXT_PUBLIC_API_URL`, throws `ApiFailure { status, message, errors }` on `ok: false`.
  - Hooks (SWR): `useMyMember()`, `useMyOffers()`, `useMyBuyouts()`, `useMyEmployer()`, `useMyOpenings()`, `useOpeningLine(id)`, `usePlaced()`, `useAdminOverview()`, `useAdminMembers(filter)`, `useAdminOpenings()`, `useAdminBuyouts()`, `useJobs()`; refresh every 30 s on dashboards.
  - Actions with the demo names and arguments where they still make sense: `respondToOffer(openingId, accept)`, `updateMember(patch)`, `setMemberStatus(status)`, `postOpening(input)`, `setOpeningStatus(id, status)`, `offerBuyout(input)`, `respondToBuyout(id, accept)`, `markBuyoutPaid(id)`, `verifyCredential(credentialId, verified)`; each revalidates the affected SWR keys.
  - `index.ts` exports the remote implementation unless `NEXT_PUBLIC_DEMO === "1"`, in which case it exports the demo store.

- [ ] **Step 1:** Write `src/lib/apiClient.test.ts` (vitest; add `vitest` dev dependency): a mocked fetch returning `{ ok:false, message:"x", errors:{ phone:"bad" } }` with 422 makes `apiFetch` throw `ApiFailure` with `status 422` and `errors.phone == "bad"`.
- [ ] **Step 2:** `npx vitest run` — Expected: FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** `npx vitest run && npx tsc --noEmit` — Expected: PASS.
- [ ] **Step 5: Commit** `git add -A src package.json package-lock.json && git commit -m "Site: API client and data hooks"`

---

### Task 23: Site: dashboards on real data

**Files:**
- Modify: `src/components/platform/{MemberDashboard,EmployerDashboard,AdminDashboard,OpeningForm,OpeningCard,RotationLine,BuyoutControl,ActivityFeed,MemberFields,PlatformShell}.tsx`, `src/app/{account,hire,admin}/page.tsx`, `src/lib/platform/postedJobs.ts`

Swap `usePlatform()` reads for the Task 22 hooks and `platform.*` calls for the actions. Keep every screen's layout and copy. Add loading skeletons (existing `Skeleton`) and inline error messages (existing `FormMessage`). The employer line view now renders `LineEntry` (first name only). Credential proof upload uses the multipart route; admin "View proof" opens the signed URL. `resetDemo` and the demo note show only in demo mode.

- [ ] **Step 1:** Write `e2e/rotation.spec.ts` against staging with two Clerk test users (Clerk testing tokens): employer posts a cover opening → member sees the offer → accepts → employer's line shows the member as accepted.
- [ ] **Step 2:** Run against staging — Expected: FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run — Expected: PASS. `npx tsc --noEmit && npx eslint src --quiet && npm run build` — Expected: clean.
- [ ] **Step 5: Commit** `git add -A src e2e && git commit -m "Site: dashboards on the real API"`

---

### Task 24: Site: forms, checkout and job board on the API

**Files:**
- Modify: `src/lib/useFormSubmit.ts` (endpoint → `${NEXT_PUBLIC_API_URL}/v1/forms/...`), `src/components/{home/Contact,home/TalentRequestForm,sponsors/SponsorForm,entrepreneurs/StartupForm,jobs/ApplyModal,payments/AdvertiseModal}.tsx`, `src/components/jobs/JobBoard.tsx` (merge `useJobs()` with sample listings, sample ones keep their label)
- Delete: `src/app/api/{contact,subscribe,talent-request,sponsor,startup,apply,checkout}/`, `src/lib/email.ts`, `src/lib/stripe.ts` (once nothing imports them)

- [ ] **Step 1:** Write `e2e/forms.spec.ts` against staging: submitting the startup form shows "Thank you. We will be in touch soon to talk about your business."
- [ ] **Step 2:** Run — Expected: FAIL (still posting to the deleted Next route or the old one).
- [ ] **Step 3:** Implement and delete the old routes.
- [ ] **Step 4:** Run — Expected: PASS. `npm run build` — Expected: no references to deleted files.
- [ ] **Step 5: Commit** `git add -A src e2e && git commit -m "Site: forms, checkout and job board on the API"`

---

### Task 25: Production cut-over

- [ ] **Step 1:** Deploy `api` and `worker` to Railway production; health check passes; worker run logs a report.
- [ ] **Step 2:** Set Vercel production env (`NEXT_PUBLIC_API_URL`, Clerk keys) and a separate Vercel project or env `jobrotator-demo` with `NEXT_PUBLIC_DEMO=1` for Sandra's demos.
- [ ] **Step 3:** Point the Stripe test webhook at `/v1/webhooks/stripe` and the Clerk webhook at `/v1/webhooks/clerk`; send a test event from each dashboard — Expected: 200 and a row/update.
- [ ] **Step 4:** Ask Kimani before `vercel --prod`. Then deploy, sign up as a member on production, check `/account` loads, delete the test user in Clerk and confirm the webhook removed the profile.
- [ ] **Step 5: Commit** runbook updates: `git add docs && git commit -m "Production cut-over notes"`
