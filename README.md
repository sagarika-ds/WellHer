# 🌸 WellHer — AI-Driven Personalized Women's Wellness Platform

\<p align="center">
&#x20; \<strong>Understand your cycle. Track your wellness. Take control of your health.\</strong>
\</p>

\<p align="center">
&#x20; An immersive, AI-powered women's wellness platform combining menstrual health tracking, deep-learning-based cycle prediction, intelligent symptom logging, and personalized wellness insights.
\</p>

\<p align="center">
&#x20; \<img src="[https://img.shields.io/badge/Python-3.12+-3776AB?logo=python&logoColor=white](https://img.shields.io/badge/Python-3.12+-3776AB?logo=python\&logoColor=white)" />
&#x20; \<img src="[https://img.shields.io/badge/FastAPI-Backend-009688?logo=fastapi&logoColor=white](https://img.shields.io/badge/FastAPI-Backend-009688?logo=fastapi\&logoColor=white)" />
&#x20; \<img src="[https://img.shields.io/badge/Three.js-3D%20Experience-black?logo=threedotjs](https://img.shields.io/badge/Three.js-3D%20Experience-black?logo=threedotjs)" />
&#x20; \<img src="[https://img.shields.io/badge/Deep%20Learning-BiLSTM-8A2BE2](https://img.shields.io/badge/Deep%20Learning-BiLSTM-8A2BE2)" />
&#x20; \<img src="[https://img.shields.io/badge/Database-PostgreSQL-4169E1?logo=postgresql&logoColor=white](https://img.shields.io/badge/Database-PostgreSQL-4169E1?logo=postgresql\&logoColor=white)" />
\</p>

---

## ✨ Overview

**WellHer** is an AI-driven personalized wellness and preventive healthcare platform designed to make women's health tracking more interactive, intelligent, and accessible.

Unlike conventional health-tracking applications, WellHer combines an immersive 3D digital environment with intelligent health monitoring and predictive analytics.

The platform allows users to record menstrual cycles, monitor symptoms, explore cycle phases, receive estimated cycle predictions, and interact with an AI-powered wellness companion.

Its interactive 3D universe introduces a distinctive user experience, featuring floating navigation elements and a flying fairy-teddy guide that helps users explore the platform.

## 🚀 Key Features

### 🌌 1. Immersive 3D Wellness Universe

- Interactive 3D environment powered by Three.js and WebGL.
- Floating navigation worlds for different wellness features.
- Animated fairy-teddy companion that follows user interactions.
- Interactive feature panels and contextual guidance.
- Voice-based symptom interaction.

### 🩸 2. Intelligent Menstrual Cycle Tracking

- Record period start and end dates.
- Track flow intensity and cycle history.
- Visualize menstrual, follicular, ovulation and luteal phases.
- Interactive cycle ring and day-by-day navigation.
- Personalized cycle information based on recorded data.

### 🧠 3. Deep Learning-Based Cycle Prediction

- BiLSTM-based menstrual cycle length estimation.
- Personalized predictions using recorded cycle history.
- Visual prediction dial and cycle history comparison.
- Estimated next-period dates and prediction spread.

*Note: The current prediction implementation identifies synthetic training data. Predictions are estimates and not clinically validated.*

### 🎙️ 4. Smart Symptom Logging

- Record symptoms and severity.
- Voice-based symptom input using browser speech recognition.
- Natural-language symptom detection.
- User confirmation before detected symptoms are saved.
- Daily wellness information including water intake, activity and stress.

### 🤖 5. AI Wellness Companion

- Conversational wellness interface.
- Interactive question-and-answer experience.
- Wellness information and menstrual health guidance.
- Chat history support.

### 📊 6. Patterns and Progress

- Cycle and symptom insights.
- Wellness tracking and progress monitoring.
- Historical records for understanding personal patterns.

### 🔐 7. Privacy and Data Management

- User authentication.
- Consent-based health data processing.
- Secure backend architecture.
- Account and health-data management.

---

## 🖥️ Application Screenshots

\<!-- Add your actual application screenshots to docs/screenshots/ -->

### 3D Wellness Universe



### Cycle Prediction



### Period and Symptom Logging



### AI Wellness Companion



### Progress and Insights



---

## 🛠️ Technology Stack

| Component          | Technologies            |
| ------------------ | ----------------------- |
| Frontend           | HTML5, CSS3, JavaScript |
| 3D Experience      | Three.js, WebGL         |
| Backend            | Python, FastAPI         |
| Database           | PostgreSQL              |
| Caching            | Redis                   |
| ORM and Migrations | SQLAlchemy, Alembic     |
| Deep Learning      | PyTorch, BiLSTM         |
| API Communication  | REST API                |
| Infrastructure     | Docker, Docker Compose  |

---

## 🏗️ Project Architecture

```text
WellHer/
│
├── backend/
│   ├── app/
│   │   ├── api/           # API endpoints
│   │   ├── core/          # Configuration and security
│   │   ├── db/            # Database management
│   │   ├── ml/            # ML model integration
│   │   ├── events/        # Event handling
│   │   └── main.py        # FastAPI entry point
│   ├── alembic/           # Database migrations
│   └── pyproject.toml
│
├── frontend/
│   ├── css/
│   ├── js/
│   ├── vendor/
│   ├── universe.html
│   ├── prediction.html
│   ├── cycle.html
│   ├── log.html
│   ├── note.html
│   ├── patterns.html
│   ├── progress.html
│   └── settings.html
│
├── ml-engine/
├── mobile/
├── docs/
│   └── screenshots/
├── infra/
├── knowledge_base/
├── scripts/
├── tools/
├── docker-compose.yml
└── README.md
```

## ⚙️ Installation and Setup

### Prerequisites

- Python 3.12 or later
- Docker Desktop
- Git
- A modern browser

### 1. Clone the repository

```bash
git clone https://github.com/sagarika-ds/WellHer.git
cd WellHer
```

### 2. Start PostgreSQL and Redis

If the containers already exist:

```bash
docker start postgres redis
```

For a fresh setup:

```bash
docker run -d --name postgres \
  -e POSTGRES_USER=wellness \
  -e POSTGRES_PASSWORD=testpw \
  -e POSTGRES_DB=wellness \
  -p 127.0.0.1:5432:5432 postgres:16

docker run -d --name redis \
  -p 127.0.0.1:6379:6379 redis:7
```

### 3. Configure the backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -e ".[dev]"
```

Create `backend/.env` with:

```env
APP_ENV=development
DATABASE_URL=postgresql+asyncpg://wellness:testpw@127.0.0.1:5432/wellness
REDIS_URL=redis://127.0.0.1:6379/0
JWT_SECRET=your-random-secret-at-least-32-characters
FIELD_ENCRYPTION_KEY=your-base64-encoded-32-byte-key
EVENTS_INLINE=true
EMAIL_BACKEND=console
```

Generate an encryption key using:

```bash
python -c "import os, base64; print(base64.b64encode(os.urandom(32)).decode())"
```

### 4. Run database migrations

```bash
alembic upgrade head
```

### 5. Start the application

```bash
uvicorn app.main:app --host 127.0.0.1 --port 8001 --reload
```

### 6. Open WellHer

Visit:

[**http://127.0.0.1:8001**](http://127.0.0.1:8001)

API documentation:

[**http://127.0.0.1:8001/docs**](http://127.0.0.1:8001/docs)

*The above local-development instructions assume the PostgreSQL and Redis containers are running and the backend environment variables have been configured.*

---

## 🔮 Future Enhancements

- Enhanced personalized predictive analytics.
- Expanded AI-driven wellness recommendations.
- Advanced symptom and cycle correlation insights.
- Improved mobile accessibility.
- Additional personalized health visualizations.

## ⚠️ Disclaimer

WellHer is an educational and wellness-tracking project. Its predictions and information are intended for awareness purposes only and are not a substitute for professional medical advice, diagnosis, treatment, or contraception.

## 👩‍💻 Project

**WellHer — AI-Driven Personalized Wellness and Preventive Healthcare System for Women**

Developed as an academic technology project.

**GitHub Repository:**
[https://github.com/sagarika-ds/WellHer](https://github.com/sagarika-ds/WellHer)

---

\<p align="center">   \<strong>Built with technology, designed with care. 💗\</strong> \</p>
