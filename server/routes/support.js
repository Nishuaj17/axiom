const express = require('express');
const router = express.Router();
const Groq = require('groq-sdk');
const { v4: uuidv4 } = require('uuid');
const Ticket = require('../models/Ticket');

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// POST — chat message, get AI response
router.post('/chat', async (req, res) => {
  const { message, history, userName } = req.body
  if (!message) return res.status(400).json({ error: 'Message required' })

  try {
    const prompt = `You are a helpful customer support chatbot for AXIOM platform. Your job is to:
1. Understand the user's issue
2. Try to resolve it with helpful information
3. If you cannot resolve it, tell the user you will create a support ticket

Keep responses concise and friendly. If the issue seems complex or the user is frustrated, offer to escalate.

Conversation history:
${history?.map(m => `${m.role === 'user' ? 'User' : 'Bot'}: ${m.content}`).join('\n') || 'No previous messages'}

User: ${message}

Respond with a JSON object:
{
  "response": "your helpful response here",
  "resolved": true or false,
  "shouldEscalate": true if the issue needs a human agent,
  "severity": "Low" or "Medium" or "High",
  "category": "Billing" or "Technical" or "General" or "Refund" or "Account"
}`

    const result = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.4,
    })

    const raw = result.choices[0].message.content
    const cleaned = raw.replace(/```json|```/g, '').trim()
    const parsed = JSON.parse(cleaned)
    res.json(parsed)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Chat failed' })
  }
})

// POST — create ticket
router.post('/ticket', async (req, res) => {
  const { name, email, transcript, severity, category } = req.body
  try {
    const ticket = new Ticket({
      ticketId:   `TKT-${uuidv4().slice(0, 8).toUpperCase()}`,
      name,
      email,
      category:   category || 'General',
      severity:   severity || 'Low',
      transcript,
    })
    await ticket.save()

    // notify agent dashboard via socket
    const io = req.app.get('io')
    io.emit('new_ticket', ticket)

    res.json(ticket)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Ticket creation failed' })
  }
})

// GET — all tickets
router.get('/tickets', async (req, res) => {
  try {
    const tickets = await Ticket.find().sort({ createdAt: -1 })
    res.json(tickets)
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch tickets' })
  }
})

// PATCH — update ticket status
router.patch('/ticket/:id', async (req, res) => {
  try {
    const { status, claimedBy } = req.body
    const update = { status }
    if (claimedBy) update.claimedBy = claimedBy
    if (status === 'Resolved') update.resolvedAt = new Date()

    const ticket = await Ticket.findByIdAndUpdate(req.params.id, update, { new: true })
    const io = req.app.get('io')
    io.emit('ticket_updated', ticket)
    res.json(ticket)
  } catch (err) {
    res.status(500).json({ error: 'Update failed' })
  }
})

module.exports = router;