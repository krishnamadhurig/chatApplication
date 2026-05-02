const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});

// ================= PREDICT =================

exports.predictText = async (req, res) => {
  const { text } = req.body;

  try {
    console.log("Predict input:", text);

    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-lite-preview",
      contents: `Complete this sentence with 3 suggestions:
      "${text}"
      Short phrases only.`
    });

    const output = response.text;

    console.log("Gemini output:", output);

    const suggestions = output
      .split("\n")
      .map(s => s.trim())
      .filter(Boolean);

    res.json({ suggestions });

  } catch (err) {
    console.error("Gemini error:", err);
    res.status(500).json({ error: "Prediction failed" });
  }
};

// ================= SMART REPLIES =================

exports.smartReplies = async (req, res) => {
  const { message } = req.body;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: `Give 3 short replies for:
      "${message}"
      Max 8 words each.`
    });

    const output = response.text;

    const replies = output
      .split("\n")
      .map(r => r.trim())
      .filter(Boolean);

    res.json({ replies });

  } catch (err) {
    console.error("Gemini error:", err);
    res.status(500).json({ error: "Smart reply failed" });
  }
};