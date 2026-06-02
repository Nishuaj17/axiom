const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  role:    { type: String, enum: ['user', 'bot'] },
  content: { type: String },
  time:    { type: Date, default: Date.now },
})

const ticketSchema = new mongoose.Schema({
  ticketId:    { type: String, required: true, unique: true },
  name:        { type: String, required: true },
  email:       { type: String },
  category:    { type: String },
  severity:    { type: String, enum: ['Low', 'Medium', 'High'] },
  status:      { type: String, enum: ['Open', 'In Progress', 'Resolved'], default: 'Open' },
  transcript:  [messageSchema],
  claimedBy:   { type: String, default: null },
  createdAt:   { type: Date, default: Date.now },
  resolvedAt:  { type: Date, default: null },
})

module.exports = mongoose.model('Ticket', ticketSchema);