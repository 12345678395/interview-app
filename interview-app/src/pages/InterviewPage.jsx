import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  Mic, MicOff, ChevronRight, Send, Brain, Volume2,
  CheckCircle, AlertCircle, Clock, Code2, Users,
  ChevronDown, Play, ArrowRight,
} from "lucide-react";

// ══════════════════════════════════════════════════════════════
//  QUESTION BANKS
// ══════════════════════════════════════════════════════════════
const TECHNICAL_QUESTIONS = [
  { id: "t1",  category: "Technical", question: "Explain the difference between REST and GraphQL APIs.", hint: "Consider trade-offs, use cases, and real-world examples." },
  { id: "t2",  category: "Technical", question: "What is the Virtual DOM in React and how does it work?", hint: "Compare with real DOM and explain reconciliation." },
  { id: "t3",  category: "Technical", question: "How would you design a URL shortening service like bit.ly?", hint: "Think about scalability, data storage, and edge cases." },
  { id: "t4",  category: "Technical", question: "Explain the difference between SQL and NoSQL databases.", hint: "When would you use each? Give examples." },
  { id: "t5",  category: "Technical", question: "What is Big O notation? Explain with examples.", hint: "Cover time and space complexity." },
  { id: "t6",  category: "Technical", question: "What are React hooks? Explain useState and useEffect.", hint: "Explain with practical use cases." },
  { id: "t7",  category: "Technical", question: "How does CSS Flexbox differ from CSS Grid?", hint: "When to use which layout model?" },
  { id: "t8",  category: "Technical", question: "What is event bubbling and event delegation in JavaScript?", hint: "Give a practical example." },
  { id: "t9",  category: "Technical", question: "Explain the concept of closures in JavaScript.", hint: "Give a real-world use case." },
  { id: "t10", category: "Technical", question: "What is the difference between authentication and authorization?", hint: "Give examples of each." },
  { id: "t11", category: "Technical", question: "How does HTTPS work? Explain SSL/TLS handshake.", hint: "Cover certificates, encryption, and the handshake steps." },
  { id: "t12", category: "Technical", question: "What are microservices? What are their pros and cons?", hint: "Compare with monolithic architecture." },
  { id: "t13", category: "Technical", question: "Explain the difference between var, let, and const in JavaScript.", hint: "Cover scoping, hoisting, and mutability." },
  { id: "t14", category: "Technical", question: "What is a Promise in JavaScript? How does async/await relate to it?", hint: "Compare with callbacks." },
  { id: "t15", category: "Technical", question: "What is Docker and why is it used?", hint: "Explain containers vs virtual machines." },
  { id: "t16", category: "Technical", question: "What is the difference between synchronous and asynchronous programming?", hint: "Explain with examples in JavaScript." },
{ id: "t17", category: "Technical", question: "What is middleware in Express.js?", hint: "Explain how it works in request-response cycle." },
{ id: "t18", category: "Technical", question: "What is CORS and why is it used?", hint: "Explain cross-origin requests and security." },
{ id: "t19", category: "Technical", question: "What is JWT authentication?", hint: "Explain token structure and usage." },
{ id: "t20", category: "Technical", question: "What is the difference between GET and POST requests?", hint: "Compare use cases and data handling." },

{ id: "t21", category: "Technical", question: "What is normalization in databases?", hint: "Explain different normal forms." },
{ id: "t22", category: "Technical", question: "What is indexing in databases?", hint: "Explain performance improvement." },
{ id: "t23", category: "Technical", question: "What is the difference between primary key and foreign key?", hint: "Explain with examples." },
{ id: "t24", category: "Technical", question: "What is ACID property in DBMS?", hint: "Explain all four properties." },
{ id: "t25", category: "Technical", question: "What is a transaction in DBMS?", hint: "Explain commit and rollback." },

{ id: "t26", category: "Technical", question: "What is Git and why is it used?", hint: "Explain version control basics." },
{ id: "t27", category: "Technical", question: "Difference between Git merge and rebase?", hint: "Explain history handling." },
{ id: "t28", category: "Technical", question: "What is branching in Git?", hint: "Explain feature branches." },
{ id: "t29", category: "Technical", question: "What is CI/CD?", hint: "Explain automation in deployment." },
{ id: "t30", category: "Technical", question: "What is version control system?", hint: "Explain centralized vs distributed." },

{ id: "t31", category: "Technical", question: "What is API and how does it work?", hint: "Explain request-response cycle." },
{ id: "t32", category: "Technical", question: "What is RESTful API design?", hint: "Explain principles like statelessness." },
{ id: "t33", category: "Technical", question: "What is rate limiting?", hint: "Explain API protection." },
{ id: "t34", category: "Technical", question: "What is caching?", hint: "Explain performance benefits." },
{ id: "t35", category: "Technical", question: "What is load balancing?", hint: "Explain traffic distribution." },

{ id: "t36", category: "Technical", question: "What is OOP (Object Oriented Programming)?", hint: "Explain principles like encapsulation, inheritance." },
{ id: "t37", category: "Technical", question: "What is polymorphism?", hint: "Explain with examples." },
{ id: "t38", category: "Technical", question: "What is abstraction?", hint: "Explain real-world example." },
{ id: "t39", category: "Technical", question: "What is inheritance?", hint: "Explain parent-child relationship." },
{ id: "t40", category: "Technical", question: "What is encapsulation?", hint: "Explain data hiding." },

{ id: "t41", category: "Technical", question: "What is recursion?", hint: "Explain with example." },
{ id: "t42", category: "Technical", question: "What is stack and queue?", hint: "Explain difference with examples." },
{ id: "t43", category: "Technical", question: "What is a linked list?", hint: "Explain types and uses." },
{ id: "t44", category: "Technical", question: "What is binary search?", hint: "Explain time complexity." },
{ id: "t45", category: "Technical", question: "What is hashing?", hint: "Explain hash tables." },

{ id: "t46", category: "Technical", question: "What is cloud computing?", hint: "Explain IaaS, PaaS, SaaS." },
{ id: "t47", category: "Technical", question: "What is serverless architecture?", hint: "Explain benefits and use cases." },
{ id: "t48", category: "Technical", question: "What is CDN?", hint: "Explain content delivery network." },
{ id: "t49", category: "Technical", question: "What is scalability?", hint: "Explain vertical vs horizontal scaling." },
{ id: "t50", category: "Technical", question: "What is fault tolerance?", hint: "Explain system reliability." },
];

const HR_QUESTIONS = [
  { id: "h1",  category: "HR", question: "Tell me about yourself and your professional background.", hint: "Focus on experience, skills, and what makes you unique." },
  { id: "h2",  category: "HR", question: "Why do you want to work at our company?", hint: "Show research about the company and align your goals." },
  { id: "h3",  category: "HR", question: "Describe a challenging project you worked on and how you overcame obstacles.", hint: "Use the STAR method: Situation, Task, Action, Result." },
  { id: "h4",  category: "HR", question: "Where do you see yourself in 5 years?", hint: "Align your goals with growth and the role." },
  { id: "h5",  category: "HR", question: "What is your greatest strength and how has it helped you professionally?", hint: "Give a concrete example." },
  { id: "h6",  category: "HR", question: "Describe a time you had a conflict with a teammate. How did you resolve it?", hint: "Show communication and problem-solving skills." },
  { id: "h7",  category: "HR", question: "Why are you leaving your current job?", hint: "Stay positive and focus on growth opportunities." },
  { id: "h8",  category: "HR", question: "How do you handle tight deadlines and pressure?", hint: "Give a real example with outcome." },
  { id: "h9",  category: "HR", question: "What motivates you at work?", hint: "Be genuine and connect it to the role." },
  { id: "h10", category: "HR", question: "Describe a time you showed leadership skills.", hint: "Use STAR method, even if not a formal leader." },
  { id: "h11", category: "HR", question: "How do you prioritize tasks when you have multiple deadlines?", hint: "Mention tools or frameworks you use." },
  { id: "h12", category: "HR", question: "Tell me about a time you failed. What did you learn?", hint: "Show self-awareness and growth mindset." },
  { id: "h13", category: "HR", question: "How do you keep yourself updated with the latest trends in your field?", hint: "Mention blogs, courses, communities." },
  { id: "h14", category: "HR", question: "What are your salary expectations?", hint: "Research market rate and give a range." },
  { id: "h15", category: "HR", question: "Do you prefer working independently or in a team? Why?", hint: "Show flexibility and give examples of both." },
  { id: "h16", category: "HR", question: "What are your weaknesses?", hint: "Be honest but show how you are improving." },
{ id: "h17", category: "HR", question: "Why should we hire you?", hint: "Highlight your unique skills and fit for the role." },
{ id: "h18", category: "HR", question: "Tell me about a time you handled criticism.", hint: "Show openness and learning attitude." },
{ id: "h19", category: "HR", question: "What are your career goals?", hint: "Align with company growth." },
{ id: "h20", category: "HR", question: "Describe your ideal work environment.", hint: "Match it with company culture." },

{ id: "h21", category: "HR", question: "How do you handle failure?", hint: "Focus on learning and improvement." },
{ id: "h22", category: "HR", question: "What makes you different from other candidates?", hint: "Highlight unique strengths." },
{ id: "h23", category: "HR", question: "Describe a time you went above and beyond at work.", hint: "Show initiative." },
{ id: "h24", category: "HR", question: "How do you deal with stress?", hint: "Mention practical techniques." },
{ id: "h25", category: "HR", question: "What is your biggest achievement?", hint: "Give measurable results." },

{ id: "h26", category: "HR", question: "How do you handle feedback?", hint: "Show willingness to improve." },
{ id: "h27", category: "HR", question: "Tell me about a time you worked under pressure.", hint: "Use real example." },
{ id: "h28", category: "HR", question: "How do you manage your time effectively?", hint: "Mention tools or methods." },
{ id: "h29", category: "HR", question: "What are your hobbies and interests?", hint: "Show personality and balance." },
{ id: "h30", category: "HR", question: "How do you handle repetitive tasks?", hint: "Show consistency and discipline." },

{ id: "h31", category: "HR", question: "Describe a time you made a mistake at work.", hint: "Focus on accountability and learning." },
{ id: "h32", category: "HR", question: "How do you adapt to change?", hint: "Give example of flexibility." },
{ id: "h33", category: "HR", question: "What do you know about our company?", hint: "Show research." },
{ id: "h34", category: "HR", question: "How do you handle conflicts in a team?", hint: "Show communication skills." },
{ id: "h35", category: "HR", question: "What motivates you to perform well?", hint: "Connect to role." },

{ id: "h36", category: "HR", question: "Describe a time you had to learn something quickly.", hint: "Show adaptability." },
{ id: "h37", category: "HR", question: "What do you expect from your manager?", hint: "Show professionalism." },
{ id: "h38", category: "HR", question: "How do you stay organized?", hint: "Mention tools or habits." },
{ id: "h39", category: "HR", question: "Tell me about a time you worked in a team.", hint: "Highlight collaboration." },
{ id: "h40", category: "HR", question: "How do you handle disagreements?", hint: "Show maturity." },

{ id: "h41", category: "HR", question: "What are your long-term career plans?", hint: "Align with growth." },
{ id: "h42", category: "HR", question: "Describe your communication style.", hint: "Show clarity and adaptability." },
{ id: "h43", category: "HR", question: "What challenges are you looking for in a new role?", hint: "Show growth mindset." },
{ id: "h44", category: "HR", question: "Tell me about a time you took initiative.", hint: "Show leadership." },
{ id: "h45", category: "HR", question: "How do you ensure quality in your work?", hint: "Mention attention to detail." },

{ id: "h46", category: "HR", question: "How do you handle multitasking?", hint: "Give practical example." },
{ id: "h47", category: "HR", question: "What is your work ethic?", hint: "Show discipline and consistency." },
{ id: "h48", category: "HR", question: "How do you deal with difficult clients or people?", hint: "Show patience and communication." },
{ id: "h49", category: "HR", question: "What do you like most about your previous job?", hint: "Stay positive." },
{ id: "h50", category: "HR", question: "Do you have any questions for us?", hint: "Ask thoughtful questions." },
];

// Pick N random questions from array
function pickRandom(arr, n) {
  const shuffled = [...arr].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, n);
}

const CATEGORY_STYLE = {
  Technical: { bg: "bg-blue-500/20",   text: "text-blue-300",   border: "border-blue-500/30",   icon: Code2  },
  HR:        { bg: "bg-pink-500/20",   text: "text-pink-300",   border: "border-pink-500/30",   icon: Users  },
};

function fmt(s) {
  return `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`;
}

function useTimer(seconds, running) {
  const [timeLeft, setTimeLeft] = useState(seconds);
  useEffect(() => { setTimeLeft(seconds); }, [seconds]);
  useEffect(() => {
    if (!running || timeLeft <= 0) return;
    const id = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearInterval(id);
  }, [running, timeLeft]);
  return timeLeft;
}

// ══════════════════════════════════════════════════════════════
//  SECTION SELECTOR SCREEN
// ══════════════════════════════════════════════════════════════
function SectionSelector({ onSelect }) {
  const sections = [
    {
      key: "technical",
      label: "Technical Interview",
      icon: Code2,
      desc: "DSA, System Design, Frameworks, Databases & more",
      count: "5 random questions from 15+",
      color: "from-blue-600 to-cyan-600",
      border: "border-blue-500/30",
      bg: "bg-blue-500/10",
      hover: "hover:border-blue-400/60 hover:bg-blue-500/15",
    },
    {
      key: "hr",
      label: "HR Interview",
      icon: Users,
      desc: "Behavioural, Situational, Career Goals & Culture Fit",
      count: "5 random questions from 15+",
      color: "from-pink-600 to-rose-600",
      border: "border-pink-500/30",
      bg: "bg-pink-500/10",
      hover: "hover:border-pink-400/60 hover:bg-pink-500/15",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4"
      style={{ background: "linear-gradient(135deg, #0a0a1a 0%, #0f0a2e 50%, #0a0a1a 100%)" }}>

      {/* Header */}
      <div className="text-center mb-10">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center mx-auto mb-4 shadow-xl shadow-violet-500/30">
          <Brain size={30} className="text-white" />
        </div>
        <h1 className="text-3xl md:text-4xl font-bold text-white mb-2 tracking-tight">
          Choose Interview Type
        </h1>
        <p className="text-white/40 text-sm">Select a section to begin your mock interview</p>
      </div>

      {/* Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 w-full max-w-2xl">
        {sections.map(({ key, label, icon: Icon, desc, count, color, border, bg, hover }) => (
          <button
            key={key}
            onClick={() => onSelect(key)}
            className={`group relative text-left rounded-3xl border p-7 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl ${border} ${bg} ${hover}`}
            style={{ backdropFilter: "blur(16px)" }}
          >
            {/* Icon */}
            <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${color} flex items-center justify-center mb-5 shadow-lg`}>
              <Icon size={22} className="text-white" />
            </div>

            <h3 className="text-white text-lg font-bold mb-2">{label}</h3>
            <p className="text-white/40 text-sm leading-relaxed mb-4">{desc}</p>

            <div className="flex items-center justify-between">
              <span className="text-white/25 text-xs bg-white/5 border border-white/10 px-3 py-1 rounded-full">
                {count}
              </span>
              <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${color} flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow`}>
                <ArrowRight size={14} className="text-white" />
              </div>
            </div>
          </button>
        ))}
      </div>

      <p className="text-white/20 text-xs mt-8">Questions are randomly selected each time</p>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
//  MAIN INTERVIEW PAGE
// ══════════════════════════════════════════════════════════════
export default function InterviewPage() {
  const navigate = useNavigate();
  const [section,     setSection]     = useState(null);   // null | "technical" | "hr"
  const [questions,   setQuestions]   = useState([]);
  const [current,     setCurrent]     = useState(0);
  const [answers,     setAnswers]     = useState([]);
  const [isListening, setIsListening] = useState(false);
  const [micError,    setMicError]    = useState("");
  const [transcript,  setTranscript]  = useState("");
  const [submitted,   setSubmitted]   = useState(false);
  const [timerRunning,setTimerRunning]= useState(true);
  const [showHint,    setShowHint]    = useState(false);
  const recognitionRef = useRef(null);

  const q   = questions[current];
  const cat = q ? CATEGORY_STYLE[q.category] : null;
  const timeLeft = useTimer(150, timerRunning && !submitted && !!q);
  const progress = questions.length ? ((current + 1) / questions.length) * 100 : 0;

  // Build question set when section chosen
  const handleSelectSection = (key) => {
    const pool = key === "technical" ? TECHNICAL_QUESTIONS : HR_QUESTIONS;
    const picked = pickRandom(pool, 5);
    setSection(key);
    setQuestions(picked);
    setAnswers(Array(5).fill(""));
  };

  // Speech recognition
  useEffect(() => {
    if (!questions.length) return;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;
    const rec = new SR();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = "en-US";

    rec.onresult = (e) => {
      let interim = "", final = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript;
        if (e.results[i].isFinal) final += t;
        else interim += t;
      }
      setTranscript(interim);
      if (final) {
        setAnswers((prev) => {
          const copy = [...prev];
          copy[current] = (copy[current] + " " + final).trimStart();
          return copy;
        });
      }
    };
    rec.onerror = (e) => {
      setMicError(e.error === "not-allowed"
        ? "Microphone permission denied."
        : "Speech recognition error. Try again.");
      setIsListening(false);
    };
    rec.onend = () => { if (isListening) rec.start(); };
    recognitionRef.current = rec;
    return () => { rec.abort(); };
  }, [current, questions]);

  const toggleMic = () => {
    setMicError("");
    if (!recognitionRef.current) { setMicError("Speech recognition not supported. Use Chrome."); return; }
    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
      setTranscript("");
    } else {
      try { recognitionRef.current.start(); setIsListening(true); }
      catch { setMicError("Could not start microphone."); }
    }
  };

  const stopMic = () => {
    if (isListening) { recognitionRef.current?.stop(); setIsListening(false); setTranscript(""); }
  };

  const handleNext = () => {
    stopMic(); setShowHint(false);
    if (current < questions.length - 1) { setCurrent((c) => c + 1); setTimerRunning(true); }
  };

  const handleSubmit = () => {
    stopMic(); setSubmitted(true); setTimerRunning(false);
    // Calculate total duration: 5 questions × 150s each, minus time remaining on last question
    const totalDuration = (questions.length - 1) * 150 + (150 - timeLeft);
    navigate("/evaluation", {
      state: {
        questions: questions.map((q) => q.question),
        answers,
        role: section,
        interviewDuration: totalDuration,
      },
    });
  };

  // ── Section selector ──
  if (!section) return <SectionSelector onSelect={handleSelectSection} />;

  // ── Submitted ──
  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center"
        style={{ background: "linear-gradient(135deg, #0a0a1a 0%, #0f0a2e 50%, #0a0a1a 100%)" }}>
        <div className="bg-white/5 border border-white/10 rounded-3xl p-10 max-w-md w-full text-center">
          <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center mx-auto mb-4">
            <CheckCircle size={32} className="text-emerald-400" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Submitted!</h2>
          <p className="text-white/40 text-sm">Redirecting to evaluation…</p>
        </div>
      </div>
    );
  }

  if (!q) return null;

  // ── Interview UI ──
  return (
    <div className="min-h-screen flex flex-col"
      style={{ background: "linear-gradient(135deg, #0a0a1a 0%, #0f0a2e 50%, #0a0a1a 100%)" }}>

      {/* Top bar */}
      <header className="flex items-center justify-between px-4 md:px-6 py-4 border-b border-white/10 bg-white/5 backdrop-blur-xl flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
            <Brain size={16} className="text-white" />
          </div>
          <div>
            <span className="text-white font-bold text-sm">AI Interview Simulator</span>
            <span className={`ml-2 text-xs px-2 py-0.5 rounded-full border ${cat.bg} ${cat.text} ${cat.border}`}>
              {section === "technical" ? "Technical" : "HR"} Round
            </span>
          </div>
        </div>

        {/* Progress pills */}
        <div className="flex items-center gap-1.5">
          {questions.map((_, i) => (
            <div key={i} className={`h-1.5 rounded-full transition-all duration-300 ${
              i < current ? "w-6 bg-violet-500" : i === current ? "w-8 bg-violet-400" : "w-4 bg-white/20"
            }`} />
          ))}
        </div>

        {/* Timer */}
        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-sm font-mono font-semibold ${
          timeLeft <= 30 ? "bg-red-500/20 border-red-500/40 text-red-300" : "bg-white/10 border-white/20 text-white/70"
        }`}>
          <Clock size={13} /> {fmt(timeLeft)}
        </div>
      </header>

      {/* Progress bar */}
      <div className="h-0.5 bg-white/10">
        <div className="h-full bg-gradient-to-r from-violet-600 to-purple-500 transition-all duration-500"
          style={{ width: `${progress}%` }} />
      </div>

      {/* Main */}
      <main className="flex-1 flex flex-col items-center p-4 md:p-8 gap-5 max-w-3xl mx-auto w-full">

        {/* Question card */}
        <div className="w-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-8">
          <div className="flex items-center justify-between mb-5 flex-wrap gap-2">
            <span className={`text-xs font-semibold px-3 py-1 rounded-full border ${cat.bg} ${cat.text} ${cat.border}`}>
              {q.category}
            </span>
            <span className="text-white/30 text-xs">Q{current + 1} of {questions.length}</span>
          </div>

          <div className="flex items-start gap-3 mb-4">
            <div className="w-8 h-8 rounded-xl bg-violet-500/20 border border-violet-500/30 flex items-center justify-center flex-shrink-0 mt-0.5">
              <Volume2 size={15} className="text-violet-400" />
            </div>
            <h2 className="text-white text-lg md:text-xl font-semibold leading-relaxed">{q.question}</h2>
          </div>

          <button onClick={() => setShowHint((h) => !h)}
            className="text-xs text-violet-400/60 hover:text-violet-300 transition-colors underline underline-offset-2">
            {showHint ? "Hide hint" : "Show hint"}
          </button>
          {showHint && (
            <div className="mt-2 bg-violet-500/10 border border-violet-500/20 rounded-xl px-4 py-2.5">
              <p className="text-violet-300/80 text-sm">💡 {q.hint}</p>
            </div>
          )}
        </div>

        {/* Answer card */}
        <div className="w-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6">
          <div className="flex items-center justify-between mb-3">
            <p className="text-white/30 text-xs uppercase tracking-widest">Your Answer</p>
            <span className="text-white/20 text-xs">
              {answers[current]?.trim().split(/\s+/).filter(Boolean).length || 0} words
            </span>
          </div>

          <textarea
            value={answers[current] || ""}
            onChange={(e) => {
              const copy = [...answers];
              copy[current] = e.target.value;
              setAnswers(copy);
            }}
            placeholder="Type your answer or use the microphone…"
            rows={6}
            className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-white/90 placeholder-white/20 text-sm leading-relaxed resize-none focus:outline-none focus:border-violet-500/50 transition-all"
          />

          {isListening && transcript && (
            <div className="mt-2 px-3 py-2 bg-violet-500/10 border border-violet-500/20 rounded-xl">
              <p className="text-violet-300/70 text-xs italic">🎙 {transcript}</p>
            </div>
          )}
          {micError && (
            <div className="mt-2 px-3 py-2 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-2">
              <AlertCircle size={13} className="text-red-400" />
              <p className="text-red-300/80 text-xs">{micError}</p>
            </div>
          )}

          {/* Controls */}
          <div className="flex items-center gap-3 mt-4 flex-wrap">
            <button onClick={toggleMic}
              className={`relative flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all active:scale-95 ${
                isListening
                  ? "bg-red-500/20 border border-red-500/40 text-red-300 hover:bg-red-500/30"
                  : "bg-violet-500/20 border border-violet-500/40 text-violet-300 hover:bg-violet-500/30"
              }`}>
              {isListening && <span className="absolute inset-0 rounded-xl border border-red-400/60 animate-ping opacity-40" />}
              {isListening ? <><MicOff size={15} /> Stop</> : <><Mic size={15} /> Record</>}
            </button>

            {isListening && (
              <div className="flex items-center gap-2 px-3 py-1.5 bg-red-500/10 border border-red-500/20 rounded-full">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-red-400" />
                </span>
                <span className="text-red-300 text-xs font-medium">Listening…</span>
              </div>
            )}

            <div className="flex-1" />

            {current < questions.length - 1 ? (
              <button onClick={handleNext}
                className="flex items-center gap-2 px-5 py-2.5 bg-white/10 hover:bg-white/15 border border-white/20 text-white/70 hover:text-white rounded-xl text-sm font-semibold transition-all active:scale-95">
                Next <ChevronRight size={15} />
              </button>
            ) : (
              <button onClick={handleSubmit}
                className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white rounded-xl text-sm font-semibold shadow-lg shadow-violet-500/30 transition-all hover:-translate-y-0.5 active:scale-95">
                <Send size={15} /> Submit
              </button>
            )}
          </div>
        </div>

        {/* Question dots */}
        <div className="flex items-center gap-2 flex-wrap justify-center">
          {questions.map((_, i) => (
            <button key={i} onClick={() => { stopMic(); setShowHint(false); setCurrent(i); }}
              className={`w-8 h-8 rounded-full text-xs font-bold border transition-all ${
                i === current
                  ? "bg-violet-600 border-violet-400 text-white scale-110"
                  : answers[i]?.trim()
                  ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-300"
                  : "bg-white/5 border-white/20 text-white/40 hover:bg-white/10"
              }`}>
              {i + 1}
            </button>
          ))}
        </div>

      </main>
    </div>
  );
}
