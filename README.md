<div align="center">

# WellHer 🌸

### AI-Driven Personalized Wellness and Preventive Healthcare System for Women

**Understand your cycle. Track your wellness. Learn from your patterns.**

A women's wellness platform for menstrual cycle tracking, symptom and lifestyle logging, cycle estimates, and accessible wellness information — presented through an engaging interface with a friendly floating companion.

[![Python](https://img.shields.io/badge/Python-3.12%2B-3776AB?logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688?logo=fastapi)](https://fastapi.tiangolo.com/)
[![PostgreSQL](https://img.shields.io/badge/Database-PostgreSQL-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Redis](https://img.shields.io/badge/Cache-Redis-DC382D?logo=redis&logoColor=white)](https://redis.io/)
[![License](https://img.shields.io/badge/Project-Academic-blueviolet)]()

</div>

---

## About

**WellHer** is an academic project that brings menstrual health tracking and everyday wellness information together in one place. Users can create an account, record period dates and symptoms, maintain wellness logs, and review summaries that help them understand their own recorded information.

The interface uses a purple, space-inspired visual theme and an animated teddy-bear companion to make the experience approachable. Dedicated sections provide access to cycle information, predictions, patterns, logging, an AI companion, progress, settings, and account features.

## Features

- **Account management** — sign up, log in, manage an account, and set a password.
- **Menstrual cycle tracking** — record period dates and review cycle information.
- **Symptom and wellness logs** — record symptoms and daily information such as sleep, activity, and mood.
- **Cycle overview and estimates** — view cycle-day information and estimated upcoming period dates based on recorded cycle history.
- **BiLSTM-based cycle estimation** — the project includes a deep-learning model for cycle-length estimation.
- **Patterns and visual summaries** — explore symptom patterns and cycle-related visualizations.
- **AI wellness companion** — ask wellness-related questions through the companion interface.
- **Interactive experience** — navigate the application through its themed interface and animated teddy-bear guide.
- **Privacy controls** — choose how health information is used, and access data-management options.

> **Important:** Cycle estimates are informational predictions, not medical conclusions. Model performance and predictions depend on the available data and have not been clinically validated.
<!--
## Application Screenshots

The screenshots below show the application's current interface.

### 1. Account creation and login

| Create account | Log in |
|:--:|:--:|
| ![WellHer sign-up screen](docs/screenshots/signup.png) | ![WellHer login screen](docs/screenshots/login.png) |

### 2. Main wellness experience

![WellHer dashboard](docs/screenshots/dashboard.png)

### 3. Cycle tracking and patterns

| Cycle tracking | Hormone and symptom patterns |
|:--:|:--:|
| ![Cycle tracking screen](docs/screenshots/cycle-tracking.png) | ![Patterns screen](docs/screenshots/hormone-patterns.png) |

### 4. Logging and AI companion

| Period logging | AI companion |
|:--:|:--:|
| ![Period logging screen](docs/screenshots/period-logging.png) | ![AI companion screen](docs/screenshots/ai-companion.png) |

### 5. Prediction and progress

| Cycle prediction | Progress |
|:--:|:--:|
| ![Prediction screen](docs/screenshots/prediction.png) | ![Progress screen](docs/screenshots/progress.png) |

### 6. Account

![WellHer account screen](docs/screenshots/account.png)

---
-->
## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Backend | Python, FastAPI |
| Database | PostgreSQL |
| Caching | Redis |
| Data access and migrations | SQLAlchemy, Alembic |
| Cycle prediction | BiLSTM deep-learning model |
| Development environment | Docker, Docker Compose |

## Repository Structure

```text
WellHer/
├── backend/          # FastAPI application and backend services
├── frontend/         # HTML, CSS, JavaScript interface
├── ml-engine/        # Machine-learning components
├── mobile/           # Mobile-related project area
├── docs/             # Project documentation and screenshots
│   └── screenshots/
├── infra/            # Infrastructure configuration
├── knowledge_base/   # Knowledge-base resources
├── scripts/          # Utility scripts
├── tools/            # Project tools
├── .env.example      # Environment configuration template
├── docker-compose.yml
└── README.md
```

## Getting Started

### Prerequisites

- Git
- Python 3.12
- Docker Desktop
- A modern web browser

### 1. Clone the repository

```bash
git clone https://github.com/sagarika-ds/WellHer.git
cd WellHer
```

### 2. Start PostgreSQL and Redis

For a first-time local setup:

```bash
docker run -d --name postgres \
  -e POSTGRES_USER=wellness \
  -e POSTGRES_PASSWORD=testpw \
  -e POSTGRES_DB=wellness \
  -p 127.0.0.1:5432:5432 postgres:16

docker run -d --name redis \
  -p 127.0.0.1:6379:6379 redis:7
```

After restarting your computer, start the existing containers with:

```bash
docker start postgres redis
```

### 3. Set up the Python environment

```bash
conda create -n women-wellness python=3.12 -y
conda activate women-wellness

cd backend
pip install -e ".[dev]"
```

You can use a Python virtual environment instead of Conda if preferred.

### 4. Configure environment variables

Create a `backend/.env` file:

```env
APP_ENV=development
DATABASE_URL=postgresql+asyncpg://wellness:testpw@127.0.0.1:5432/wellness
REDIS_URL=redis://127.0.0.1:6379/0
JWT_SECRET=replace-with-a-random-secret-of-at-least-32-characters
FIELD_ENCRYPTION_KEY=replace-with-a-generated-base64-key
EVENTS_INLINE=true
EMAIL_BACKEND=console
```

Generate a 32-byte base64 encryption key:

```bash
python -c "import os, base64; print(base64.b64encode(os.urandom(32)).decode())"
```

Copy the generated value into `FIELD_ENCRYPTION_KEY`. Keep your `.env` file private and never commit real secrets.

### 5. Run database migrations

From the `backend/` directory:

```bash
alembic upgrade head
```

### 6. Start the backend

```bash
uvicorn app.main:app --host 127.0.0.1 --port 8001 --reload
```

If port `8001` is already in use, choose another available port and use that port in the browser.

### 7. Open the application

Open the local address configured for your frontend/backend setup in your browser:

- Application: `http://127.0.0.1:8001`
- API documentation: `http://127.0.0.1:8001/docs`

If your local setup serves the frontend from a separate path or port, use that configured frontend address.

---

## Privacy and Responsible Use

WellHer is designed as a wellness-tracking and educational project. Users should avoid entering information they do not want stored. Use local development credentials only for local testing, and configure strong secrets before any deployment.

WellHer is **not** a medical device and does not provide diagnosis, treatment, or contraceptive advice. Its cycle estimates and educational content are not a substitute for guidance from a qualified healthcare professional.

## Project

**WellHer — AI-Driven Personalized Wellness and Preventive Healthcare System for Women**

Developed as an academic technology project.

- **Repository:** https://github.com/sagarika-ds/WellHer

<div align="center">

**Built with technology, designed with care. 💗**

</div>

ML: cd ~/WellHer/backend; source ~/wellher-venv/bin/activate; python -m app.ml.cycle_lstm
Database: docker exec postgres psql -U wellness -d wellness -c "\dt"
docker exec postgres psql -U wellness -d wellness -c "select symptom_code, logged_at from symptom_logs order by logged_at desc limit 5"
Backend: open this in your browser to see all the APIs:
http://127.0.0.1:8001/docs
Database: this needs a small viewer called Adminer. Run this once in Terminal:

bash
docker run -d --name adminer --link postgres -p 127.0.0.1:8080:8080 adminer

Then open http://127.0.0.1:8080 and log in with:

Field	Value
System	PostgreSQL
Server	postgres
Username	wellness
Password	testpw
Database	wellness
