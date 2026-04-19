# Academic Architect - School Management System

Welcome to the **Academic Architect - School Management System**, a high-fidelity, premium-grade MERN stack application designed for institutional administration. Built with modern UI/UX principles, this dashboard emphasizes a scalable technical architecture alongside state-of-the-art interactive front-end physics.

## 🚀 Key Features

### 1. Premium UI/UX & Interaction Physics
- **Dynamic Animations**: Implemented staggered cascading element loading (components intuitively slide into place leveraging hardware-accelerated cubic-bezier curves).
- **Tactile Responses**: Active depth scaling for buttons and cards ensures physical responsiveness (`active:scale-95`, drop-shadow hover depths).
- **Global Theme Engine**: Context-driven Light/Dark mode featuring 500ms global color space transitions mapped seamlessly across all components.
- **Glassmorphism Base Layer**: Sophisticated backdrop blurs emulate native operating system layers.

### 2. Secure Core Administration 
- **JWT Authentication**: Robust token-invalidation techniques to secure administrative sessions.
- **Dual Password Recovery Flow**: 
  - *Front-End Recovery*: Dynamic security question implementation that admins can establish inside their dashboard.
  - *Fallback Protocol*: Backend `.env` `RESET_KEY` fallback string acting as a hard admin override.

### 3. Institutional Modules
- **Bento-Grid Dashboard**: Centralized analytics, pending tasks metrics, structural active enrollments, and deadline visualization via asymmetric charts.
- **Student Management (CRUD)**: Easily add, modify, delete, and view enrolled students via high-fidelity active modals mapped with spring-physics.
- **Task Pipeline Automation**: Assign, track, and filter curriculum deliverables (`All`, `Pending`, `Completed`). Modifying a task's status guarantees real-time UI synchronization.

## 🛠 Tech Stack

- **Frontend Environment**: React 18, Vite, React Router DOM.
- **Design System**: Tailwind CSS v4, Context API (State tracking for Global Themes).
- **Backend Environment**: Node.js, Express.js.
- **Database Architecture**: MongoDB Atlas, Mongoose (Object Data Modeling).
- **Authentication**: JWT (JSON Web Tokens), bcryptjs.

## ⚙️ Local Development Setup

### 1. Clone the repository
```bash
git clone <your-repository-url>
cd assignment-gridaan
```

### 2. Backend Setup
```bash
cd backend
npm install
```
Create a `.env` file in the `backend/` directory:
```env
PORT=5000
MONGO_URI=mongodb+srv://<your-username>:<your-password>@cluster0.sxmgloq.mongodb.net/school-Management-system?appName=Cluster0
JWT_SECRET=your_jwt_secret_signature
RESET_KEY=schoolreset2024
```
Start the backend server:
```bash
npm start
# or 'node server.js'
```

### 3. Frontend Setup
```bash
# In a new terminal
cd frontend
npm install
```
Start the frontend development server:
```bash
npm run dev
```

## 👩‍💻 Default Credentials

Because the application leverages automated database seeding for rapid deployment architecture, the backend will inherently seed a master admin into your newly connected MongoDB Cluster if the collection is completely empty:

- **Username:** `admin`
- **Password:** `password123`

---

*Designed and engineered to demonstrate technical proficiency, component architecture mastery, and extreme attention to frontend detail.*
