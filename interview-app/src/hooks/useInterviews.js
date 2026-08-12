// ─────────────────────────────────────────────────────────────
// FILE: src/hooks/useInterviews.js
// Reusable hook: real-time interview data from Firestore
// ─────────────────────────────────────────────────────────────
import { useState, useEffect } from "react";
import { subscribeToUserInterviews } from "../firestoreService";

export function useInterviews(userId) {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    const unsub = subscribeToUserInterviews(
      userId,
      (data) => {
        setInterviews(data);
        setLoading(false);
      },
      (err) => {
        console.error("useInterviews error:", err);
        setError("Failed to load interview data.");
        setLoading(false);
      }
    );

    return () => unsub();
  }, [userId]);

  // ── Derived analytics ───────────────────────────────────────
  const total = interviews.length;
  const avgScore =
    total > 0
      ? Math.round((interviews.reduce((s, i) => s + (i.score ?? 0), 0) / total) * 10) / 10
      : 0;
  const avgScorePct = Math.round(avgScore * 10); // convert 0-10 → 0-100
  const bestScore = total > 0 ? Math.max(...interviews.map((i) => i.score ?? 0)) : 0;
  const bestScorePct = Math.round(bestScore * 10);
  const lastScore = total > 0 ? interviews[0]?.score ?? 0 : 0;
  const lastScorePct = Math.round(lastScore * 10);

  // Trend data: last 8 sessions, newest-last for chart
  const trendData = [...interviews]
    .slice(0, 8)
    .reverse()
    .map((item, idx) => ({
      name: `#${idx + 1}`,
      score: Math.round((item.score ?? 0) * 10),
      role: item.role ?? "",
      date: item.createdAtFormatted ?? "",
    }));

  // Performance distribution
  const good = interviews.filter((i) => (i.score ?? 0) >= 8).length;
  const average = interviews.filter((i) => (i.score ?? 0) >= 5 && (i.score ?? 0) < 8).length;
  const poor = interviews.filter((i) => (i.score ?? 0) < 5).length;
  const pieData = [
    { name: "Excellent (8-10)", value: good, color: "#10b981" },
    { name: "Average (5-7)", value: average, color: "#f59e0b" },
    { name: "Needs Work (<5)", value: poor, color: "#f43f5e" },
  ].filter((d) => d.value > 0);

  // Role distribution bar data
  const roleCounts = interviews.reduce((acc, i) => {
    const r = i.role ?? "unknown";
    acc[r] = (acc[r] || 0) + 1;
    return acc;
  }, {});
  const roleData = Object.entries(roleCounts).map(([role, count]) => ({
    role: role.charAt(0).toUpperCase() + role.slice(1),
    count,
  }));

  // Weak & strong topics from all sessions
  const allWeaknesses = interviews.flatMap((i) => i.weaknesses ?? []);
  const allStrengths = interviews.flatMap((i) => i.strengths ?? []);
  const topWeakTopics = [...new Set(allWeaknesses)].slice(0, 4);
  const topStrongTopics = [...new Set(allStrengths)].slice(0, 4);

  return {
    interviews,
    loading,
    error,
    total,
    avgScore,
    avgScorePct,
    bestScore,
    bestScorePct,
    lastScore,
    lastScorePct,
    trendData,
    pieData,
    roleData,
    topWeakTopics,
    topStrongTopics,
  };
}
