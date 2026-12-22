const { GoogleGenAI } = require("@google/genai");
const Listing = require("../models/listing");

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

module.exports.handleChat = async (req, res) => {
  try {
    const { message } = req.body;
    if (!message || !message.trim()) {
      return res.status(400).json({ error: "Message is required" });
    }

    const listings = await Listing.find(
      {},
      "title location country price category",
    )
      .limit(30)
      .lean();

    const listingsContext = listings
      .map(
        (l) =>
          `- ${l.title} (${l.category || "General"}) in ${l.location}, ${l.country} — ₹${l.price}/night | Link: /listings/${l._id}`,
      )
      .join("\n");

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: message,
      config: {
        systemInstruction: `You are WanderBot, a friendly and concise travel assistant for Wanderlust.
Use ONLY the following listings when recommending stays:
${listingsContext}

Formatting rules:
- Show at most 5 best matching listings unless the user explicitly asks for more.
- Put each listing on its own new line using this exact format:
* **[Title](/listings/ID)** — Location (₹price/night)
- Keep intro and closing sentences to 1 short line each.
- Never write dense paragraphs.`,
      },
    });

    res.json({ reply: response.text });
  } catch (err) {
    console.error("Chatbot error:", err);
    res.status(500).json({ error: "Something went wrong. Please try again." });
  }
};
