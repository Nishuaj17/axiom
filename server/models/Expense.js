const mongoose = require('mongoose');

const auditSchema = new mongoose.Schema({
  action:    { type: String },
  by:        { type: String },
  role:      { type: String },
  comment:   { type: String },
  timestamp: { type: Date, default: Date.now },
})

const expenseSchema = new mongoose.Schema({
  expenseId:   { type: String, required: true, unique: true },
  employeeName:{ type: String, required: true },
  employeeEmail:{ type: String },
  department:  { type: String },
  category:    { type: String },
  amount:      { type: Number, required: true },
  description: { type: String },
  receiptUrl:  { type: String },
  status:      { type: String, enum: ['Auto Approved', 'Pending Manager', 'Pending Finance', 'Approved', 'Rejected'], default: 'Pending Manager' },
  managerApproval: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending' },
  financeApproval: { type: String, enum: ['Pending', 'Approved', 'Rejected', 'Not Required'], default: 'Not Required' },
  auditTrail:  [auditSchema],
  createdAt:   { type: Date, default: Date.now },
})

module.exports = mongoose.model('Expense', expenseSchema);