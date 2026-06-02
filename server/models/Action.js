const mongoose = require('mongoose');

const actionSchema = new mongoose.Schema({
  emailId:       { type: String, required: true },
  emailFrom:     { type: String },
  emailSubject:  { type: String },
  priority:      { type: String, enum: ['Urgent', 'Requires Action', 'FYI'] },
  summary:       [String],
  actionType:    { type: String, enum: ['reply', 'calendar', 'task'] },
  actionLabel:   { type: String },
  actionContent: { type: String },
  executedAt:    { type: Date, default: Date.now },
})

module.exports = mongoose.model('Action', actionSchema);