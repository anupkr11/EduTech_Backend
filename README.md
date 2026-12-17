<h1 align="center">EduLearn API</h1>

<p align="center"><strong>Course progress, adaptive interviews and real-time study rooms for EduLearn.</strong></p>

<p align="center">
  <a href="https://edu-tech-alpha-two.vercel.app/">Live app</a> &nbsp;·&nbsp;
  <a href="https://edutech-backend-qmxf.onrender.com/api/health">API health</a> &nbsp;·&nbsp;
  <a href="https://github.com/anupkr11/EduTech">Frontend</a> &nbsp;·&nbsp;
  <a href="#api-guide">API guide</a> &nbsp;·&nbsp;
  <a href="#run-locally">Run locally</a>
</p>

<p align="center">
  <a href="https://github.com/anupkr11/EduTech_Backend/actions/workflows/check.yml"><img src="https://github.com/anupkr11/EduTech_Backend/actions/workflows/check.yml/badge.svg?branch=main" alt="API checks and deployment"></a>
  <img src="https://img.shields.io/badge/Node.js-22-111838?logo=nodedotjs" alt="Node.js 22">
  <img src="https://img.shields.io/badge/Database-MongoDB-111838?logo=mongodb" alt="MongoDB">
  <img src="https://img.shields.io/badge/Realtime-Socket.IO-111838?logo=socketdotio" alt="Socket.IO">
</p>

This service connects what a learner watches to what they can demonstrate. It checks enrollment, tests code against lesson-specific examples, asks follow-up questions and turns completed work into a practice history.

## How a challenge becomes a leaderboard update

```mermaid
flowchart LR
    Student[React client] -->|Submit answer| API[Express API]
    API -->|Save result and reward| DB[(MongoDB)]
    DB -->|Pending reward IDs| Publisher[Event publisher]
    Publisher --> Kafka[Apache Kafka]
    Kafka --> Consumer[Reward consumer]
    Consumer -->|Update rank| Redis[(Redis)]
    Consumer -->|Private notification| Socket[Socket.IO]
    Socket --> Student
```

1. The API checks enrollment and runs the lesson’s tests. A first pass earns **20 XP**.
2. MongoDB stores the result and a reward keyed by learner, course, activity type and lesson. Repeating the same challenge cannot add the same XP twice.
3. The publisher sends pending reward IDs through Kafka. The consumer updates a Redis sorted set using the learner’s total XP and sends a private notification.
4. If Redis restarts, the API rebuilds the leaderboard from MongoDB. With no broker configured, the API delivers rewards in-process.

[Reward delivery](src/rewards.js) · [Daily streak logic](src/streak.js) · [Streak tests](test/streak.test.js)

## Inside the service

| Component | Implementation |
| --- | --- |
| [Course enrollment](src/routes/paymentRoutes.js) | Reads prices from MongoDB, verifies Stripe test sessions and retries pending checkouts when a browser redirect is interrupted. |
| [Practice Studio](src/routes/coach.js) | Keeps the latest coding and interview results for each learner and topic. The interview follow-up uses the learner’s first answer. |
| [Challenge evaluator](src/challenges.js) | Parses a restricted set of JavaScript expressions and checks them against fixed inputs. |
| [Live classrooms](src/rooms.js) | Checks enrollment before admitting up to four participants. Socket.IO carries WebRTC signaling, chat, whiteboard strokes and Yjs updates. Room state expires when the last participant leaves. |
| [Program runner](runner/README.md) | A local worker starts a fresh, resource-limited Docker container for each program. The API has no Docker socket. |
| [Operations](src/operations.js) | Applies security headers, endpoint rate limits and request size limits. Exposes database health and optional Prometheus metrics. |

## API guide

**Hosted base URL** · `https://edutech-backend-qmxf.onrender.com/api`

Try the public catalog without an account.

```sh
curl -fsS "https://edutech-backend-qmxf.onrender.com/api/courses?view=cards"
```

For authenticated requests, copy the `token` field returned by login into the `Authorization` header. The [authentication middleware](src/middlewares/authMiddleware.js) expects the raw JWT without a `Bearer` prefix.

```sh
curl -fsS -H "Authorization: <token>" "http://localhost:5000/api/progress/my"
```

All paths below are relative to `/api`.

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/health` | Check MongoDB readiness, build revision and compiler configuration. |
| POST | `/auth/register`, `/auth/login` | Create an account or start a session. |
| GET | `/courses?view=cards`, `/courses/:id` | Fetch lightweight catalog cards or a full course. |
| POST | `/courses` | Create a course as an administrator. |
| POST | `/payment/create-checkout-session`, `/payment/confirm` | Start or verify Stripe test checkout. |
| GET | `/progress/my` | List the signed-in learner’s enrollments. |
| PATCH | `/progress/:courseId` | Save a zero-based `lessonIndex` for an enrolled learner. |
| POST | `/ai/chat` | Ask the tutor about a lesson. |
| GET | `/skills/coach/:course` | Load challenges, interview questions and saved results. |
| POST | `/skills/coach/:course/:topic/:mode` | Submit `code`, request a `followup` or grade an `interview`. |
| GET | `/skills/readiness` | Retrieve results across enrolled courses for the readiness dashboard. |
| GET | `/activity` | Fetch XP, streak, top learners and notification history. |
| POST | `/programs/run` | Send a program to the optional local worker. |

Socket.IO uses the transport path `/api/live`. The default namespace handles rooms. The `/activity` namespace handles private reward events and ranking refreshes.

## Run locally

For the complete stack, follow the [Docker Compose guide](https://github.com/anupkr11/EduTech#run-locally). To run just the API, use Node.js 22.15 or later and a running MongoDB instance.

```sh
git clone https://github.com/anupkr11/EduTech_Backend.git backend
cd backend
npm ci
```

Create `.env` in the backend root. Generate a random secret with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"` and replace the placeholder. Keep this file private.

```dotenv
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/edulearn
JWT_SECRET=replace_with_your_random_secret
```

```sh
npm run dev
```

Open [local API health](http://localhost:5000/api/health). A healthy database connection returns `status` equal to `ok`.

### Add a local course

The catalog starts empty on a new database. For a local demo, open a MongoDB shell connected to your development database. If you use the bundled Compose database, start the shell from the frontend directory.

```sh
docker compose --env-file ../backend/.env exec mongo mongosh edulearn
```

Run the following in that shell. It adds one SQL course using the exact titles from [the lesson library](src/lessonContent.js). An existing course with the same title stays unchanged.

```js
db.courses.updateOne(
  { title: "SQL & Database Management" },
  {
    $setOnInsert: {
      category: "Data Science",
      instructor: "EduLearn",
      description: "Practice SQL filters and joins",
      price: 499,
      lessons: [{ title: "SQL Basics" }, { title: "Joins & Queries" }]
    }
  },
  { upsert: true }
)
```

Check [the local catalog](http://localhost:5000/api/courses?view=cards). Enrollment is a separate step through Stripe test checkout.

### Configuration

| Optional setting | What it enables |
| --- | --- |
| `GROQ_API_KEY` and `GROQ_MODEL` | Tutor responses, generated follow-ups and interview grading. Instructor prompts are available as a fallback for follow-ups. |
| `STRIPE_SECRET_KEY` | Test checkout. The API accepts a test key beginning with `sk_test_`. |
| `CHECKOUT_ORIGINS` | Comma-separated additional frontend origins for checkout, CORS and rooms. |
| `REDIS_URL` and `KAFKA_BROKER` | Cached rankings and broker-backed reward delivery. Compose supplies both. |
| `RUNNER_TOKEN` | Shared secret for the API and the [local compiler worker](runner/README.md). The hosted demo has no compiler worker. |
| `METRICS_PORT` | Separate Prometheus listener. Keep it on a private network. |

## Tests and monitoring

```sh
npm test
npm audit --audit-level=high
```

[GitHub Actions](.github/workflows/check.yml) checks dependencies, runs tests and builds the Docker image. After a push to `main`, the production job checks that Render serves the expected revision. The [monitoring guide](https://github.com/anupkr11/EduTech/blob/main/monitoring/README.md) includes Prometheus queries for traffic, latency and errors.

---

Built by **Anup Kumar** · [GitHub](https://github.com/anupkr11) · [LinkedIn](https://www.linkedin.com/in/anup-kumar-06186b20b/)
