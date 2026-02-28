import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import Groq from "groq-sdk";
import fs from "fs";

// Load environment variables
dotenv.config();

// Create Express app FIRST
const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.static("public"));

// ✅ Load College JSON Data
const collegeData = JSON.parse(
  fs.readFileSync("./collegeData.json", "utf-8")
);

// Groq Setup
const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

// =========================
// 🚀 CHAT ROUTE
// =========================
app.post("/chat", async (req, res) => {
  try {
    const userMessage = req.body.message.toLowerCase().trim();

    console.log("Incoming:", userMessage);

    // =========================
    // 👋 GREETING HANDLER
    // =========================
    if (
      userMessage === "hi" ||
      userMessage === "hello" ||
      userMessage === "hlo" ||
      userMessage === "hey"
    ) {
      return res.json({
        reply:
          "👋 Hello! Welcome to Government First Grade College, Raichur.\n\nYou can ask about:\n• Courses\n• Fees\n• Admissions\n• Contact details\n• Timings"
      });
    }

    // =========================
    // 🎓 COURSES
    // =========================
    if (userMessage.includes("course")) {
      return res.json({
        reply: `🎓 Courses Offered:\n\nUG:\n- ${collegeData.courses.UG.join(
          "\n- "
        )}\n\nPG:\n- ${collegeData.courses.PG.join("\n- ")}`
      });
    }

    // =========================
    // 💰 FEES
    // =========================
    if (userMessage.includes("fee")) {
      return res.json({
        reply: `💰 Fee Structure:\n\n${Object.entries(collegeData.fees)
          .map(([course, fee]) => `• ${course}: ${fee}`)
          .join("\n")}`
      });
    }

    // =========================
    // 📝 ADMISSION
    // =========================
    if (userMessage.includes("admission")) {
      return res.json({
        reply: `📝 Admission Details:\n\nUG: ${collegeData.admission.UG}\nPG: ${collegeData.admission.PG}\nProcess: ${collegeData.admission.process}`
      });
    }

    // =========================
    // 📞 CONTACT
    // =========================
    if (userMessage.includes("contact")) {
      return res.json({
        reply: `📞 Contact Details:\n\nPhone: ${collegeData.contact.phone}\nEmail: ${collegeData.contact.email}\nAddress: ${collegeData.location}`
      });
    }

    // =========================
    // 🕒 TIMINGS
    // =========================
    if (userMessage.includes("timing")) {
      return res.json({
        reply: `🕒 College Timings:\n${collegeData.timings}`
      });
    }

    // =========================
    // 🤖 GROQ FOR GENERAL QUESTIONS
    // =========================
    const completion = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [
        {
          role: "system",
          content: `
You are a helpful AI assistant.

IMPORTANT:
- Provide Government First Grade College Raichur information ONLY if asked.
- Do NOT generate college-related information unless specifically requested.
- Answer only general knowledge questions.
- If user says thanks, reply politely like a real AI assistant.
`
        },
        {
          role: "user",
          content: req.body.message
        }
      ],
    });

    res.json({
      reply: completion.choices[0].message.content
    });

  } catch (error) {
    console.error("Error:", error.message);
    res.status(500).json({ reply: "⚠️ Server error." });
  }
});

// =========================
// 🚀 START SERVER
// =========================
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});