const express = require('express');
const router = express.Router();

// Core allocation engine
function allocateOrders(slots, orders) {
  // build slot capacity map
  const slotMap = {}
  slots.forEach(slot => {
    slotMap[slot.slotId] = { ...slot, remaining: slot.capacity }
  })

  // sort orders by priority (1=High first)
  const sorted = [...orders].sort((a, b) => a.priority - b.priority)

  const results = []
  const slotKeys = slots.map(s => s.slotId) // chronological order

  for (const order of sorted) {
    const preferred = slotMap[order.preferredSlot]

    // try preferred slot first
    if (preferred && preferred.remaining > 0) {
      preferred.remaining--
      results.push({
        orderId: order.orderId,
        assignedSlot: order.preferredSlot,
        preferredSlot: order.preferredSlot,
        priority: order.priority,
        reallocated: false,
      })
      continue
    }

    // find next available slot in chronological order
    let assigned = false
    for (const slotId of slotKeys) {
      if (slotId === order.preferredSlot) continue
      if (slotMap[slotId].remaining > 0) {
        slotMap[slotId].remaining--
        results.push({
          orderId: order.orderId,
          assignedSlot: slotId,
          preferredSlot: order.preferredSlot,
          priority: order.priority,
          reallocated: true,
        })
        assigned = true
        break
      }
    }

    if (!assigned) {
      results.push({
        orderId: order.orderId,
        assignedSlot: null,
        preferredSlot: order.preferredSlot,
        priority: order.priority,
        reallocated: false,
        unassigned: true,
      })
    }
  }

  // build slot summary
  const slotSummary = slots.map(slot => ({
    ...slot,
    used: slot.capacity - slotMap[slot.slotId].remaining,
    remaining: slotMap[slot.slotId].remaining,
  }))

  return { results, slotSummary }
}

// POST allocate
router.post('/allocate', (req, res) => {
  const { slots, orders } = req.body
  if (!slots || !orders) return res.status(400).json({ error: 'slots and orders required' })
  if (!slots.length || !orders.length) return res.status(400).json({ error: 'slots and orders cannot be empty' })

  try {
    const result = allocateOrders(slots, orders)
    res.json(result)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Allocation failed' })
  }
})

// GET sample data
router.get('/sample', (req, res) => {
  res.json({
    slots: [
      { slotId: 'S1', time: '9AM–11AM',  capacity: 3 },
      { slotId: 'S2', time: '11AM–1PM',  capacity: 2 },
      { slotId: 'S3', time: '1PM–3PM',   capacity: 2 },
      { slotId: 'S4', time: '3PM–5PM',   capacity: 3 },
      { slotId: 'S5', time: '5PM–7PM',   capacity: 2 },
    ],
    orders: [
      { orderId: 'O1',  preferredSlot: 'S1', priority: 1 },
      { orderId: 'O2',  preferredSlot: 'S1', priority: 1 },
      { orderId: 'O3',  preferredSlot: 'S1', priority: 2 },
      { orderId: 'O4',  preferredSlot: 'S1', priority: 1 },
      { orderId: 'O5',  preferredSlot: 'S2', priority: 2 },
      { orderId: 'O6',  preferredSlot: 'S2', priority: 3 },
      { orderId: 'O7',  preferredSlot: 'S2', priority: 1 },
      { orderId: 'O8',  preferredSlot: 'S3', priority: 2 },
      { orderId: 'O9',  preferredSlot: 'S3', priority: 3 },
      { orderId: 'O10', preferredSlot: 'S5', priority: 1 },
      { orderId: 'O11', preferredSlot: 'S5', priority: 2 },
      { orderId: 'O12', preferredSlot: 'S5', priority: 2 },
      { orderId: 'O13', preferredSlot: 'S5', priority: 3 },
    ]
  })
})

module.exports = router;