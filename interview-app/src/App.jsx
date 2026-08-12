import { BrowserRouter, Routes, Route } from "react-router-dom";
import SignupPage from "./pages/Signup";   // ✅ Signup.jsx
import LoginPage  from "./pages/Login";    // ✅ Login.jsx
import Dashboard from "./pages/Dashboard";
import InterviewPage from "./pages/InterviewPage";
import EvaluationPage from "./pages/EvaluationPage";
import HistoryPage from "./pages/HistoryPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/"       element={<LoginPage />} />
        <Route path="/login" element={<LoginPage />} /> 
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/interview" element={<InterviewPage />} />
        <Route path="/evaluation" element={<EvaluationPage />} />
        <Route path="/history" element={<HistoryPage />} />
      </Routes>
    </BrowserRouter>
  );
}