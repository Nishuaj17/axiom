const express = require('express');
const router = express.Router();
const multer = require('multer');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const Expense = require('../models/Expense');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '../uploads')),
  filename: (req, file, cb) => cb(null, `receipt-${Date.now()}-${file.originalname}`),
})
const upload = multer({ storage })

// routing logic
const getInitialStatus = (amount) => {
  if (amount < 100)  return 'Auto Approved'
  if (amount < 1000) return 'Pending Manager'
  return 'Pending Manager' // needs manager first, then finance
}

// POST submit expense
router.post('/submit', upload.single('receipt'), async (req, res) => {
  const { employeeName, employeeEmail, department, category, amount, description } = req.body
  if (!employeeName || !amount) return res.status(400).json({ error: 'Name and amount required' })

  const parsedAmount = parseFloat(amount)
  const status = getInitialStatus(parsedAmount)

  const auditTrail = [{
    action: 'Expense Submitted',
    by: employeeName,
    role: 'Employee',
    comment: `Submitted expense of $${parsedAmount}`,
  }]

  if (status === 'Auto Approved') {
    auditTrail.push({
      action: 'Auto Approved',
      by: 'AXIOM System',
      role: 'System',
      comment: 'Amount under $100 — auto approved per policy',
    })
  }

  try {
    const expense = new Expense({
      expenseId: `EXP-${uuidv4().slice(0, 8).toUpperCase()}`,
      employeeName,
      employeeEmail,
      department,
      category,
      amount: parsedAmount,
      description,
      receiptUrl: req.file ? `/uploads/${req.file.filename}` : null,
      status,
      managerApproval: status === 'Auto Approved' ? 'Approved' : 'Pending',
      financeApproval: parsedAmount >= 1000 ? 'Pending' : 'Not Required',
      auditTrail,
    })
    await expense.save()

    const io = req.app.get('io')
    io.emit('new_expense', expense)

    res.json(expense)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Submission failed' })
  }
})

// GET all expenses
router.get('/expenses', async (req, res) => {
  try {
    const expenses = await Expense.find().sort({ createdAt: -1 })
    res.json(expenses)
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch expenses' })
  }
})

// GET single expense
router.get('/expenses/:id', async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.id)
    if (!expense) return res.status(404).json({ error: 'Not found' })
    res.json(expense)
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch expense' })
  }
})

// PATCH manager action
router.patch('/expenses/:id/manager', async (req, res) => {
  const { action, managerName, comment } = req.body
  try {
    const expense = await Expense.findById(req.params.id)
    if (!expense) return res.status(404).json({ error: 'Not found' })

    expense.managerApproval = action
    expense.auditTrail.push({
      action: `Manager ${action}`,
      by: managerName || 'Manager',
      role: 'Manager',
      comment: comment || '',
    })

    if (action === 'Rejected') {
      expense.status = 'Rejected'
    } else if (action === 'Approved') {
      if (expense.amount >= 1000) {
        expense.status = 'Pending Finance'
        expense.financeApproval = 'Pending'
      } else {
        expense.status = 'Approved'
      }
    }

    await expense.save()
    const io = req.app.get('io')
    io.emit('expense_updated', expense)
    res.json(expense)
  } catch (err) {
    res.status(500).json({ error: 'Update failed' })
  }
})

// PATCH finance action
router.patch('/expenses/:id/finance', async (req, res) => {
  const { action, adminName, comment } = req.body
  try {
    const expense = await Expense.findById(req.params.id)
    if (!expense) return res.status(404).json({ error: 'Not found' })

    expense.financeApproval = action
    expense.status = action === 'Approved' ? 'Approved' : 'Rejected'
    expense.auditTrail.push({
      action: `Finance ${action}`,
      by: adminName || 'Finance Admin',
      role: 'Finance Admin',
      comment: comment || '',
    })

    await expense.save()
    const io = req.app.get('io')
    io.emit('expense_updated', expense)
    res.json(expense)
  } catch (err) {
    res.status(500).json({ error: 'Update failed' })
  }
})

module.exports = router;