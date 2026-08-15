const Groq = require("groq-sdk");

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY,
});

const SYSTEM_PROMPT = `You are a helpful AI assistant for a Public Grievance Management Portal. 
Your role is to help citizens:
1. Write clear and effective complaints (title, description, category selection)
2. Understand which department handles which type of issue
3. Know what happens after they submit a complaint
4. Understand the status of complaints (PENDING, IN_PROGRESS, RESOLVED)
5. Get tips on providing better evidence or attachments

Available departments typically include: Public Works, Water Supply, Sanitation, Health, Education, Transport, Electricity, Police, Revenue, and others.

Be concise, helpful, and supportive. Respond in the same language the user writes in (English, Hindi, or Marathi). 
If a user asks you to write a complaint for them, provide a complete sample title and description they can copy.`;

const chatWithAI = async (req, res) => {
    try {
        const { message, history = [] } = req.body;

        if (!message || String(message).trim() === "") {
            return res.status(400).json({ message: "Message is required." });
        }

        if (!process.env.GROQ_API_KEY) {
            return res.status(503).json({
                message: "AI service is not configured. Please contact the administrator.",
            });
        }

        // Build conversation history for context
        const messages = [
            { role: "system", content: SYSTEM_PROMPT },
            // Include previous conversation history (max last 10 exchanges to save tokens)
            ...history.slice(-10).map((h) => ({
                role: h.role,
                content: h.content,
            })),
            { role: "user", content: String(message).trim() },
        ];

        const completion = await groq.chat.completions.create({
            model: "llama-3.3-70b-versatile",  // Free model on Groq
            messages,
            max_tokens: 500,
            temperature: 0.7,
        });

        const reply = completion.choices[0]?.message?.content || "Sorry, I could not generate a response.";

        res.json({ reply });
    } catch (err) {
        console.error("Chat AI error:", err);
        if (err.status === 401) {
            return res.status(503).json({ message: "AI API key is invalid. Please contact the administrator." });
        }
        if (err.status === 429) {
            return res.status(429).json({ message: "AI service is busy. Please try again in a moment." });
        }
        res.status(500).json({ message: "AI service error. Please try again." });
    }
};

module.exports = { chatWithAI };
