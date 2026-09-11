# Fitness First

An AI-powered fitness tracking application that gives you a personal coach with access to all your data — nutrition, workouts, sleep, and daily metrics.

## Features

- **Nutrition logging** — track meals with optional macros (calories, protein, carbs, fat)
- **Workout logging** — resistance training sets (exercise, weight, reps, RPE) and cardio sessions
- **Sleep tracking** — duration, quality rating, bedtime/wake time
- **Daily check-ins** — weight, energy, stress, and soreness levels
- **AI Coach chat** — streaming chat with Claude that has full context of your last 14 days of data
- **JWT authentication** — email/password auth with secure tokens

## Tech Stack

- **Backend**: Python 3.11, FastAPI, SQLAlchemy (async), PostgreSQL 15, Alembic
- **Frontend**: React 18, Vite, Tailwind CSS, React Router
- **AI**: Anthropic Claude (`claude-sonnet-4-20250514`) with streaming
- **Auth**: JWT via `python-jose`, bcrypt password hashing
- **Infrastructure**: Docker & Docker Compose

## Quick Start

### Prerequisites

- Docker & Docker Compose
- An Anthropic API key ([get one here](https://console.anthropic.com))

### Setup

1. **Clone and configure environment**

   ```bash
   cp .env.example .env
   ```

   Edit `.env` and set:
   - `ANTHROPIC_API_KEY` — your Anthropic API key
   - `JWT_SECRET` — a long random string (e.g. `openssl rand -hex 32`)

2. **Start the stack**

   ```bash
   docker compose up --build
   ```

   This will:
   - Start PostgreSQL
   - Run Alembic migrations automatically
   - Start the FastAPI backend on port 8000
   - Start the React frontend on port 5173

3. **Open the app**

   Navigate to [http://localhost:5173](http://localhost:5173)

4. **Register an account** and complete the onboarding profile

5. **Start logging** your nutrition, workouts, sleep, and daily check-ins

6. **Chat with your AI coach** — ask questions like:
   - "How much protein have I been eating on average?"
   - "Am I making progress on my bench press?"
   - "What does my sleep look like this week?"
   - "What should I focus on to reach my goals?"

## Local Development (without Docker)

### Backend

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Set environment variables
export DATABASE_URL=postgresql+asyncpg://fitness_user:fitness_pass@localhost:5432/fitness_ai
export ANTHROPIC_API_KEY=your-key-here
export JWT_SECRET=your-secret-here

# Run migrations (requires running PostgreSQL)
alembic upgrade head

# Start server
uvicorn app.main:app --reload
```

Backend API docs available at [http://localhost:8000/docs](http://localhost:8000/docs)

### Frontend

```bash
cd frontend

# Install dependencies
npm install

# Set API URL
echo "VITE_API_URL=http://localhost:8000" > .env

# Start dev server
npm run dev
```

Frontend available at [http://localhost:5173](http://localhost:5173)

## Project Structure

```
fitness-ai/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI app entry point
│   │   ├── config.py            # Settings via pydantic-settings
│   │   ├── database.py          # SQLAlchemy async setup
│   │   ├── models/              # SQLAlchemy ORM models
│   │   ├── schemas/             # Pydantic request/response schemas
│   │   ├── routers/             # API route handlers
│   │   └── services/
│   │       ├── context_builder.py  # Builds LLM context from user data
│   │       └── llm.py              # Claude API integration
│   ├── alembic/                 # Database migrations
│   └── requirements.txt
├── frontend/
│   └── src/
│       ├── api/                 # API client
│       ├── components/          # React components
│       ├── contexts/            # Auth context
│       ├── hooks/               # useChat streaming hook
│       └── pages/               # Page components
├── docker-compose.yml
└── .env.example
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/auth/register` | Register new account |
| POST | `/auth/login` | Login, get JWT token |
| GET | `/users/me` | Get current user profile |
| PUT | `/users/me` | Update profile |
| PUT | `/users/me/goals` | Update goals |
| POST | `/nutrition` | Log a meal |
| GET | `/nutrition?days=14` | Get nutrition logs |
| DELETE | `/nutrition/{id}` | Delete a log |
| POST | `/workouts` | Log a workout (with sets/cardio) |
| GET | `/workouts?days=14` | Get workouts |
| DELETE | `/workouts/{id}` | Delete a workout |
| POST | `/sleep` | Log sleep |
| GET | `/sleep?days=14` | Get sleep logs |
| DELETE | `/sleep/{id}` | Delete a log |
| POST | `/metrics` | Log daily metrics (upserts by date) |
| GET | `/metrics?days=14` | Get daily metrics |
| POST | `/chat/message` | Send message, get streaming SSE response |
