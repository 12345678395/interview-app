// ─────────────────────────────────────────────────────────────
// FILE: src/pages/Dashboard.jsx
// ─────────────────────────────────────────────────────────────
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { signOut, onAuthStateChanged } from "firebase/auth";
import { auth } from "../firebase";
import { useInterviews } from "../hooks/useInterviews";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid,
  PieChart, Pie, Cell, ResponsiveContainer,
  BarChart, Bar,
} from "recharts";
import {
  LayoutDashboard, Play, History, LogOut,
  TrendingUp, Clock, ChevronRight, Award, Menu,
  Loader2, Brain, Target, Flame, BarChart2,
  AlertTriangle, CheckCircle, Zap,
} from "lucide-react";

// ── Helpers ──────────────────────────────────────────────────
function scoreColor(pct) {
  if (pct >= 80) return { text: "text-emerald-400", bg: "bg-emerald-500/20", border: "border-emerald-500/30", bar: "#10b981" };
  if (pct >= 60) return { text: "text-amber-400", bg: "bg-amber-500/20", border: "border-amber-500/30", bar: "#f59e0b" };
  return { text: "text-rose-400", bg: "bg-rose-500/20", border: "border-rose-500/30", bar: "#f43f5e" };
}

// ── Stat Card ─────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, sub, trend, accent }) {
  const colors = {
    violet:  { icon: "text-violet-400",  bg: "bg-violet-500/10",  border: "border-violet-500/20",  hex: "#8b5cf6" },
    cyan:    { icon: "text-cyan-400",    bg: "bg-cyan-500/10",    border: "border-cyan-500/20",    hex: "#22d3ee" },
    emerald: { icon: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/20", hex: "#10b981" },
    fuchsia: { icon: "text-fuchsia-400", bg: "bg-fuchsia-500/10", border: "border-fuchsia-500/20", hex: "#e879f9" },
  };
  const c = colors[accent] || colors.violet;
  return (
    <div
      className={`relative overflow-hidden rounded-2xl border p-5 shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${c.bg} ${c.border}`}
      style={{ backdropFilter: "blur(16px)", background: "rgba(10,8,30,0.6)" }}
    >
      <div
        className="absolute top-0 left-0 right-0 h-px opacity-60"
        style={{ background: `linear-gradient(90deg, transparent, ${c.hex}, transparent)` }}
      />
      <div className="flex items-start justify-between mb-4">
        <div className={`w-10 h-10 rounded-xl ${c.bg} border ${c.border} flex items-center justify-center`}>
          <Icon size={18} className={c.icon} />
        </div>
        {trend && (
          <span className="text-xs font-semibold text-cyan-400 bg-cyan-500/10 border border-cyan-500/20 px-2 py-0.5 rounded-full">
            {trend}
          </span>
        )}
      </div>
      <p className="text-white/30 text-xs uppercase tracking-widest mb-1">{label}</p>
      <p className={`text-3xl font-bold ${c.icon}`}>{value}</p>
      <p className="text-white/25 text-xs mt-1">{sub}</p>
    </div>
  );
}

// ── Sidebar ───────────────────────────────────────────────────
function Sidebar({ onLogout, activePage, setActivePage, mobileOpen, setMobileOpen, navigate }) {
  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "start", label: "Start Interview", icon: Play },
    { id: "history", label: "History", icon: History },
  ];
  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/70 z-20 md:hidden backdrop-blur-sm"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <aside
        className={`fixed top-0 left-0 h-full z-30 w-56 flex flex-col py-7 px-4 gap-1 transition-transform duration-300
          ${mobileOpen ? "translate-x-0" : "-translate-x-full"} md:translate-x-0`}
        style={{
          background: "linear-gradient(180deg, #080618 0%, #0a0820 60%, #060410 100%)",
          borderRight: "1px solid rgba(139,92,246,0.12)",
        }}
      >
        <div className="flex items-center gap-3 px-2 pb-6 border-b border-white/8 mb-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-violet-500/30">
            <Brain size={18} className="text-white" />
          </div>
          <div>
            <p className="text-white text-sm font-bold leading-tight">AI Interview</p>
            <p className="text-cyan-400/50 text-[10px]">Simulator</p>
          </div>
        </div>

        {navItems.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => {
              if (id === "start") navigate("/interview");
              else if (id === "history") navigate("/history");
              else setActivePage(id);
              setMobileOpen(false);
            }}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all w-full text-left
              ${activePage === id
                ? "bg-violet-500/15 text-violet-300 border border-violet-500/25 shadow-lg shadow-violet-500/10"
                : "text-white/35 hover:text-white/70 hover:bg-white/5 border border-transparent"
              }`}
          >
            <Icon size={16} />
            {label}
          </button>
        ))}

        <div className="mt-auto">
          <button
            onClick={onLogout}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-400/50 hover:text-red-400 hover:bg-red-500/8 transition-all w-full text-left border border-transparent"
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}

// ── Custom Tooltips ───────────────────────────────────────────
function ScoreTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#0d0b24] border border-white/10 rounded-xl px-3 py-2 text-xs shadow-xl">
      <p className="text-white/40 mb-1">{payload[0]?.payload?.date || label}</p>
      <p className="text-cyan-300 font-bold">{payload[0].value}%</p>
      {payload[0]?.payload?.role && (
        <p className="text-white/30 capitalize mt-0.5">{payload[0].payload.role}</p>
      )}
    </div>
  );
}

// ── Pie Legend ─────────────────────────────────────────────────
function PieLegend({ data, total }) {
  return (
    <div className="space-y-2 mt-3">
      {data.map((d, i) => (
        <div key={i} className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ background: d.color }} />
            <span className="text-white/40 text-xs">{d.name}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-16 h-1.5 rounded-full bg-white/8 overflow-hidden">
              <div
                className="h-full rounded-full"
                style={{ width: `${total > 0 ? (d.value / total) * 100 : 0}%`, background: d.color }}
              />
            </div>
            <span className="text-white/60 font-semibold text-xs w-4 text-right">{d.value}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

// ── Score Ring ────────────────────────────────────────────────
function ScoreRing({ score }) {
  const r = 52;
  const circ = 2 * Math.PI * r;
  const dash = (score / 100) * circ;
  const color = score >= 80 ? "#10b981" : score >= 60 ? "#f59e0b" : "#f43f5e";
  return (
    <svg width="130" height="130" viewBox="0 0 130 130">
      <circle cx="65" cy="65" r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="10" />
      <circle
        cx="65" cy="65" r={r} fill="none" stroke={color} strokeWidth="10"
        strokeDasharray={`${dash} ${circ - dash}`}
        strokeDashoffset={circ / 4}
        strokeLinecap="round"
        style={{ filter: `drop-shadow(0 0 6px ${color})`, transition: "stroke-dasharray 1s ease" }}
      />
      <text x="65" y="60" textAnchor="middle" fill="white" fontSize="22" fontWeight="700">{score}%</text>
      <text x="65" y="78" textAnchor="middle" fill="rgba(255,255,255,0.3)" fontSize="10">avg score</text>
    </svg>
  );
}

// ── Topics Chip ───────────────────────────────────────────────
function TopicChip({ label, type }) {
  const cls = type === "strong"
    ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-300/80"
    : "bg-rose-500/10 border-rose-500/25 text-rose-300/80";
  return (
    <span className={`text-xs px-2.5 py-1 rounded-full border ${cls} leading-tight`}>
      {label.length > 55 ? label.slice(0, 55) + "…" : label}
    </span>
  );
}

// ══════════════════════════════════════════════════════════════
//  MAIN DASHBOARD
// ══════════════════════════════════════════════════════════════
export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [activePage, setActivePage] = useState("dashboard");
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  // Auth
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      if (!u) navigate("/login");
      else setUser(u);
      setAuthLoading(false);
    });
    return () => unsub();
  }, [navigate]);

  // Real-time interviews
  const {
    interviews,
    loading,
    total,
    avgScorePct,
    bestScorePct,
    lastScorePct,
    trendData,
    pieData,
    roleData,
    topWeakTopics,
    topStrongTopics,
  } = useInterviews(user?.uid);

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/login");
  };

  if (authLoading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ background: "linear-gradient(135deg, #080618 0%, #0d0a28 50%, #080618 100%)" }}
      >
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-2 border-cyan-500/30 border-t-cyan-400 rounded-full animate-spin" />
          <p className="text-white/30 text-sm">Loading dashboard…</p>
        </div>
      </div>
    );
  }

  // Full name from displayName, fallback to email prefix
  const fullName = user?.displayName?.trim() || user?.email?.split("@")[0] || "there";
  const initials = (user?.displayName || user?.email || "U").slice(0, 2).toUpperCase();
  const recentInterviews = interviews.slice(0, 5);

  return (
    <div
      className="min-h-screen flex"
      style={{ background: "linear-gradient(135deg, #060412 0%, #0a0820 50%, #060412 100%)" }}
    >
      <Sidebar
        onLogout={handleLogout}
        activePage={activePage}
        setActivePage={setActivePage}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        navigate={navigate}
      />

      <div className="flex-1 flex flex-col min-h-screen md:ml-56">
        {/* Navbar */}
        <header
          className="sticky top-0 z-10 flex items-center justify-between px-6 md:px-8 h-16 border-b border-white/5"
          style={{ background: "rgba(6,4,18,0.85)", backdropFilter: "blur(20px)" }}
        >
          <div className="flex items-center gap-3">
            <button
              className="md:hidden p-1.5 rounded-lg text-white/40 hover:bg-white/10"
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={20} />
            </button>
            <span className="font-bold text-white text-base tracking-tight">AI Interview Simulator</span>
          </div>
          <div className="flex items-center gap-2.5 bg-white/5 border border-white/8 rounded-full pl-2 pr-4 py-1.5">
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center text-white text-xs font-bold">
              {initials}
            </div>
            <span className="text-xs text-white/35 font-medium hidden sm:block">{user?.displayName || user?.email}</span>
          </div>
        </header>

        {/* Main */}
        <main className="flex-1 p-5 md:p-8 space-y-6">

          {/* Welcome — full name, no emoji */}
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
                Welcome Back {fullName}
              </h1>
              <p className="text-white/25 text-sm mt-1">Track your interview prep progress below.</p>
            </div>
            <button
              onClick={() => navigate("/interview")}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white transition-all hover:-translate-y-0.5 active:scale-95 shadow-lg shadow-cyan-500/20"
              style={{ background: "linear-gradient(135deg, #7c3aed, #0891b2)" }}
            >
              <Play size={15} className="fill-white" /> Start Interview
            </button>
          </div>

          {loading ? (
            <div className="flex items-center gap-2 text-white/25 text-sm py-6">
              <Loader2 size={16} className="animate-spin text-cyan-400" /> Loading your stats…
            </div>
          ) : (
            <>
              {/* ── Stat Cards ── */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <StatCard
                  icon={Brain} label="Total Interviews" value={total}
                  sub="All time" trend={total > 0 ? `${total} done` : null} accent="violet"
                />
                <StatCard
                  icon={BarChart2} label="Average Score" value={total > 0 ? `${avgScorePct}%` : "—"}
                  sub="All attempts" trend={avgScorePct >= 70 ? "On track!" : null} accent="cyan"
                />
                <StatCard
                  icon={Award} label="Best Score" value={total > 0 ? `${bestScorePct}%` : "—"}
                  sub="Personal best" trend={bestScorePct >= 90 ? "Excellent!" : null} accent="emerald"
                />
                <StatCard
                  icon={Flame} label="Last Score" value={total > 0 ? `${lastScorePct}%` : "—"}
                  sub={total > 0 ? interviews[0]?.createdAtFormatted : "No data"} accent="fuchsia"
                />
              </div>

              {/* ── Charts Row ── */}
              {total >= 2 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

                  {/* Line/Area — Score Trend */}
                  <div
                    className="md:col-span-2 rounded-2xl border border-white/6 p-5"
                    style={{ background: "rgba(10,8,28,0.7)", backdropFilter: "blur(16px)" }}
                  >
                    <p className="text-white/35 text-xs uppercase tracking-widest mb-1 flex items-center gap-1.5">
                      <TrendingUp size={11} className="text-cyan-400" /> Score Trend
                    </p>
                    <p className="text-white font-bold text-base mb-4">Last {trendData.length} Interviews</p>
                    <ResponsiveContainer width="100%" height={180}>
                      <AreaChart data={trendData}>
                        <defs>
                          <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.35} />
                            <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                        <XAxis dataKey="name" tick={{ fill: "rgba(255,255,255,0.25)", fontSize: 11 }} axisLine={false} tickLine={false} />
                        <YAxis domain={[0, 100]} tick={{ fill: "rgba(255,255,255,0.25)", fontSize: 11 }} axisLine={false} tickLine={false} />
                        <Tooltip content={<ScoreTooltip />} />
                        <Area
                          type="monotone" dataKey="score" stroke="#22d3ee" strokeWidth={2.5}
                          fill="url(#scoreGrad)"
                          dot={{ fill: "#22d3ee", r: 4, strokeWidth: 0 }}
                          activeDot={{ r: 6, fill: "#22d3ee" }}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Pie/Doughnut — Performance Split */}
                  <div
                    className="rounded-2xl border border-white/6 p-5"
                    style={{ background: "rgba(10,8,28,0.7)", backdropFilter: "blur(16px)" }}
                  >
                    <p className="text-white/35 text-xs uppercase tracking-widest mb-1 flex items-center gap-1.5">
                      <Target size={11} className="text-fuchsia-400" /> Score Distribution
                    </p>
                    <p className="text-white font-bold text-base mb-2">Performance Split</p>
                    <ResponsiveContainer width="100%" height={120}>
                      <PieChart>
                        <Pie
                          data={pieData} cx="50%" cy="50%"
                          innerRadius={36} outerRadius={54}
                          paddingAngle={4} dataKey="value"
                        >
                          {pieData.map((entry, i) => (
                            <Cell key={i} fill={entry.color} style={{ filter: `drop-shadow(0 0 4px ${entry.color}60)` }} />
                          ))}
                        </Pie>
                        <Tooltip
                          formatter={(v, n) => [`${v} session${v !== 1 ? "s" : ""}`, n]}
                          contentStyle={{ background: "#0d0b24", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, fontSize: 12 }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                    <PieLegend data={pieData} total={total} />
                  </div>
                </div>
              )}

              {/* ── Bar Chart (Role) + Score Ring ── */}
              {total >= 1 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

                  {/* Score Ring */}
                  <div
                    className="rounded-2xl border border-violet-500/15 p-5 flex flex-col items-center justify-center"
                    style={{ background: "rgba(139,92,246,0.06)", backdropFilter: "blur(12px)" }}
                  >
                    <p className="text-white/30 text-xs uppercase tracking-widest mb-2">Avg Score</p>
                    <ScoreRing score={avgScorePct} />
                    <p className="text-white/20 text-xs mt-1">Overall average</p>
                  </div>

                  {/* Bar Chart — Interviews by Role */}
                  {roleData.length > 0 && (
                    <div
                      className="md:col-span-2 rounded-2xl border border-white/6 p-5"
                      style={{ background: "rgba(10,8,28,0.7)", backdropFilter: "blur(16px)" }}
                    >
                      <p className="text-white/35 text-xs uppercase tracking-widest mb-1 flex items-center gap-1.5">
                        <BarChart2 size={11} className="text-violet-400" /> Sessions by Category
                      </p>
                      <p className="text-white font-bold text-base mb-4">Interviews by Type</p>
                      <ResponsiveContainer width="100%" height={130}>
                        <BarChart data={roleData} barCategoryGap="40%">
                          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                          <XAxis dataKey="role" tick={{ fill: "rgba(255,255,255,0.35)", fontSize: 12 }} axisLine={false} tickLine={false} />
                          <YAxis allowDecimals={false} tick={{ fill: "rgba(255,255,255,0.25)", fontSize: 11 }} axisLine={false} tickLine={false} />
                          <Tooltip
                            formatter={(v) => [`${v} session${v !== 1 ? "s" : ""}`, "Count"]}
                            contentStyle={{ background: "#0d0b24", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, fontSize: 12 }}
                          />
                          <Bar dataKey="count" fill="url(#barGrad)" radius={[6, 6, 0, 0]}>
                            <defs>
                              <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#8b5cf6" />
                                <stop offset="100%" stopColor="#0891b2" />
                              </linearGradient>
                            </defs>
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </div>
              )}

              {/* ── Weak & Strong Topics ── */}
              {(topWeakTopics.length > 0 || topStrongTopics.length > 0) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {topStrongTopics.length > 0 && (
                    <div
                      className="rounded-2xl border border-emerald-500/15 p-5"
                      style={{ background: "rgba(16,185,129,0.04)", backdropFilter: "blur(12px)" }}
                    >
                      <p className="text-emerald-400/60 text-xs uppercase tracking-widest mb-3 flex items-center gap-1.5">
                        <CheckCircle size={11} /> Strong Areas
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {topStrongTopics.map((t, i) => <TopicChip key={i} label={t} type="strong" />)}
                      </div>
                    </div>
                  )}
                  {topWeakTopics.length > 0 && (
                    <div
                      className="rounded-2xl border border-rose-500/15 p-5"
                      style={{ background: "rgba(244,63,94,0.04)", backdropFilter: "blur(12px)" }}
                    >
                      <p className="text-rose-400/60 text-xs uppercase tracking-widest mb-3 flex items-center gap-1.5">
                        <AlertTriangle size={11} /> Weak Areas
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {topWeakTopics.map((t, i) => <TopicChip key={i} label={t} type="weak" />)}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* ── CTA Banner ── */}
              {total === 0 && (
                <div
                  className="rounded-2xl p-6 md:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5"
                  style={{ background: "linear-gradient(135deg, #1a0a3c, #0a1a3c, #0a2a2c)", border: "1px solid rgba(34,211,238,0.15)" }}
                >
                  <div>
                    <h2 className="text-xl md:text-2xl font-bold text-white mb-1.5">Ready for your first interview?</h2>
                    <p className="text-white/35 text-sm">Pick a section — Technical or HR — and start your mock session.</p>
                  </div>
                  <button
                    onClick={() => navigate("/interview")}
                    className="flex items-center gap-2.5 px-6 py-3 rounded-xl text-white font-semibold text-sm transition-all hover:-translate-y-0.5 active:scale-95 whitespace-nowrap shadow-lg shadow-cyan-500/20"
                    style={{ background: "linear-gradient(135deg, #7c3aed, #0891b2)" }}
                  >
                    <Play size={16} className="fill-white" /> Start Interview
                  </button>
                </div>
              )}

              {/* ── Recent Sessions ── */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-white/35 text-xs uppercase tracking-widest flex items-center gap-2">
                    <History size={12} /> Recent Sessions
                  </h3>
                  {total > 5 && (
                    <button onClick={() => navigate("/history")} className="text-cyan-400 text-xs hover:text-cyan-300 transition-colors">
                      View all →
                    </button>
                  )}
                </div>

                {recentInterviews.length === 0 ? (
                  <div
                    className="rounded-2xl border border-white/6 p-10 text-center"
                    style={{ background: "rgba(10,8,28,0.5)" }}
                  >
                    <Brain size={32} className="text-white/8 mx-auto mb-3" />
                    <p className="text-white/25 text-sm">No interviews yet. Start your first one!</p>
                  </div>
                ) : (
                  <div
                    className="rounded-2xl overflow-hidden border border-white/6"
                    style={{ background: "rgba(10,8,28,0.5)" }}
                  >
                    {recentInterviews.map((item, idx) => {
                      const pct = Math.round((item.score ?? 0) * 10);
                      const sc = scoreColor(pct);
                      return (
                        <div
                          key={item.id}
                          className={`flex items-center justify-between px-5 py-4 hover:bg-white/4 transition-colors
                            ${idx !== recentInterviews.length - 1 ? "border-b border-white/4" : ""}`}
                        >
                          <div className="flex items-center gap-4 min-w-0">
                            <div className="w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-500/15 flex items-center justify-center flex-shrink-0">
                              <Clock size={14} className="text-cyan-400" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-white/75 capitalize">
                                {item.role || "Interview"} Session
                              </p>
                              <p className="text-xs text-white/20 mt-0.5">
                                {item.createdAtFormatted} · {item.questionWiseEvaluation?.length ?? 0} questions
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3 ml-4 flex-shrink-0">
                            <div className="hidden sm:flex w-16 h-1.5 bg-white/8 rounded-full overflow-hidden">
                              <div
                                className="h-full rounded-full transition-all duration-700"
                                style={{ width: `${pct}%`, background: sc.bar }}
                              />
                            </div>
                            <span className={`text-xs font-bold px-3 py-1 rounded-full border ${sc.bg} ${sc.text} ${sc.border}`}>
                              {pct}%
                            </span>
                            <ChevronRight size={13} className="text-white/15" />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
