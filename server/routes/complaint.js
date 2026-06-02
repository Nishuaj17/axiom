const express = require('express');
const router = express.Router();
const Groq = require('groq-sdk');
const mongoose = require('mongoose');

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const complaintSchema = new mongoose.Schema({
  ticketId:   { type: Number, unique: true },
  userName:   { type: String, required: true },
  category:   { type: String, enum: ['Water', 'Electricity', 'Road', 'Garbage', 'Other'] },
  priority:   { type: String, enum: ['Low', 'Medium', 'High'] },
  status:     { type: String, enum: ['Pending', 'InProgress', 'Resolved'], default: 'Pending' },
  description:{ type: String },
  aiSuggestion: { type: String },
  timestamp:  { type: Date, default: Date.now },
})

const Complaint = mongoose.models.Complaint || mongoose.model('Complaint', complaintSchema)

const getNextTicketId = async () => {
  const last = await Complaint.findOne().sort({ ticketId: -1 })
  return last ? last.ticketId + 1 : 1001
}

router.post('/register', async (req, res) => {
  const { userName, category, priority, description } = req.body
  if (!userName || !category || !priority) return res.status(400).json({ error: 'userName, category, priority required' })
  try {
    const ticketId = await getNextTicketId()

    // AI suggestion
    let aiSuggestion = ''
    try {
      const result = await groq.chat.completions.create({
        model: 'llama-3.3-70b-versatile',
        messages: [{
          role: 'user',
          content: `A citizen has filed a ${priority} priority ${category} complaint: "${description || 'No description'}". Give a one-sentence actionable resolution suggestion for the municipal officer. Be direct and specific.`
        }],
        max_tokens: 100,
      })
      aiSuggestion = result.choices[0].message.content.trim()
    } catch { aiSuggestion = 'Assign to relevant department for inspection.' }

    const complaint = new Complaint({ ticketId, userName, category, priority, description, aiSuggestion })
    await complaint.save()
    res.json(complaint)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Registration failed' })
  }
})

router.get('/list', async (req, res) => {
  try {
    const complaints = await Complaint.find().sort({ timestamp: -1 })
    res.json(complaints)
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch' })
  }
})

router.patch('/update/:ticketId', async (req, res) => {
  const { status, priority } = req.body
  try {
    const update = {}
    if (status) update.status = status
    if (priority) update.priority = priority
    const complaint = await Complaint.findOneAndUpdate({ ticketId: parseInt(req.params.ticketId) }, update, { new: true })
    if (!complaint) return res.status(404).json({ error: 'Ticket not found' })
    res.json(complaint)
  } catch (err) {
    res.status(500).json({ error: 'Update failed' })
  }
})

router.get('/analytics', async (req, res) => {
  try {
    const all = await Complaint.find()
    res.json({
      total:       all.length,
      pending:     all.filter(c => c.status === 'Pending').length,
      inProgress:  all.filter(c => c.status === 'InProgress').length,
      resolved:    all.filter(c => c.status === 'Resolved').length,
      highPriority:all.filter(c => c.priority === 'High').length,
      byCategory:  ['Water','Electricity','Road','Garbage','Other'].map(cat => ({
        category: cat,
        count: all.filter(c => c.category === cat).length
      }))
    })
  } catch (err) {
    res.status(500).json({ error: 'Analytics failed' })
  }
})

module.exports = router;