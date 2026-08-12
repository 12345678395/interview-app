// ─────────────────────────────────────────────────────────────
// FILE: src/pages/HistoryPage.jsx
// Real interview history with full session data
// ─────────────────────────────────────────────────────────────
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../firebase";
import { useInterviews } from "../hooks/useInterviews";
import {
  Brain, Clock, Star, X,
  CheckCircle, AlertTriangle, ArrowLeft,
  Loader2, FileText, TrendingUp, Award, Calendar,
  MessageSquare, Target, Zap, Code2, Users,
  ChevronDown, ChevronUp, Lightbulb,
} from "lucide-react";

// ── Helpers ───────────────────────────────────────────────────
function scoreStyle(score) {
  if (score >= 8) return { text: "text-emerald-400", bg: "bg-emerald-500/20", border: "border-emerald-500/40", bar: "from-emerald-500 to-teal-400" };
  if (score >= 5) return { text: "text-amber-400",   bg: "bg-amber-500/20",   border: "border-amber-500/40",   bar: "from-amber-500 to-yellow-400" };
  return               { text: "text-rose-400",      bg: "bg-rose-500/20",    border: "border-rose-500/40",    bar: "from-rose-500 to-pink-400" };
}

function scoreLabel(score) {
  if (score >= 9) return "Excellent";
  if (score >= 7) return "Good";
  if (score >= 5) return "Average";
  return "Needs Work";
}

// ── Detail Modal ──────────────────────────────────────────────
function DetailModal({ session, onClose }) {
  if (!session) return null;
  const s = scoreStyle(session.score ?? 0);
  const pct = Math.round((session.score ?? 0) * 10);
  const [openQ, setOpenQ] = useState(null);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.80)", backdropFilter: "blur(6px)" }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-3xl border border-white/10 shadow-2xl"
        style={{ background: "linear-gradient(145deg, #0e0c22, #0a0818)", backdropFilter: "blur(24px)" }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-white/10 sticky top-0 z-10" style={{ background: "rgba(10,8,24,0.95)" }}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-violet-500/20 border border-violet-500/30 flex items-center justify-center">
              <FileText size={16} className="text-violet-300" />
            </div>
            <div>
              <h3 className="text-white font-bold text-base capitalize">{session.role || "Interview"} Session</h3>
              <p className="text-white/30 text-xs flex items-center gap-1">
                <Calendar size={10} /> {session.createdAtFormatted}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className={`text-sm font-bold px-3 py-1.5 rounded-full border ${s.bg} ${s.text} ${s.border}`}>
              {pct}% · {scoreLabel(session.score ?? 0)}
            </span>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
            >
              <X size={15} className="text-white/70" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="px-6 py-5 space-y-5">

          {/* Meta row */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-white/4 border border-white/8 rounded-xl p-3 text-center">
              <p className={`text-lg font-bold ${s.text}`}>{pct}%</p>
              <p className="text-white/30 text-xs">Score</p>
            </div>
            <div className="bg-white/4 border border-white/8 rounded-xl p-3 text-center">
              <p className="text-lg font-bold text-violet-300 capitalize">{session.role || "N/A"}</p>
              <p className="text-white/30 text-xs">Category</p>
            </div>
            <div className="bg-white/4 border border-white/8 rounded-xl p-3 text-center">
              <p className="text-lg font-bold text-cyan-300">{session.questionWiseEvaluation?.length ?? 0}</p>
              <p className="text-white/30 text-xs">Questions</p>
            </div>
          </div>

          {/* Feedback */}
          {session.feedback && (
            <div className="bg-cyan-500/8 border border-cyan-500/20 rounded-xl px-4 py-3">
              <p className="text-white/30 text-xs uppercase tracking-widest mb-1 flex items-center gap-1">
                <MessageSquare size={10} className="text-cyan-400" /> Feedback Summary
              </p>
              <p className="text-cyan-100/80 text-sm">{session.feedback}</p>
            </div>
          )}

          {/* Score bar */}
          <div>
            <div className="flex justify-between mb-2">
              <span className="text-white/30 text-xs uppercase tracking-widest">Overall Score</span>
              <span className={`text-xs font-bold ${s.text}`}>{pct}%</span>
            </div>
            <div className="h-2 bg-white/10 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full bg-gradient-to-r ${s.bar} transition-all duration-700`}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          {/* Strengths */}
          {session.strengths?.length > 0 && (
            <div>
              <p className="text-white/30 text-xs uppercase tracking-widest mb-2 flex items-center gap-1.5">
                <CheckCircle size={10} className="text-emerald-400" /> Strengths
              </p>
              <ul className="space-y-1.5">
                {session.strengths.map((str, i) => (
                  <li key={i} className="flex items-start gap-2.5 bg-emerald-500/8 border border-emerald-500/15 rounded-xl px-3 py-2">
                    <CheckCircle size={12} className="text-emerald-400 flex-shrink-0 mt-0.5" />
                    <p className="text-emerald-300/80 text-xs leading-relaxed">{str}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Weaknesses */}
          {session.weaknesses?.length > 0 && (
            <div>
              <p className="text-white/30 text-xs uppercase tracking-widest mb-2 flex items-center gap-1.5">
                <TrendingUp size={10} className="text-amber-400" /> Areas to Improve
              </p>
              <ul className="space-y-1.5">
                {session.weaknesses.map((w, i) => (
                  <li key={i} className="flex items-start gap-2.5 bg-amber-500/8 border border-amber-500/15 rounded-xl px-3 py-2">
                    <AlertTriangle size={12} className="text-amber-400 flex-shrink-0 mt-0.5" />
                    <p className="text-amber-300/80 text-xs leading-relaxed">{w}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Question-wise breakdown */}
          {session.questionWiseEvaluation?.length > 0 && (
            <div>
              <p className="text-white/30 text-xs uppercase tracking-widest mb-3">Question Breakdown</p>
              <div className="space-y-2">
                {session.questionWiseEvaluation.map((item, i) => {
                  const qs = scoreStyle(item.score ?? 0);
                  const idealAnswer = session.idealAnswers?.[i]?.idealAnswer ?? "";
                  const isOpen = openQ === i;
                  return (
                    <div key={i} className="border border-white/8 rounded-xl overflow-hidden">
                      <button
                        onClick={() => setOpenQ(isOpen ? null : i)}
                        className="w-full flex items-center justify-between px-4 py-3 hover:bg-white/4 transition-colors"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-violet-300 text-xs font-bold w-6 flex-shrink-0">Q{i + 1}</span>
                          <p className="text-white/65 text-xs text-left truncate">{item.question}</p>
                        </div>
                        <div className="flex items-center gap-2 ml-2 flex-shrink-0">
                          <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${qs.bg} ${qs.text} ${qs.border}`}>
                            {item.score ?? 0}/10
                          </span>
                          {isOpen ? <ChevronUp size={13} className="text-white/30" /> : <ChevronDown size={13} className="text-white/30" />}
                        </div>
                      </button>
                      {isOpen && (
                        <div className="px-4 pb-4 space-y-3 border-t border-white/6 pt-3">
                          {/* Answer */}
                          <div>
                            <p className="text-white/25 text-xs mb-1 flex items-center gap-1"><MessageSquare size={9} /> Your Answer</p>
                            <p className="text-white/50 text-xs bg-white/4 rounded-lg px-3 py-2 border border-white/6 leading-relaxed">
                              {item.answer?.trim() || <span className="italic text-white/25">No answer provided</span>}
                            </p>
                          </div>
                          {/* Ideal Answer */}
                          {idealAnswer && (
                            <div>
                              <p className="text-white/25 text-xs mb-1 flex items-center gap-1"><Lightbulb size={9} className="text-cyan-400" /> Ideal Answer</p>
                              <p className="text-cyan-100/70 text-xs rounded-lg px-3 py-2 leading-relaxed"
                                style={{ background: "rgba(8,145,178,0.08)", border: "1px solid rgba(34,211,238,0.15)" }}>
                                {idealAnswer}
                              </p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-white/10">
          <button
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white/70 hover:text-white text-sm font-semibold transition-all"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Session Card ──────────────────────────────────────────────
function SessionCard({ session, onViewDetails }) {
  const s = scoreStyle(session.score ?? 0);
  const pct = Math.round((session.score ?? 0) * 10);
  const RoleIcon = (session.role === "technical") ? Code2 : Users;

  return (
    <div
      className="group relative rounded-2xl border border-white/10 overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:border-white/20 hover:shadow-2xl"
      style={{ background: "linear-gradient(145deg, rgba(255,255,255,0.07), rgba(255,255,255,0.02))", backdropFilter: "blur(16px)" }}
    >
      {/* Top accent */}
      <div className={`absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r ${s.bar} opacity-60 group-hover:opacity-100 transition-opacity`} />

      <div className="p-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/8 border border-white/10 flex items-center justify-center flex-shrink-0">
              <RoleIcon size={17} className="text-violet-300" />
            </div>
            <div>
              <p className="text-white/80 text-sm font-semibold capitalize">{session.role || "Interview"} Session</p>
              <p className="text-white/30 text-xs flex items-center gap-1 mt-0.5">
                <Calendar size={10} /> {session.createdAtFormatted}
              </p>
            </div>
          </div>
          <div className={`flex flex-col items-center flex-shrink-0 px-3 py-2 rounded-2xl border ${s.bg} ${s.border}`}>
            <span className={`text-xl font-bold leading-none ${s.text}`}>{pct}%</span>
            <span className="text-white/30 text-[10px] mt-0.5">score</span>
          </div>
        </div>

        {/* Score bar */}
        <div className="h-1.5 bg-white/10 rounded-full overflow-hidden mb-3">
          <div className={`h-full rounded-full bg-gradient-to-r ${s.bar} transition-all duration-700`} style={{ width: `${pct}%` }} />
        </div>

        {/* Meta chips */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border ${s.bg} ${s.text} ${s.border}`}>
            {scoreLabel(session.score ?? 0)}
          </span>
          <span className="text-[11px] text-violet-300/60 bg-violet-500/10 border border-violet-500/20 px-2.5 py-1 rounded-full">
            {session.questionWiseEvaluation?.length ?? 0} questions
          </span>
          {session.strengths?.length > 0 && (
            <span className="text-[11px] text-emerald-300/60 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-full">
              {session.strengths.length} strength{session.strengths.length !== 1 ? "s" : ""}
            </span>
          )}
        </div>

        {/* Feedback preview */}
        {session.feedback && (
          <div className="bg-white/4 rounded-xl px-3 py-2 border border-white/8 mb-3">
            <p className="text-white/30 text-[10px] uppercase tracking-wider mb-1">Feedback</p>
            <p className="text-white/55 text-xs leading-relaxed line-clamp-2">{session.feedback}</p>
          </div>
        )}

        {/* View button */}
        <button
          onClick={() => onViewDetails(session)}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-violet-500/15 hover:bg-violet-500/25 border border-violet-500/25 hover:border-violet-500/50 text-violet-300 hover:text-violet-200 text-sm font-semibold transition-all active:scale-95"
        >
          <FileText size={14} /> View Details
        </button>
      </div>
    </div>
  );
}

// ── Stats Bar ─────────────────────────────────────────────────
function StatsBar({ interviews }) {
  if (!interviews.length) return null;
  const total = interviews.length;
  const avg = Math.round((interviews.reduce((s, i) => s + ((i.score ?? 0) * 10), 0) / total));
  const best = Math.max(...interviews.map((i) => Math.round((i.score ?? 0) * 10)));

  return (
    <div className="grid grid-cols-3 gap-3 mb-6">
      {[
        { label: "Total Sessions", value: total, icon: Brain, color: "text-violet-400", bg: "bg-violet-500/15", border: "border-violet-500/25" },
        { label: "Average Score",  value: `${avg}%`,   icon: Star,  color: avg >= 70 ? "text-emerald-400" : "text-amber-400", bg: avg >= 70 ? "bg-emerald-500/15" : "bg-amber-500/15", border: avg >= 70 ? "border-emerald-500/25" : "border-amber-500/25" },
        { label: "Best Score",     value: `${best}%`,  icon: Award, color: "text-pink-400",   bg: "bg-pink-500/15",  border: "border-pink-500/25"  },
      ].map(({ label, value, icon: Icon, color, bg, border }) => (
        <div key={label} className={`rounded-2xl border p-4 text-center ${bg} ${border}`} style={{ backdropFilter: "blur(12px)" }}>
          <Icon size={18} className={`${color} mx-auto mb-2`} />
          <p className={`text-xl font-bold ${color}`}>{value}</p>
          <p className="text-white/30 text-xs mt-0.5">{label}</p>
        </div>
      ))}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
//  MAIN HISTORY PAGE
// ══════════════════════════════════════════════════════════════
export default function HistoryPage() {
  const navigate = useNavigate();
  const [userId, setUserId] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (!user) { navigate("/login"); return; }
      setUserId(user.uid);
      setAuthLoading(false);
    });
    return () => unsub();
  }, [navigate]);

  const { interviews, loading, error } = useInterviews(userId);

  const filtered = interviews.filter((i) => {
    const score = i.score ?? 0;
    if (filter === "good")    return score >= 8;
    if (filter === "average") return score >= 5 && score < 8;
    if (filter === "poor")    return score < 5;
    return true;
  });

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "linear-gradient(135deg, #0a0010 0%, #1a0028 30%, #0d0020 60%, #1a0a1a 100%)" }}>
        <div className="w-10 h-10 border-2 border-violet-500/30 border-t-violet-400 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: "linear-gradient(135deg, #0a0010 0%, #1a0028 30%, #0d0020 60%, #1a0a1a 100%)" }}
    >
      {/* Header */}
      <header
        className="flex items-center justify-between px-6 py-4 border-b border-white/10"
        style={{ background: "rgba(255,255,255,0.04)", backdropFilter: "blur(20px)" }}
      >
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/dashboard")}
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/15 flex items-center justify-center transition-colors mr-1"
          >
            <ArrowLeft size={15} className="text-white/70" />
          </button>
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: "linear-gradient(135deg, #a855f7, #ec4899)" }}
          >
            <Clock size={15} className="text-white" />
          </div>
          <span className="text-white font-bold text-sm tracking-tight">Interview History</span>
        </div>
        <span className="text-white/30 text-xs bg-white/5 border border-white/10 px-3 py-1.5 rounded-full">
          {interviews.length} session{interviews.length !== 1 ? "s" : ""}
        </span>
      </header>

      <main className="flex-1 max-w-3xl mx-auto w-full p-4 md:p-8">

        {/* Loading */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <div className="w-12 h-12 rounded-full border-2 border-violet-500/30 border-t-violet-400 animate-spin" />
            <p className="text-white/40 text-sm">Loading your interview history…</p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <AlertTriangle size={24} className="text-red-400" />
            <p className="text-red-300/80 text-sm">{error}</p>
            <button onClick={() => window.location.reload()} className="text-violet-400 text-sm underline">Try again</button>
          </div>
        )}

        {/* Empty */}
        {!loading && !error && interviews.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 gap-5 text-center">
            <div
              className="w-20 h-20 rounded-3xl flex items-center justify-center"
              style={{ background: "linear-gradient(135deg, rgba(168,85,247,0.2), rgba(236,72,153,0.2))", border: "1px solid rgba(168,85,247,0.3)" }}
            >
              <Brain size={36} className="text-violet-300" />
            </div>
            <div>
              <h3 className="text-white text-lg font-bold mb-1">No interviews yet</h3>
              <p className="text-white/40 text-sm">Complete your first AI interview to see history here.</p>
            </div>
            <button
              onClick={() => navigate("/interview")}
              className="flex items-center gap-2 px-6 py-3 rounded-xl text-white text-sm font-semibold transition-all hover:-translate-y-0.5 active:scale-95"
              style={{ background: "linear-gradient(90deg, #7c3aed, #db2777)" }}
            >
              Start Interview
            </button>
          </div>
        )}

        {/* Content */}
        {!loading && !error && interviews.length > 0 && (
          <>
            <StatsBar interviews={interviews} />

            {/* Filter tabs */}
            <div className="flex items-center gap-2 mb-5 flex-wrap">
              {[
                { key: "all",     label: "All",          count: interviews.length },
                { key: "good",    label: "Excellent (8+)", count: interviews.filter((i) => (i.score ?? 0) >= 8).length },
                { key: "average", label: "Average (5-7)", count: interviews.filter((i) => (i.score ?? 0) >= 5 && (i.score ?? 0) < 8).length },
                { key: "poor",    label: "Needs Work",   count: interviews.filter((i) => (i.score ?? 0) < 5).length },
              ].map(({ key, label, count }) => (
                <button
                  key={key}
                  onClick={() => setFilter(key)}
                  className={`text-xs font-semibold px-3 py-1.5 rounded-full border transition-all ${
                    filter === key
                      ? "bg-violet-500/25 border-violet-500/50 text-violet-300"
                      : "bg-white/5 border-white/15 text-white/40 hover:text-white/60 hover:bg-white/10"
                  }`}
                >
                  {label} ({count})
                </button>
              ))}
            </div>

            {filtered.length === 0 ? (
              <div className="text-center py-16">
                <p className="text-white/30 text-sm">No sessions match this filter.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {filtered.map((session) => (
                  <SessionCard key={session.id} session={session} onViewDetails={setSelected} />
                ))}
              </div>
            )}
          </>
        )}
      </main>

      {selected && <DetailModal session={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}
