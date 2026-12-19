# KaBooom

Live multiplayer quiz platform for classrooms, team sessions, events and
communities. A host runs a quiz on a shared screen; players join from their
phones with a room PIN; questions, countdowns, reveals and leaderboards happen
in real time. In beta, by invitation.

**[kabooom.live →](https://kabooom.live/)**

![KaBooom host screen with a live question, answer shapes and a timer](/projects/kabooom/host.webp)

## What I built

As founding engineer, I own the backend and frontend architecture of KaBooom.

**Backend architecture**

- NestJS on the Fastify adapter, with Drizzle and PostgreSQL as the data layer.
- Modular controllers and services across auth, account, workspaces, quizzes,
  sessions, access, rooms, remote and analytics.
- A Redis-backed Socket.IO gateway for the real-time game loop, with the game
  core split into engine, state and socket modules behind stable interfaces.
- Zod validation at the HTTP edge and one application error filter, so every
  endpoint returns the same error shape.

**Real-time reliability**

- One join gate shared by lookup and join, with an atomic PIN claim so concurrent
  launches never collide.
- A single authoritative game plane, guarded by a Redis lease at boot.
- Presence stored in its own structure, separate from player state, so a
  disconnect can race a question close without overwriting a score.
- Idempotent result persistence with retries, so a transient database failure
  does not drop or duplicate a finished game's results.
- Host-token recovery from Studio, so a host can reopen the same room and PIN
  after closing the projector tab.
- Engagement TTL and join/rejoin counter guards that keep room state consistent.

**Frontend architecture**

- React 19 and Vite web app covering Studio, the host screen and the player
  screen from one bundle.
- Player and host screens built around explicit phase components and shared
  behaviour hooks.
- Studio split into focused screens, with store slices for game state, remote
  control and game data.
- Theme renderers, shared sound, i18n copy namespaces and a shared app shell
  across the app.
- Component tests and stories grouped alongside the features they cover.

**Quality gates**

- Socket contract invariants that pin the protocol shared by server and web.
- Property-based tests for the scoring and ranking rules.
- A mutation-testing baseline over the pure game rules.
- Sharded integration suites for the server, type-aware lint and size gates.
- Storybook checks for accessibility and visual regressions on key surfaces.

**Infrastructure**

- Hardened production containers, plus an edge image and a parity stack for
  pre-production checks.
- Single-tag rollouts, deployment checks, and backups and alerts runbooks.
- A room-event audit log for room lifecycle events.

## How a game runs

### Studio

Write questions or paste a set you already have. Set the correct answer, time
limit and points for each one, with a shared-screen preview beside the editor.

![KaBooom's quiz editor with a question, four answer options and a shared-screen preview](/projects/kabooom/create.webp)

### Host

Open the host screen on a projector, TV or shared screen. Share the PIN so
everyone can join, then guide the room through each question, answer reveal and
the standings, with players answering on their phones.

Players open [play.kabooom.live](https://play.kabooom.live/) and enter the PIN;
hosts build and run games from [studio.kabooom.live](https://studio.kabooom.live/).

![KaBooom host lobby showing the game PIN, QR code, joined players and Start game button](/projects/kabooom/lobby.webp)

### Reports

Review final standings and per-question results to see where the room got it
and which questions need another look, then export the results as CSV.

![A sample KaBooom session report showing completion, accuracy and standings](/projects/kabooom/report.webp)

## Stack

NestJS on the Fastify adapter, Socket.IO, PostgreSQL, Drizzle ORM, Redis, Zod,
React 19, Vite, TypeScript in strict mode, Docker.
