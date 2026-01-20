import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const router = express.Router();

router.use(cors());
router.use(express.json());

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});

router.post("/api/ask", async (req, res) => {
  try {
    const { question } = req.body;

    if (!question) {
      return res.status(400).json({ error: "Question is required" });
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: question
    });

    
    const answer = response.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!answer) {
      return res.status(500).json({ error: "No response from Gemini" });
    }

    res.json({answer});

  } catch (error) {
    console.error("Gemini Error:", error);
    res.status(500).json({ error: "AI Error" });
  }
});


export default router;
