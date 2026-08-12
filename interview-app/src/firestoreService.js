// ─────────────────────────────────────────────────────────────
// FILE: src/firestoreService.js
// Full Firestore integration with real-time listeners
// ─────────────────────────────────────────────────────────────
import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "./firebase";

// ─────────────────────────────────────────────────────────────
// SCHEMA: interviews/{docId}
// {
//   userId: string,
//   userName: string,
//   role: string,           // "technical" | "hr"
//   techStack: string[],    // derived from question categories
//   score: number,          // 0–10 average
//   feedback: string,       // summary sentence
//   strengths: string[],    // top strengths across all answers
//   weaknesses: string[],   // top improvements across all answers
//   interviewDuration: number, // seconds
//   questionWiseEvaluation: [{ question, answer, score, strengths, improvements }]
//   idealAnswers: [{ question, idealAnswer }]
//   createdAt: Timestamp
// }
// ─────────────────────────────────────────────────────────────

// ── Save a complete interview session ────────────────────────
export async function saveInterviewSession({
  userId,
  userName,
  role,
  techStack = [],
  evaluations = [],   // array of {score, strengths, improvements, idealAnswer}
  questions = [],
  answers = [],
  interviewDuration = 0,
}) {
  try {
    const validEvals = evaluations.filter(Boolean);
    const avgScore =
      validEvals.length
        ? Math.round((validEvals.reduce((s, e) => s + (e.score || 0), 0) / validEvals.length) * 10) / 10
        : 0;

    // Flatten strengths / weaknesses across all questions
    const allStrengths = validEvals.flatMap((e) => e.strengths || []).slice(0, 5);
    const allWeaknesses = validEvals.flatMap((e) => e.improvements || []).slice(0, 5);

    // Per-question data
    const questionWiseEvaluation = questions.map((q, i) => ({
      question: q,
      answer: answers[i] || "",
      score: evaluations[i]?.score ?? 0,
      strengths: evaluations[i]?.strengths ?? [],
      improvements: evaluations[i]?.improvements ?? [],
    }));

    const idealAnswers = questions.map((q, i) => ({
      question: q,
      idealAnswer: evaluations[i]?.idealAnswer ?? "",
    }));

    const feedback =
      avgScore >= 8
        ? "Excellent performance — strong answers with depth."
        : avgScore >= 6
        ? "Good performance — a few gaps to address."
        : avgScore >= 4
        ? "Average — key concepts need more practice."
        : "Needs significant improvement — revisit fundamentals.";

    const docRef = await addDoc(collection(db, "interviews"), {
      userId,
      userName: userName || "Anonymous",
      role,
      techStack,
      score: avgScore,
      feedback,
      strengths: allStrengths,
      weaknesses: allWeaknesses,
      interviewDuration,
      questionWiseEvaluation,
      idealAnswers,
      createdAt: serverTimestamp(),
    });

    console.log("✅ Interview session saved:", docRef.id);
    return docRef.id;
  } catch (error) {
    console.error("❌ Error saving interview session:", error);
    throw error;
  }
}

// ── Real-time listener for user's interviews ─────────────────
export function subscribeToUserInterviews(userId, callback, onError) {
  // Try ordered query first (requires composite index)
  const q = query(
    collection(db, "interviews"),
    where("userId", "==", userId),
    orderBy("createdAt", "desc")
  );

  const unsub = onSnapshot(
    q,
    (snapshot) => {
      const results = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() ?? new Date(),
        createdAtFormatted: doc.data().createdAt?.toDate().toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        }) ?? "N/A",
      }));
      callback(results);
    },
    (err) => {
      // Fallback: unordered query + client-side sort
      if (err.code === "failed-precondition" || err.message?.includes("index")) {
        console.warn("⚠️ No composite index — using fallback listener");
        const fallback = query(
          collection(db, "interviews"),
          where("userId", "==", userId)
        );
        return onSnapshot(fallback, (snap) => {
          const results = snap.docs
            .map((doc) => ({
              id: doc.id,
              ...doc.data(),
              _ts: doc.data().createdAt?.toMillis() ?? 0,
              createdAt: doc.data().createdAt?.toDate() ?? new Date(),
              createdAtFormatted: doc.data().createdAt?.toDate().toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric",
              }) ?? "N/A",
            }))
            .sort((a, b) => b._ts - a._ts);
          callback(results);
        }, onError);
      }
      if (onError) onError(err);
    }
  );

  return unsub;
}

// ── One-time fetch (kept for compatibility) ──────────────────
export async function fetchUserInterviews(userId) {
  return new Promise((resolve, reject) => {
    const unsub = subscribeToUserInterviews(
      userId,
      (data) => { unsub(); resolve(data); },
      reject
    );
  });
}
