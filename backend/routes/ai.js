const express = require("express");
const router = express.Router();
const OpenAI = require("openai");

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// POST /api/ai/analyze - Analyze product history for insights
router.post("/analyze", async (req, res) => {
  try {
    const { productHistory, productName, currentPrice, origin } = req.body;

    if (!productHistory || !Array.isArray(productHistory)) {
      return res.status(400).json({ error: "Product history is required and must be an array" });
    }

    // Prepare the data for analysis
    const historyText = productHistory.map(step =>
      `${step.stage}: ${step.location} (${new Date(step.timestamp).toLocaleDateString()}) - ${step.notes || 'No notes'}`
    ).join('\n');

    const prompt = `
You are an AI analyst for an agriculture supply chain platform. Analyze the following product journey and provide insights.

Product: ${productName || 'Unknown Product'}
Origin: ${origin || 'Unknown'}
Current Price: ${currentPrice || 'Unknown'}

Product History:
${historyText}

Please provide insights in the following categories:
1. Price Changes: Analyze any price fluctuations and their implications
2. Delays: Identify any potential delays in the supply chain
3. Suspicious Activity: Flag any unusual patterns or potential fraud indicators
4. Recommendations: Suggest improvements or actions to optimize the supply chain

Keep your response concise but informative, using bullet points for clarity. Focus on actionable insights.
`;

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: "You are a supply chain analyst specializing in agriculture products. Provide clear, actionable insights based on product journey data."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      max_tokens: 500,
      temperature: 0.7,
    });

    const insights = completion.choices[0].message.content;

    res.json({
      success: true,
      insights: insights,
      analyzedAt: new Date().toISOString()
    });

  } catch (error) {
    console.error('AI Analysis error:', error);

    // Fallback response if OpenAI fails
    const fallbackInsights = `
## AI Analysis Unavailable
We're currently unable to generate AI insights. This could be due to:
- API service temporarily unavailable
- Missing API configuration

**Basic Analysis:**
- Product has ${req.body.productHistory?.length || 0} recorded steps in its journey
- Origin: ${req.body.origin || 'Not specified'}
- Current Price: ${req.body.currentPrice || 'Not specified'}

Please try again later or contact support if the issue persists.
`;

    res.status(500).json({
      error: "AI analysis failed",
      insights: fallbackInsights,
      fallback: true
    });
  }
});

module.exports = router;