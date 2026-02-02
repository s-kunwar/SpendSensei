# 🧠 SpendSensei

SpendSensei is a full-stack expense tracking and financial management application designed to help users understand, track, and optimize their spending habits.

It is built as a modern **monorepo** with a clear separation between frontend, backend, and shared logic, making it scalable, maintainable, and easy to extend.

---

## 🚀 Features

- Track income and expenses
- Categorize transactions
- Shared types and utilities between frontend and backend
- Modular backend API
- Modern UI with responsive design
- Developer-friendly project structure

---

## 📁 Project Structure

SpendSensei/
├── client/ # Frontend application
├── server/ # Backend API
├── shared/ # Shared logic & types
├── script/ # Utility scripts
├── .gitignore
├── package.json
├── drizzle.config.ts
├── vite.config.ts
├── tsconfig.json
└── tailwind.config.ts


---

## 🛠 Tech Stack

**Frontend**
- React
- Vite
- Tailwind CSS
- TypeScript

**Backend**
- Node.js
- Express
- Drizzle ORM

**Tooling**
- TypeScript
- Vite
- PostCSS

---


## ⚙️ Installation & Running the Project

This project is structured as a monorepo with separate frontend and backend services.

---

### 1️⃣ Install Root Dependencies
```bash
npm install

▶️ Running the Backend
cd server
npm install
npm run dev


Create a .env file inside the server/ directory:

PORT=8000
DATABASE_URL=your_database_url


The backend will start on:

http://localhost:8000

▶️ Running the Frontend
cd client
npm install
npm run dev


Create a .env file inside the client/ directory:

VITE_API_URL=http://localhost:8000

The frontend will be available at:

http://localhost:5173
