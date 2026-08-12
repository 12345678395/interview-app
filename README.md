# 🎯 AI Interview Platform (`interview-app`)

An AI-powered mock technical interview platform built with React, Vite, Express.js, Firebase, and Google Gemini API. Prepare for technical interviews with real-time AI evaluation, scoring feedback, strengths/improvements analysis, and model answer recommendations.

---

## 🌟 Key Features

- 🤖 **AI-Powered Answer Evaluation**: Powered by Google Gemini 2.0 Flash for instant technical evaluation and scoring (1-10 scale).
- 💡 **Detailed Feedback**: Provides specific strengths, areas for improvement, and detailed ideal model answers for each question.
- 🔐 **User Authentication**: Secure user login and registration powered by Firebase Authentication.
- 📊 **Interactive Dashboard & History**: Track interview history, scores, past sessions, and skill progression over time.
- 🚀 **Full-Stack Concurrent Execution**: Easily run both frontend client and backend server simultaneously using a single command.

---

## 🛠 Tech Stack

### **Frontend (`/interview-app`)**
- **Framework**: React 18 + Vite
- **Styling**: Tailwind CSS & Lucide Icons
- **Authentication & Database**: Firebase Auth & Firestore

### **Backend (`/interview-backend`)**
- **Runtime**: Node.js & Express.js
- **AI Integration**: Google Gemini 2.0 Flash API (`gemini-2.0-flash`)

---

## 🚀 Getting Started

### **Prerequisites**
- Node.js (v18+ recommended)
- npm or yarn

### **1. Clone the Repository**
```bash
git clone https://github.com/12345678395/interview-app.git
cd interview-app
```

### **2. Install Dependencies**
Install dependencies for both root, frontend, and backend:
```bash
npm install
cd interview-app && npm install
cd ../interview-backend && npm install
cd ..
```

### **3. Environment Setup**
Create a `.env` file in the `interview-backend/` folder:
```env
GEMINI_API_KEY=your_gemini_api_key_here
```

---

## 💻 Running Locally

Run both the frontend and backend concurrently from the root directory:
```bash
npm run dev
```

- **Frontend App**: http://localhost:5173
- **Backend API**: http://localhost:3001

---

## 📄 License

Distributed under the ISC License.
