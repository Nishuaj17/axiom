const express = require('express');
const router = express.Router();
const Groq = require('groq-sdk');

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

router.post('/generate', async (req, res) => {
  const { name, category, material, weight, color, price, extras } = req.body
  if (!name) return res.status(400).json({ error: 'Product name is required' })

  try {
    const prompt = `You are an expert e-commerce copywriter and marketing specialist. Generate marketing copy for the following product and respond ONLY with a JSON object, no markdown, no explanation.

Product Details:
- Name: ${name}
- Category: ${category || 'General'}
- Material: ${material || 'Not specified'}
- Weight: ${weight || 'Not specified'}
- Color: ${color || 'Not specified'}
- Price: ${price || 'Not specified'}
- Additional Info: ${extras || 'None'}

Respond with this exact JSON structure:
{
  "seo": {
    "title": "SEO optimized product title",
    "description": "150-200 word SEO optimized product description for an online storefront. Include keywords naturally.",
    "metaDescription": "one sentence meta description under 160 characters"
  },
  "instagram": {
    "caption": "engaging instagram caption with emojis, under 150 words",
    "hashtags": ["tag1", "tag2", "tag3", "tag4", "tag5", "tag6", "tag7", "tag8", "tag9", "tag10"]
  },
  "linkedin": {
    "post": "professional linkedin post about this product, 100-150 words, business tone"
  },
  "tags": ["search tag 1", "search tag 2", "search tag 3", "search tag 4", "search tag 5", "search tag 6", "search tag 7", "search tag 8"]
}`

    const result = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
    })

    const raw = result.choices[0].message.content
    const cleaned = raw.replace(/```json|```/g, '').trim()
    const parsed = JSON.parse(cleaned)
    res.json(parsed)
  } catch (err) {
    console.error('Catalog Error:', err)
    res.status(500).json({ error: 'Copy generation failed' })
  }
})

module.exports = router;