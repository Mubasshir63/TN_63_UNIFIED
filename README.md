# UNIFIED Gov Platform

A full-stack, AI-powered government services platform built for unified citizen engagement.

---

## 📁 Repository Structure

```
UNIFIED/
├── gov_unified-main/       # React + Vite Frontend (TypeScript)
├── unified_backend-main/   # Node.js + Express + Prisma Backend (TypeScript)
├── govunified-main/        # FastAPI AI/ML Service (Python)
├── start.bat               # One-click launcher (Windows)
└── setup_db.bat            # Database setup script
```

---

## 🚀 Tech Stack

| Layer      | Technology                                      |
|------------|-------------------------------------------------|
| Frontend   | React 18, Vite, TypeScript, i18n                |
| Backend    | Node.js, Express, Prisma ORM, PostgreSQL        |
| AI Service | Python, FastAPI, Uvicorn, Kafka, RAG, TTS/STT   |
| Auth       | JWT, Redis sessions                             |
| Media      | Cloudinary                                      |
| Containers | Docker, Docker Compose                          |

---

## ⚙️ Prerequisites

- Node.js ≥ 18
- Python ≥ 3.10
- PostgreSQL ≥ 14
- Redis
- Git

---

## 🛠️ Setup

### 1. Clone the repository
```bash
git clone https://github.com/<your-username>/UNIFIED.git
cd UNIFIED
```

### 2. Backend Setup
```bash
cd unified_backend-main/unified_backend-main
cp .env.md .env   # Fill in your secrets
npm install
npx prisma migrate deploy
npm run dev
```

### 3. AI Service Setup
```bash
cd govunified-main/govunified-main
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn ai.app:app --host 0.0.0.0 --port 8000 --reload
```

### 4. Frontend Setup
```bash
cd gov_unified-main/gov_unified-main
npm install
npm run dev
```

### 5. One-Click Launch (Windows)
```bat
start.bat
```

---

## 🌐 Services

| Service      | URL                        |
|--------------|----------------------------|
| Frontend     | http://localhost:3000       |
| Backend API  | http://localhost:5000/api  |
| AI Service   | http://localhost:8000       |
| API Docs     | http://localhost:8000/docs |

---

## 🔐 Environment Variables

Copy `.env.md` inside `unified_backend-main/unified_backend-main/` and rename to `.env`. Fill in:

| Variable               | Description                    |
|------------------------|--------------------------------|
| `DATABASE_URL`         | PostgreSQL connection string   |
| `JWT_SECRET`           | JWT signing secret             |
| `CLOUDINARY_CLOUD_NAME`| Cloudinary cloud name          |
| `CLOUDINARY_API_KEY`   | Cloudinary API key             |
| `CLOUDINARY_API_SECRET`| Cloudinary API secret          |
| `REDIS_URL`            | Redis connection URL           |

---

## 🤝 Contributing

1. Fork the repo
2. Create your feature branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m 'feat: add your feature'`
4. Push to branch: `git push origin feature/your-feature`
5. Open a Pull Request

---

## 📄 License

MIT © UNIFIED Gov Platform Team
