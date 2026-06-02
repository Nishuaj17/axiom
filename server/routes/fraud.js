const express = require('express');
const router = express.Router();

function detectFraud(transactions) {
  const accounts = {}

  transactions.forEach(tx => {
    if (!accounts[tx.accountId]) {
      accounts[tx.accountId] = { transactions: [], flags: new Set() }
    }
    accounts[tx.accountId].transactions.push(tx)
  })

  const results = []

  Object.entries(accounts).forEach(([accountId, data]) => {
    const txs = data.transactions.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp))
    const reasons = new Set()
    const riskFactors = { highValue: 0, cityChanges: 0, deviceSwitches: 0, totalSpend: 0 }

    // Rule 1 — high daily total
    const dailyTotals = {}
    txs.forEach(tx => {
      const day = tx.timestamp.split('T')[0]
      dailyTotals[day] = (dailyTotals[day] || 0) + tx.amount
      if (tx.amount > 50000) riskFactors.highValue++
    })
    Object.values(dailyTotals).forEach(total => {
      if (total > 50000) reasons.add('High daily transaction amount')
    })

    // Rule 2 — multiple transactions within 1 minute
    for (let i = 0; i < txs.length - 1; i++) {
      const t1 = new Date(txs[i].timestamp)
      let count = 1
      for (let j = i + 1; j < txs.length; j++) {
        const t2 = new Date(txs[j].timestamp)
        if ((t2 - t1) <= 60000) count++
        else break
      }
      if (count > 3) {
        reasons.add('Multiple transactions within short time')
        break
      }
    }

    // Rule 3 — different cities within 30 minutes
    for (let i = 0; i < txs.length - 1; i++) {
      for (let j = i + 1; j < txs.length; j++) {
        const t1 = new Date(txs[i].timestamp)
        const t2 = new Date(txs[j].timestamp)
        if ((t2 - t1) <= 1800000 && txs[i].city !== txs[j].city) {
          reasons.add('Transactions from different cities in short duration')
          riskFactors.cityChanges++
          break
        }
      }
    }

    // risk score
    riskFactors.totalSpend = Object.values(dailyTotals).reduce((a, b) => a + b, 0)
    const totalSpendFactor = riskFactors.totalSpend > 200000 ? 10 : riskFactors.totalSpend > 100000 ? 5 : 0
    const score = (riskFactors.highValue * 5) + (riskFactors.cityChanges * 7) + (riskFactors.deviceSwitches * 4) + totalSpendFactor

    const severity = score >= 51 ? 'Fraud Alert' : score >= 31 ? 'High Risk' : score >= 16 ? 'Suspicious' : 'Safe'

    results.push({
      accountId,
      totalTransactions: txs.length,
      totalAmount: riskFactors.totalSpend,
      score,
      severity,
      reasons: [...reasons],
      flagged: reasons.size > 0,
      transactions: txs,
    })
  })

  return results.sort((a, b) => b.score - a.score)
}

router.post('/analyze', (req, res) => {
  const { transactions } = req.body
  if (!transactions || !transactions.length) return res.status(400).json({ error: 'transactions array required' })
  try {
    const results = detectFraud(transactions)
    res.json({ results, flagged: results.filter(r => r.flagged).length, total: results.length })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Analysis failed' })
  }
})

router.get('/sample', (req, res) => {
  const now = new Date('2026-02-19T10:00:00')
  const ts = (offset) => new Date(now.getTime() + offset * 1000).toISOString()
  res.json({
    transactions: [
      { accountId: 'ACC001', amount: 55000, timestamp: ts(0),    city: 'Delhi',   transactionType: 'DEBIT'  },
      { accountId: 'ACC001', amount: 60000, timestamp: ts(30),   city: 'Mumbai',  transactionType: 'DEBIT'  },
      { accountId: 'ACC001', amount: 45000, timestamp: ts(60),   city: 'Delhi',   transactionType: 'DEBIT'  },
      { accountId: 'ACC002', amount: 1000,  timestamp: ts(0),    city: 'Chennai', transactionType: 'CREDIT' },
      { accountId: 'ACC002', amount: 1500,  timestamp: ts(20),   city: 'Chennai', transactionType: 'DEBIT'  },
      { accountId: 'ACC002', amount: 2000,  timestamp: ts(40),   city: 'Chennai', transactionType: 'DEBIT'  },
      { accountId: 'ACC002', amount: 1200,  timestamp: ts(50),   city: 'Chennai', transactionType: 'DEBIT'  },
      { accountId: 'ACC003', amount: 80000, timestamp: ts(0),    city: 'Pune',    transactionType: 'DEBIT'  },
      { accountId: 'ACC003', amount: 75000, timestamp: ts(3600), city: 'Pune',    transactionType: 'DEBIT'  },
      { accountId: 'ACC004', amount: 500,   timestamp: ts(0),    city: 'Kolkata', transactionType: 'CREDIT' },
      { accountId: 'ACC004', amount: 300,   timestamp: ts(7200), city: 'Kolkata', transactionType: 'DEBIT'  },
    ]
  })
})

module.exports = router;