import express from "express";
import cors from "cors";
import fetch from "node-fetch";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(cors({ origin: "*" }));
app.use(express.json());

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`;

app.post("/evaluate", async (req, res) => {
  const { question, answer } = req.body;

  // ── No answer provided ──────────────────────────────────────────────────
  if (!question || !answer?.trim()) {
    return res.json({
      score: 0,
      strengths: [],
      improvements: ["No answer was provided."],
      idealAnswer: "",
    });
  }

  const prompt = `You are an expert technical interviewer evaluating a candidate's answer.

Question: ${question}

Candidate's Answer: ${answer}

Please evaluate the answer and respond in EXACTLY this JSON format only, no extra text:

{
  "score": <number from 1 to 10>,
  "strengths": [
    "<specific strength point 1>",
    "<specific strength point 2>"
  ],
  "improvements": [
    "<specific improvement point 1>",
    "<specific improvement point 2>"
  ],
  "idealAnswer": "<Write a comprehensive model answer of 3-5 sentences that a strong candidate would give. Cover all key concepts, use proper terminology, and demonstrate depth of knowledge.>"
}

Scoring rules:
- 9-10: Exceptional, complete answer
- 7-8: Good answer with minor gaps  
- 5-6: Average, missing key points
- 1-4: Poor or incorrect answer

Return ONLY valid JSON, nothing else.`;

  try {
    const response = await fetch(GEMINI_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: 1024,
        },
      }),
    });

    const data = await response.json();

    // ── Extract text from Gemini response ───────────────────────────────
    const rawText =
      data?.candidates?.[0]?.content?.parts?.[0]?.text || "";

    if (!rawText) {
      console.error("Empty Gemini response:", JSON.stringify(data));
      return res.status(500).json({ error: "Empty response from Gemini." });
    }

    // ── Clean & parse JSON ──────────────────────────────────────────────
    // Gemini sometimes wraps JSON in ```json ... ``` blocks
    const cleaned = rawText
      .replace(/```json\s*/gi, "")
      .replace(/```\s*/g, "")
      .trim();

    let parsed;
    try {
      parsed = JSON.parse(cleaned);
    } catch (parseErr) {
      // Fallback: extract JSON object manually using regex
      const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        parsed = JSON.parse(jsonMatch[0]);
      } else {
        console.error("JSON parse failed. Raw text:", rawText);
        return res.status(500).json({ error: "Could not parse Gemini response." });
      }
    }

    // ── Validate & sanitize fields ──────────────────────────────────────
    const result = {
      score:       typeof parsed.score === "number" ? Math.min(10, Math.max(0, parsed.score)) : 5,
      strengths:   Array.isArray(parsed.strengths)    ? parsed.strengths.filter(s => typeof s === "string")    : [],
      improvements:Array.isArray(parsed.improvements) ? parsed.improvements.filter(s => typeof s === "string") : [],
      idealAnswer: typeof parsed.idealAnswer === "string" ? parsed.idealAnswer.trim() : "",
    };

    console.log(`✅ Evaluated Q: "${question.slice(0, 50)}..." → Score: ${result.score}/10`);
    res.json(result);

  } catch (err) {
    console.error("❌ Gemini API error:", err.message);
    res.status(500).json({ error: "Evaluation failed. Check your GEMINI_API_KEY in .env file." });
  }
});

// ── Health check ────────────────────────────────────────────────────────────
app.get("/health", (req, res) => {
  res.json({ status: "ok", message: "Backend is running with Gemini API ✅" });
});

app.listen(3001, () => {
  console.log("✅ Backend running on http://localhost:3001");
  console.log("🔑 Gemini API Key:", GEMINI_API_KEY ? "Found ✅" : "MISSING ❌ — check .env file");
});