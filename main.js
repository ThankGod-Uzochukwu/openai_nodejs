const express = require("express");
const OpenAI = require("openai");
const dotenv = require("dotenv");

dotenv.config();
const app = express();
app.use(express.json());
const port = 3000;

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const tone = "speak like an old wise wizard. keep it short and fun";
let history = [{ role: "system", content: tone }];
const model = "gpt-3.5-turbo";

// GET endpoint for simple chat
app.get("/getResponse", async (req, res) => {
  try {
    const response = await openai.chat.completions.create({
      model: model,
      messages: [
        { role: "user", content: tone },
      ],
      max_completion_tokens: 50,
    });
    res.json({ answer: response.choices[0].message.content });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ error: "An error occurred while generating the response." });
  }
});

// POST endpoint for chat with conversation history
app.post("/chat", async (req, res) => {
  try {
    const userInput = req.body.message;

    if (!userInput) {
      return res.status(400).json({ error: "Message is required" });
    }

    // Add user message to history
    history.push({ role: "user", content: userInput });

    // Get AI response
    const response = await openai.chat.completions.create({
      model: model,
      messages: history,
      max_completion_tokens: 50,
    });

    const aiResponse = response.choices[0].message.content;

    // Add AI response to history
    history.push({ role: "assistant", content: aiResponse });

    res.json({ answer: aiResponse, history: history });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ error: "An error occurred while generating the response." });
  }
});

// Reset conversation history
app.post("/reset", (req, res) => {
  history = [{ role: "system", content: tone }];
  res.json({ message: "Conversation history reset" });
});

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
