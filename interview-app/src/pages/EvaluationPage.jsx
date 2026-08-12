// ─────────────────────────────────────────────────────────────
// FILE: src/pages/EvaluationPage.jsx
// Evaluation with ideal answers + full Firestore session save
// ─────────────────────────────────────────────────────────────
import { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../firebase";
import { saveInterviewSession } from "../firestoreService";
import {
  Brain, TrendingUp, AlertTriangle, CheckCircle,
  ChevronDown, ChevronUp, LayoutDashboard, RotateCcw,
  Loader2, Award, MessageSquare, Lightbulb, Target,
  Save, Sparkles, Clock,
} from "lucide-react";

// ── Score helpers ─────────────────────────────────────────────
function scoreColor(score) {
  if (score >= 8) return { text: "text-emerald-400", bg: "bg-emerald-500/15", border: "border-emerald-500/25", bar: "from-emerald-500 to-teal-400" };
  if (score >= 6) return { text: "text-amber-400",   bg: "bg-amber-500/15",   border: "border-amber-500/25",   bar: "from-amber-500 to-yellow-400" };
  return               { text: "text-rose-400",       bg: "bg-rose-500/15",    border: "border-rose-500/25",    bar: "from-rose-500 to-red-400" };
}

function scoreLabel(score) {
  if (score >= 9) return "Excellent 🏆";
  if (score >= 7) return "Good 👍";
  if (score >= 5) return "Average 📈";
  return "Needs Work 💪";
}

// ── Result Card ────────────────────────────────────────────────
function ResultCard({ question, answer, evaluation, index, isLoading, error }) {
  const [open, setOpen] = useState(index === 0);
  const c = evaluation ? scoreColor(evaluation.score) : null;

  return (
    <div
      className="border border-white/8 rounded-2xl overflow-hidden transition-all duration-200"
      style={{ background: "rgba(10,8,28,0.7)", backdropFilter: "blur(16px)" }}
    >
      {/* Header */}
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-5 py-4 hover:bg-white/4 transition-colors"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-7 h-7 rounded-full bg-violet-500/15 border border-violet-500/25 flex items-center justify-center flex-shrink-0">
            <span className="text-violet-300 text-xs font-bold">Q{index + 1}</span>
          </div>
          <p className="text-white/75 text-sm font-medium text-left truncate">{question}</p>
        </div>
        <div className="flex items-center gap-3 ml-3 flex-shrink-0">
          {isLoading && <Loader2 size={15} className="text-cyan-400 animate-spin" />}
          {evaluation && (
            <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${c.bg} ${c.text} ${c.border}`}>
              {evaluation.score}/10
            </span>
          )}
          {error && <AlertTriangle size={15} className="text-red-400" />}
          {open ? <ChevronUp size={16} className="text-white/30" /> : <ChevronDown size={16} className="text-white/30" />}
        </div>
      </button>

      {open && (
        <div className="px-5 pb-5 border-t border-white/6 pt-4 space-y-4">

          {/* Your Answer */}
          <div>
            <p className="text-white/25 text-xs uppercase tracking-widest mb-2 flex items-center gap-1.5">
              <MessageSquare size={11} className="text-cyan-400" /> Your Answer
            </p>
            <div
              className="rounded-xl px-4 py-3 border border-white/8"
              style={{ background: "rgba(255,255,255,0.04)" }}
            >
              <p className="text-white/55 text-sm leading-relaxed">
                {answer?.trim() || <span className="italic text-white/25">No answer provided</span>}
              </p>
            </div>
          </div>

          {isLoading && (
            <div className="flex items-center gap-3 py-4">
              <Loader2 size={18} className="text-cyan-400 animate-spin flex-shrink-0" />
              <p className="text-cyan-300/60 text-sm">AI is analyzing your answer…</p>
            </div>
          )}

          {error && (
            <div className="bg-red-500/8 border border-red-500/20 rounded-xl px-4 py-3">
              <p className="text-red-300 text-sm">{error}</p>
            </div>
          )}

          {evaluation && (
            <div className="space-y-4">

              {/* Score bar */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-white/25 text-xs uppercase tracking-widest flex items-center gap-1.5">
                    <Target size={11} className="text-fuchsia-400" /> Score
                  </p>
                  <span className={`text-sm font-bold ${c.text}`}>
                    {scoreLabel(evaluation.score)} — {evaluation.score}/10
                  </span>
                </div>
                <div className="h-2 bg-white/8 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${c.bar} transition-all duration-700`}
                    style={{ width: `${(evaluation.score / 10) * 100}%` }}
                  />
                </div>
              </div>

              {/* AI Feedback summary */}
              {evaluation.feedback && (
                <div>
                  <p className="text-white/25 text-xs uppercase tracking-widest mb-2 flex items-center gap-1.5">
                    <Brain size={11} className="text-violet-400" /> AI Feedback
                  </p>
                  <div className="rounded-xl px-4 py-3 border border-violet-500/20" style={{ background: "rgba(139,92,246,0.06)" }}>
                    <p className="text-violet-200/75 text-sm leading-relaxed">{evaluation.feedback}</p>
                  </div>
                </div>
              )}

              {/* Strengths */}
              {evaluation.strengths?.length > 0 && (
                <div>
                  <p className="text-white/25 text-xs uppercase tracking-widest mb-2 flex items-center gap-1.5">
                    <CheckCircle size={11} className="text-emerald-400" /> Strengths
                  </p>
                  <ul className="space-y-2">
                    {evaluation.strengths.map((s, i) => (
                      <li key={i} className="flex items-start gap-2.5 bg-emerald-500/8 border border-emerald-500/15 rounded-xl px-3 py-2.5">
                        <CheckCircle size={13} className="text-emerald-400 flex-shrink-0 mt-0.5" />
                        <p className="text-emerald-300/75 text-sm leading-relaxed">{s}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Improvements */}
              {evaluation.improvements?.length > 0 && (
                <div>
                  <p className="text-white/25 text-xs uppercase tracking-widest mb-2 flex items-center gap-1.5">
                    <TrendingUp size={11} className="text-amber-400" /> Areas to Improve
                  </p>
                  <ul className="space-y-2">
                    {evaluation.improvements.map((s, i) => (
                      <li key={i} className="flex items-start gap-2.5 bg-amber-500/8 border border-amber-500/15 rounded-xl px-3 py-2.5">
                        <AlertTriangle size={13} className="text-amber-400 flex-shrink-0 mt-0.5" />
                        <p className="text-amber-300/75 text-sm leading-relaxed">{s}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Ideal Answer */}
              {evaluation.idealAnswer && (
                <div>
                  <p className="text-white/25 text-xs uppercase tracking-widest mb-2 flex items-center gap-1.5">
                    <Sparkles size={11} className="text-cyan-400" /> Ideal Answer
                  </p>
                  <div
                    className="rounded-xl px-4 py-4 border border-cyan-500/20 relative overflow-hidden"
                    style={{ background: "linear-gradient(135deg, rgba(8,145,178,0.10), rgba(139,92,246,0.08))" }}
                  >
                    <div
                      className="absolute top-0 left-0 right-0 h-px"
                      style={{ background: "linear-gradient(90deg, transparent, #22d3ee, transparent)" }}
                    />
                    <p className="text-cyan-100/80 text-sm leading-relaxed">{evaluation.idealAnswer}</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
//  MAIN EvaluationPage
// ══════════════════════════════════════════════════════════════
export default function EvaluationPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { questions = [], answers = [], role = "technical", interviewDuration = 0 } = location.state || {};

  const [evaluations, setEvaluations] = useState([]);
  const [loadingIdx, setLoadingIdx] = useState(new Set());
  const [errors, setErrors] = useState({});
  const [allDone, setAllDone] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState("");
  const savedRef = useRef(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setCurrentUser(u));
    return () => unsub();
  }, []);

  // Evaluate all answers sequentially
  useEffect(() => {
    if (!questions.length) return;
    setEvaluations(Array(questions.length).fill(null));

    const evaluate = async (index) => {
      const question = questions[index];
      const answer = answers[index] || "";

      if (!answer.trim()) {
        setEvaluations((prev) => {
          const copy = [...prev];
          copy[index] = { score: 0, strengths: [], improvements: ["No answer was provided."], idealAnswer: "", feedback: "No response given." };
          return copy;
        });
        return;
      }

      setLoadingIdx((prev) => new Set([...prev, index]));

      try {
        const res = await fetch("http://localhost:3001/evaluate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ question, answer }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const evaluation = await res.json();
        setEvaluations((prev) => {
          const copy = [...prev];
          copy[index] = evaluation;
          return copy;
        });
      } catch {
        setErrors((prev) => ({ ...prev, [index]: "Failed to evaluate. Please check your connection." }));
        setEvaluations((prev) => {
          const copy = [...prev];
          copy[index] = { score: 0, strengths: [], improvements: [], idealAnswer: "", feedback: "Evaluation failed." };
          return copy;
        });
      } finally {
        setLoadingIdx((prev) => {
          const next = new Set(prev);
          next.delete(index);
          return next;
        });
      }
    };

    (async () => {
      for (let i = 0; i < questions.length; i++) await evaluate(i);
      setAllDone(true);
    })();
  }, []); // eslint-disable-line

  // Auto-save full session to Firestore once all evaluations are done
  useEffect(() => {
    if (!allDone || !currentUser || savedRef.current) return;
    savedRef.current = true;

    const saveSession = async () => {
      setSaving(true);
      setSaveError("");
      try {
        // Derive tech stack tags from questions (simple keyword match)
        const techKeywords = ["React", "JavaScript", "Node", "Python", "SQL", "CSS", "API", "Docker", "Git", "REST", "GraphQL", "TypeScript"];
        const techStack = techKeywords.filter((kw) =>
          questions.some((q) => q.toLowerCase().includes(kw.toLowerCase()))
        );

        await saveInterviewSession({
          userId: currentUser.uid,
          userName: currentUser.displayName || currentUser.email?.split("@")[0] || "Anonymous",
          role,
          techStack,
          evaluations,
          questions,
          answers,
          interviewDuration,
        });
        setSaved(true);
      } catch (err) {
        console.error("Save error:", err);
        setSaveError("Could not save results. Please try again.");
        savedRef.current = false;
      } finally {
        setSaving(false);
      }
    };

    saveSession();
  }, [allDone, currentUser]); // eslint-disable-line

  const validEvals = evaluations.filter(Boolean);
  const overallScore =
    validEvals.length
      ? Math.round((validEvals.reduce((s, e) => s + (e.score ?? 0), 0) / validEvals.length) * 10) / 10
      : null;
  const oc = overallScore !== null ? scoreColor(overallScore) : null;

  if (!questions.length) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ background: "linear-gradient(135deg, #060412 0%, #0a0820 50%, #060412 100%)" }}
      >
        <div className="text-center">
          <p className="text-white/40 mb-4">No interview data found.</p>
          <button onClick={() => navigate("/dashboard")} className="text-cyan-400 underline">
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: "linear-gradient(135deg, #060412 0%, #0a0820 50%, #060412 100%)" }}
    >
      {/* Header */}
      <header
        className="flex items-center justify-between px-6 py-4 border-b border-white/6 flex-wrap gap-2 sticky top-0 z-10"
        style={{ background: "rgba(6,4,18,0.90)", backdropFilter: "blur(20px)" }}
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center">
            <Brain size={16} className="text-white" />
          </div>
          <div>
            <span className="text-white font-bold text-sm">AI Evaluation Report</span>
            <p className="text-white/30 text-[10px] capitalize">{role} Interview · {questions.length} questions</p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {!allDone && (
            <span className="flex items-center gap-2 text-cyan-300/60 text-xs px-3 py-1.5 bg-cyan-500/8 border border-cyan-500/15 rounded-full">
              <Loader2 size={12} className="animate-spin" /> Analyzing {validEvals.length}/{questions.length}
            </span>
          )}
          {allDone && !saving && !saved && (
            <span className="flex items-center gap-2 text-emerald-300/60 text-xs px-3 py-1.5 bg-emerald-500/8 border border-emerald-500/15 rounded-full">
              <CheckCircle size={12} /> Analysis complete
            </span>
          )}
          {saving && (
            <span className="flex items-center gap-2 text-violet-300/60 text-xs px-3 py-1.5 bg-violet-500/8 border border-violet-500/15 rounded-full">
              <Loader2 size={12} className="animate-spin" /> Saving to history…
            </span>
          )}
          {saved && (
            <span className="flex items-center gap-2 text-emerald-300/60 text-xs px-3 py-1.5 bg-emerald-500/8 border border-emerald-500/15 rounded-full">
              <Save size={12} /> Saved to history ✓
            </span>
          )}
          {saveError && (
            <span className="flex items-center gap-2 text-red-300/60 text-xs px-3 py-1.5 bg-red-500/8 border border-red-500/15 rounded-full">
              <AlertTriangle size={12} /> {saveError}
            </span>
          )}
        </div>
      </header>

      <main className="flex-1 max-w-3xl mx-auto w-full p-4 md:p-8 space-y-6">

        {/* Overall Score Card */}
        {overallScore !== null && (
          <div
            className="relative border border-white/8 rounded-3xl p-6 md:p-8 overflow-hidden"
            style={{ background: "linear-gradient(135deg, rgba(10,8,28,0.9), rgba(20,10,40,0.9))", backdropFilter: "blur(20px)" }}
          >
            <div
              className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-px"
              style={{ background: "linear-gradient(90deg, transparent, #22d3ee, transparent)" }}
            />

            <div className="flex flex-col sm:flex-row items-center gap-6">
              {/* Score circle */}
              <div
                className={`w-28 h-28 rounded-full border-2 ${oc.border} flex flex-col items-center justify-center flex-shrink-0 ${oc.bg}`}
              >
                <span className={`text-3xl font-bold ${oc.text}`}>{overallScore}</span>
                <span className="text-white/25 text-xs">out of 10</span>
              </div>

              <div className="text-center sm:text-left flex-1">
                <div className="flex items-center gap-2 justify-center sm:justify-start mb-1">
                  <Award size={18} className={oc.text} />
                  <h2 className="text-white text-xl font-bold">{scoreLabel(overallScore)} Performance</h2>
                </div>
                <p className="text-white/30 text-sm mb-4">Based on {validEvals.length} evaluated answer{validEvals.length !== 1 ? "s" : ""}</p>

                {/* Per-question mini bars */}
                <div className="flex items-end gap-1.5 flex-wrap justify-center sm:justify-start">
                  {evaluations.map((e, i) => (
                    <div key={i} className="flex flex-col items-center gap-1">
                      <div className="h-10 w-4 bg-white/8 rounded-lg overflow-hidden flex items-end">
                        {e ? (
                          <div
                            className={`w-full rounded-lg bg-gradient-to-t ${scoreColor(e.score).bar} transition-all duration-700`}
                            style={{ height: `${(e.score / 10) * 100}%` }}
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Loader2 size={10} className="text-white/20 animate-spin" />
                          </div>
                        )}
                      </div>
                      <span className="text-white/20 text-[9px]">Q{i + 1}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Duration */}
            {interviewDuration > 0 && (
              <div className="mt-4 flex items-center gap-2 text-white/25 text-xs">
                <Clock size={11} />
                Duration: {Math.floor(interviewDuration / 60)}m {interviewDuration % 60}s
              </div>
            )}
          </div>
        )}

        {/* Result Cards */}
        <div className="space-y-3">
          {questions.map((q, i) => (
            <ResultCard
              key={i}
              index={i}
              question={q}
              answer={answers[i]}
              evaluation={evaluations[i]}
              isLoading={loadingIdx.has(i)}
              error={errors[i]}
            />
          ))}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 pb-8">
          <button
            onClick={() => navigate("/interview")}
            className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-white/8 hover:bg-white/12 border border-white/12 text-white/60 hover:text-white rounded-xl text-sm font-semibold transition-all active:scale-95"
          >
            <RotateCcw size={15} /> Retake Interview
          </button>
          <button
            onClick={() => navigate("/dashboard")}
            className="flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-white text-sm font-semibold shadow-lg shadow-cyan-500/20 transition-all hover:-translate-y-0.5 active:scale-95"
            style={{ background: "linear-gradient(135deg, #7c3aed, #0891b2)" }}
          >
            <LayoutDashboard size={15} /> Back to Dashboard
          </button>
        </div>
      </main>
    </div>
  );
}
