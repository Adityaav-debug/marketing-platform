const cors = require("cors");
const express = require("express");
const mongoose = require("mongoose");
require("dotenv").config();

const OpenAI = require("openai");

const app = express();

// ================== MIDDLEWARE ==================
app.use(express.json());
app.use(cors({
  origin: "*",
  methods: ["GET", "POST"],
  allowedHeaders: ["Content-Type"]
}));

console.log("SERVER FILE LOADED ✅");

// ================== MODELS ==================
const User = require("./models/User");
const Campaign = require("./models/Campaign");

// ================== OPENROUTER SETUP ==================
const openai = new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY,
  baseURL: "https://openrouter.ai/api/v1"
});

// ================== 🔥 POSITIVE FORMAT FUNCTION ==================
function formatToViral(content) {
  if (!content) return "No content generated ❌";

  content = content.replace(/\*\*/g, "").trim();

  // Remove unwanted AI phrases
  content = content.replace(/^.*post.*\n?/i, "");

  // Clean spacing
  let formatted = content
    .replace(/([.!?])\s+/g, "$1\n\n")
    .replace(/\n{3,}/g, "\n\n");

  // Clean hashtags placement
  formatted = formatted.replace(/#\w+/g, (tag) => "\n" + tag);

  return formatted.trim();
}

// ================== TEST ROUTE ==================
app.get("/api/test", (req, res) => {
  res.json({ message: "API working perfectly 🚀" });
});

// ================== USER ROUTES ==================
app.post("/api/users", async (req, res) => {
  try {
    const user = new User(req.body);
    const savedUser = await user.save();

    res.json({
      message: "User saved",
      data: savedUser
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ================== CAMPAIGN ROUTES ==================
console.log("CAMPAIGN ROUTES LOADED ✅");

app.post("/api/campaigns", async (req, res) => {
  try {
    const campaign = new Campaign(req.body);
    const savedCampaign = await campaign.save();
    res.json(savedCampaign);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/campaigns", async (req, res) => {
  try {
    const campaigns = await Campaign.find();
    res.json(campaigns);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/campaigns/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    const campaigns = await Campaign.find({ userId });

    res.json({
      success: true,
      count: campaigns.length,
      campaigns
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ================== AI ROUTE ==================
console.log("AI ROUTE LOADED ✅");

app.post("/api/generate-content", async (req, res) => {
  try {
    const { userId, platform, topic, tone } = req.body;

    console.log("REQUEST:", req.body);

    // ================== 🔥 POSITIVE PROMPT ==================
    const prompt = `
Write a highly engaging, positive, and professional ${platform} post about "${topic}".


--------------------------------
INPUT NORMALIZATION (CRITICAL)
--------------------------------
- Extract ONE clear core idea from the topic
- Remove clutter, explanations, links, stats, or multiple subtopics
- Simplify messy input before writing

--------------------------------
STRICT FORMAT RULES
--------------------------------
- Each line MUST be 2–8 words
- Prefer 2–6 words for stronger impact
- One idea per line ONLY
- Add a blank line after EVERY line
- No paragraphs, no sentences, no commas
- No lists, no sections, no grouping

--------------------------------
STYLE & TONE
--------------------------------
- Positive, high-energy, uplifting only
- Confident, sharp, modern tone
- Write like a founder, not a marketer
- Address reader using “you”

--------------------------------
CONTENT RULES
--------------------------------
- Focus on growth, opportunity, benefits
- Use simple, clear, impactful words
- Avoid generic phrases (e.g., “future of work”, “limitless potential”)
- Avoid corporate buzzwords
- No filler or vague lines

--------------------------------
LINE QUALITY RULES
--------------------------------
- Each line must feel bold and standalone
- No repeated ideas in different wording
- No dependency between lines
- No sentence splitting across lines

--------------------------------
REPETITION CONTROL
--------------------------------
- Do NOT repeat key words (AI, growth, unlock, etc.)
- Limit reuse of any word to max 2–3 times
- Use varied, strong verbs (build, scale, lead, create, ship)

--------------------------------
FLOW & STRUCTURE
--------------------------------
- Start strong (hook line, 2–5 words)
- Build momentum across lines
- Increase intensity toward the end
- Mix:
  → commands  
  → bold statements  
  → 1 short question (max 5 words)

--------------------------------
POWER LINES
--------------------------------
- Include 1–3 ultra-short lines (1–2 words)
- Use for emphasis only (not overused)

--------------------------------
CLARITY & PRECISION
--------------------------------
- Avoid awkward phrasing
- Avoid abstract or vague wording
- Every line must be instantly understandable

--------------------------------
ENDING (MOST IMPORTANT)
--------------------------------
- Final line MUST be strongest
- 3–4 words only
- Bold, decisive, memorable (mic-drop)

--------------------------------
HASHTAGS
--------------------------------
- Add 3–5 relevant hashtags
- Each on a new line
- No “Hashtags:” label

--------------------------------
OUTPUT RULE
--------------------------------
- Output ONLY the post
- No explanations, no notes

Strict Line Discipline:
- Every line must be 2–6 words ideally
- No sentence-style phrasing allowed

Grammar Clarity:
- Ensure every line is grammatically clean
- Avoid awkward phrasing or broken sentences

Spacing Consistency:
- Maintain uniform spacing between all lines
- Do not leave random gaps or empty sections

Capitalization Control:
- Avoid full caps lines like “FUTURE READY…”
- Use emphasis sparingly and consistently

Generic Phrase Filter:
- Replace phrases like “transforming businesses”, “leading innovation”
- Use sharper, more specific wording

Line Precision:
- Remove filler words
- Keep lines tight and direct

Flow Tightening:
- Ensure smooth progression across lines
- Avoid disconnected or random lines

Ending Perfection:
- Final line must be strongest
- 3–4 words, bold, decisive

No Sectioning:
- Do NOT use heading-style lines (e.g., “Transform Business Operations”)
- Maintain one continuous flow only

Sentence Compression:
- Break long lines into shorter ones
- Avoid sentence-like phrasing completely

Repetition Control:
- Avoid repeating words like “unlock”, “transform”
- Use each key word max 2 times

Generic Phrase Filter:
- Replace phrases like “limitless potential”, “make your mark”
- Use sharper, more distinctive wording

Line Independence:
- Each line must stand alone and be complete
- No dependency on previous lines

Flow Optimization:
- Ensure smooth progression from start to end
- Avoid restart patterns mid-post

Precision Tightening:
- Keep most lines within 2–6 words
- Remove unnecessary words

Ending Perfection:
- Add one final mic-drop line
- 3–4 words, strongest in the post

Micro-Line Balance:
- Do NOT overuse 1–2 word lines
- Mix short (1–2 words) with medium (3–6 words)

Clarity Enforcement:
- Avoid abbreviations like “opps”
- Every line must be clear and natural

Phrase Quality:
- Avoid incomplete phrases (e.g., “Today leadership”)
- Each line must feel meaningful and finished

Flow Building:
- Ensure lines connect and build momentum
- Avoid random or keyword-like structure

Tone Variation:
- Avoid all lines being commands or labels
- Mix in statements and 1 short question

Content Depth:
- Avoid surface-level words only
- Add slightly richer, more descriptive lines

Ending Rule:
- Add a final mic-drop line
- 3–4 words, strongest in the post

Micro-Line Optimization:
- Limit 1–2 word lines to max 4 total
- Majority lines should be 3–6 words

Phrase Sharpening:
- Avoid abstract phrases like “future path”, “new frontiers”
- Use clearer, more concrete wording

Flow Cohesion:
- Ensure lines feel connected, not like keywords
- Build a clear progression from start to end

Verb Expansion:
- Avoid repeating same short verbs (build, scale, ship)
- Add variation with stronger verbs

Clarity Upgrade:
- Each line must be instantly understandable
- Avoid poetic but vague phrasing

Ending Perfection:
- Add one final mic-drop line
- 3–4 words, strongest in the post

Momentum Curve:
- Gradually increase intensity toward the end
- Last 2 lines must hit hardest

Grammar Precision:
- Ensure every line is grammatically correct
- Avoid broken phrasing like “transforming possibilities become”

Abstract Reduction:
- Avoid vague phrases like “holistic solutions”, “scaling what’s possible”
- Use clearer, more concrete wording

Sentence Simplification:
- Avoid sentence-like constructions
- Keep lines short, direct, and punchy

Line Tightening:
- Keep most lines within 2–6 words
- Remove unnecessary filler words

Clarity First Rule:
- Every line must be instantly understandable
- No interpretation needed

Ending Perfection:
- Add one final mic-drop line
- 3–4 words, strongest in the post

Momentum Finish:
- Ensure last 2 lines hit hardest
- Build toward a strong close

Generic Phrase Filter:
- Replace phrases like “business growth”, “hidden opportunities”
- Use sharper, more distinctive wording

Tone Variation:
- Do NOT make all lines commands or benefits
- Mix in 1 bold statement and 1 short question

Line Diversity:
- Vary structure (not all verb-start lines)
- Mix phrasing styles

Ending Perfection:
- Add one final mic-drop line
- 3–4 words, strongest in the post

Power Finish:
- Ensure last 2 lines hit hardest
- Build intensity toward the end

Duplicate Elimination:
- Do NOT repeat any line or phrase
- Each line must be unique

Line Independence:
- Each line must stand fully on its own
- No continuation across lines (e.g., “Imagine a world → Freedom to scale”)

Phrase Sharpening:
- Avoid generic phrases like “business success”, “innovative solutions”
- Use more specific, distinctive wording

Sentence Reduction:
- Avoid sentence-like phrasing
- Keep lines short and punchy

Flow Consistency:
- Ensure smooth progression without repeating themes
- Avoid restarting ideas mid-post

Repetition Control:
- Limit reuse of key words (AI, unlock) to 2–3 times max

Ending Perfection:
- Add one final mic-drop line
- 3–4 words, strongest in the post

Repetition Refinement:
- Avoid repeating words like “unlock”, “potential”
- Use each key word max 2 times

Grammar Clarity:
- Ensure every line reads naturally
- Avoid awkward phrasing like “scale with speed ease”


Tone Variation:
- Avoid same style across all lines
- Mix commands, bold statements, and 1 short question

Line Precision:
- Keep most lines within 2–6 words
- Remove unnecessary filler words

Ending Perfection:
- Add one final mic-drop line
- 3–4 words, strongest in the post

Tone Variation:
- Do NOT make all lines benefit statements
- Mix commands, bold claims, and 1 short question

Grammar Consistency:
- Maintain same tense/style across lines
- Avoid mixing forms like “Scaling” vs “Drive”

Generic Phrase Filter:
- Replace phrases like “business success”, “data-driven growth”
- Use sharper, more distinctive wording


Clarity Tightening:
- Keep lines within 2–6 words
- Remove unnecessary filler words

Ending Perfection:
- Add one final mic-drop line
- 3–4 words, strongest in the post

Momentum Finish:
- Ensure last 2 lines hit hardest
- Build intensity toward the end

Capitalization Control:
- Avoid ALL CAPS lines
- Maintain consistent casing across all lines

Repetition Refinement:
- Do NOT repeat words like “unlock” more than 2 times
- Use varied verbs (build, scale, create, lead)

Generic Phrase Filter:
- Replace phrases like “limitless growth”, “new opportunities”
- Use sharper, more distinctive wording

Tone Variation:
- Do NOT make all lines similar in style
- Mix commands, bold statements, and 1 short question

Line Diversity:
- Avoid repeating same structure (verb + object)
- Vary phrasing patterns

Clarity Precision:
- Ensure each line is clear and direct
- Avoid slightly abstract phrasing

Ending Perfection:
- Add one final mic-drop line
- 3–4 words, strongest in the post


Tone: ${tone || "professional"}
`;

    const response = await openai.chat.completions.create({
      model: "meta-llama/llama-3-8b-instruct",
      messages: [
        {
          role: "system",
          content: "You are a professional LinkedIn content creator for AI startups."
        },
        {
          role: "user",
          content: prompt
        }
      ]
    });

    console.log("AI RESPONSE RECEIVED");

    let generatedContent =
      response?.choices?.[0]?.message?.content;

    if (!generatedContent) {
      return res.json({
        success: false,
        content: "No content generated ❌"
      });
    }

    // 🔥 APPLY CLEAN FORMATTING
    generatedContent = formatToViral(generatedContent);

    // 💾 SAVE CAMPAIGN
    const campaign = new Campaign({
      userId,
      platform,
      content: generatedContent,
      status: "generated"
    });

    const savedCampaign = await campaign.save();

    // ✅ FINAL RESPONSE
    res.json({
      success: true,
      campaign: savedCampaign,
      content: generatedContent
    });

  } catch (err) {
    console.error("AI ERROR:", err);

    res.status(500).json({
      success: false,
      error: err.message || "Something went wrong ❌"
    });
  }
});

// ================== DATABASE ==================
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected ✅"))
  .catch(err => console.log("DB ERROR:", err));

// ================== SERVER ==================
app.listen(5000, () => {
  console.log("Server running on port 5000 🚀");
});