const express = require('express');
const router = express.Router();

function analyzeLogs(logs) {
  const entities = {}
  const WINDOW = 5 * 60 * 1000

  logs.forEach(log => {
    const { userId, ipAddress, eventType, statusCode, timestamp } = log
    const ts = new Date(timestamp).getTime()

    if (!entities[userId]) {
      entities[userId] = { logs: [], failedLogins: 0, uniqueResources: new Set(), distinctIPs: new Set() }
    }

    const e = entities[userId]
    e.logs.push({ ...log, ts })
    e.distinctIPs.add(ipAddress)

    if (eventType === 'LOGIN' && statusCode === 'FAILED') e.failedLogins++
    if (log.resourceId && log.resourceId !== '-') e.uniqueResources.add(log.resourceId)
  })

  const results = []

  Object.entries(entities).forEach(([userId, data]) => {
    const txs = data.logs.sort((a, b) => a.ts - b.ts)
    const reasons = []

    // sliding window checks
    for (let i = 0; i < txs.length; i++) {
      const windowLogs = txs.filter(l => l.ts >= txs[i].ts && l.ts <= txs[i].ts + WINDOW)

      const failedInWindow   = windowLogs.filter(l => l.eventType === 'LOGIN' && l.statusCode === 'FAILED').length
      const uniqueResInWindow = new Set(windowLogs.map(l => l.resourceId).filter(r => r && r !== '-')).size
      const distinctIPsInWindow = new Set(windowLogs.map(l => l.ipAddress)).size

      if (failedInWindow > 5)    reasons.push('More than 5 failed logins within 5 minutes')
      if (uniqueResInWindow > 10) reasons.push('Accessed more than 10 unique resources in 5 minutes')
      if (distinctIPsInWindow > 3) reasons.push('More than 3 different IPs used within 5 minutes')
    }

    const uniqueReasons = [...new Set(reasons)]
    const failedAttempts = data.logs.filter(l => l.eventType === 'LOGIN' && l.statusCode === 'FAILED').length
    const uniqueResources = data.uniqueResources.size
    const distinctIPs = data.distinctIPs.size

    const score = (failedAttempts * 3) + (uniqueResources * 2) + (distinctIPs * 4)
    const severity = score >= 31 ? 'Critical Threat' : score >= 21 ? 'High Risk' : score >= 11 ? 'Suspicious' : 'Normal'

    results.push({
      userId,
      totalLogs:    data.logs.length,
      failedAttempts,
      uniqueResources,
      distinctIPs,
      score,
      severity,
      reasons: uniqueReasons,
      flagged: uniqueReasons.length > 0,
      logs: data.logs,
    })
  })

  return results.sort((a, b) => b.score - a.score)
}

router.post('/analyze', (req, res) => {
  const { logs } = req.body
  if (!logs || !logs.length) return res.status(400).json({ error: 'logs array required' })
  try {
    const results = analyzeLogs(logs)
    res.json({
      results,
      flagged: results.filter(r => r.flagged).length,
      critical: results.filter(r => r.severity === 'Critical Threat').length,
      total: results.length,
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Analysis failed' })
  }
})

router.get('/sample', (req, res) => {
  const now = new Date('2026-01-01T10:00:00').getTime()
  const ts = (offset) => new Date(now + offset * 1000).toISOString()
  res.json({
    logs: [
      { userId: 'U101', ipAddress: '192.168.1.10', eventType: 'LOGIN',    resourceId: '-',   statusCode: 'FAILED',  timestamp: ts(0)   },
      { userId: 'U101', ipAddress: '192.168.1.10', eventType: 'LOGIN',    resourceId: '-',   statusCode: 'FAILED',  timestamp: ts(30)  },
      { userId: 'U101', ipAddress: '192.168.1.11', eventType: 'LOGIN',    resourceId: '-',   statusCode: 'FAILED',  timestamp: ts(60)  },
      { userId: 'U101', ipAddress: '192.168.1.12', eventType: 'LOGIN',    resourceId: '-',   statusCode: 'FAILED',  timestamp: ts(90)  },
      { userId: 'U101', ipAddress: '192.168.1.13', eventType: 'LOGIN',    resourceId: '-',   statusCode: 'FAILED',  timestamp: ts(120) },
      { userId: 'U101', ipAddress: '192.168.1.14', eventType: 'LOGIN',    resourceId: '-',   statusCode: 'FAILED',  timestamp: ts(150) },
      { userId: 'U101', ipAddress: '192.168.1.10', eventType: 'ACCESS',   resourceId: 'R1',  statusCode: 'SUCCESS', timestamp: ts(200) },
      { userId: 'U102', ipAddress: '10.0.0.1',     eventType: 'LOGIN',    resourceId: '-',   statusCode: 'SUCCESS', timestamp: ts(0)   },
      { userId: 'U102', ipAddress: '10.0.0.1',     eventType: 'ACCESS',   resourceId: 'R1',  statusCode: 'SUCCESS', timestamp: ts(10)  },
      { userId: 'U102', ipAddress: '10.0.0.1',     eventType: 'ACCESS',   resourceId: 'R2',  statusCode: 'SUCCESS', timestamp: ts(20)  },
      { userId: 'U102', ipAddress: '10.0.0.1',     eventType: 'ACCESS',   resourceId: 'R3',  statusCode: 'SUCCESS', timestamp: ts(30)  },
      { userId: 'U103', ipAddress: '172.16.0.1',   eventType: 'LOGIN',    resourceId: '-',   statusCode: 'SUCCESS', timestamp: ts(0)   },
      { userId: 'U103', ipAddress: '172.16.0.1',   eventType: 'DOWNLOAD', resourceId: 'F1',  statusCode: 'SUCCESS', timestamp: ts(100) },
    ]
  })
})

module.exports = router;