const express = require('express');
const router = express.Router();
const Groq = require('groq-sdk');
const Action = require('../models/Action');

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const EMAILS = [
  {
    id: 1,
    from: 'rajesh.sharma@vendorco.in',
    name: 'Rajesh Sharma',
    subject: 'Invoice #INV-2024-089 — Payment Due',
    body: `Hi,\n\nPlease find attached Invoice #INV-2024-089 for ₹85,000 for the web development services delivered in March 2026. Payment is due by June 10, 2026.\n\nKindly confirm receipt and expected payment date.\n\nRegards,\nRajesh Sharma\nVendorCo`,
    time: '9:02 AM', read: false,
  },
  {
    id: 2,
    from: 'priya@designstudio.io',
    name: 'Priya Sharma',
    subject: 'Project kickoff meeting — can we schedule for next week?',
    body: `Hello,\n\nI hope you are doing well. We are ready to kick off the new branding project. Would Tuesday or Wednesday next week work for you? Preferably between 10 AM and 2 PM.\n\nPlease also bring the brand guidelines document and the Q2 budget approval.\n\nLooking forward to it!\n\nPriya`,
    time: '10:15 AM', read: false,
  },
  {
    id: 3,
    from: 'angry.customer@gmail.com',
    name: 'Amit Verma',
    subject: 'Completely unacceptable service — I want a refund NOW',
    body: `This is absolutely unacceptable. I placed Order #ORD-5521 three weeks ago and it still hasn't arrived. I have called your support line 4 times and no one helps me. If I don't get a resolution and full refund of ₹12,500 within 24 hours I am filing a consumer complaint and disputing the charge with my bank.\n\nAMIT VERMA`,
    time: '11:30 AM', read: false,
  },
  {
    id: 4,
    from: 'ceo@bigclient.com',
    name: 'Sarah Mitchell',
    subject: 'Contract renewal — need your decision by EOD Friday',
    body: `Hi,\n\nOur annual contract worth $240,000 is up for renewal. We are evaluating two vendors this week and need your final proposal and pricing by EOD Friday.\n\nIf we don't hear back we will move forward with the other vendor.\n\nSarah Mitchell\nCEO, BigClient Inc`,
    time: '1:45 PM', read: false,
  },
  {
    id: 5,
    from: 'hr@company.com',
    name: 'HR Department',
    subject: 'Travel approval request — Client visit Mumbai June 15',
    body: `Hi,\n\nI need travel approval for a client visit to Mumbai on June 15, 2026.\n\nEstimated expenses:\n- Flight: ₹8,500\n- Hotel (1 night): ₹4,500\n- Local travel: ₹1,000\nTotal: ₹14,000\n\nThe visit is to close the TechCorp deal. Please approve at your earliest.\n\nThanks`,
    time: '3:00 PM', read: true,
  },
]

async function runAgentPipeline(email) {
  const prompt = `You are a multi-agent AI orchestration system. Analyze this business email and return a detailed JSON workflow plan.

Email:
From: ${email.from}
Subject: ${email.subject}
Body: ${email.body}

You must respond ONLY with a valid JSON object. No markdown, no explanation.

{
  "classifierAgent": {
    "intent": "one of: invoice | support_ticket | meeting_request | approval_request | contract | follow_up | churn_risk | task_request | general",
    "confidence": 0.0 to 1.0,
    "sentiment": "positive | neutral | negative | urgent",
    "priority": "Critical | High | Medium | Low"
  },
  "extractorAgent": {
    "entities": {
      "amounts": ["list of monetary amounts mentioned"],
      "dates": ["list of dates or deadlines mentioned"],
      "people": ["list of people mentioned"],
      "actions": ["list of specific actions required"],
      "references": ["invoice numbers, order IDs, contract refs etc"]
    },
    "summary": ["bullet 1", "bullet 2", "bullet 3"]
  },
  "policyAgent": {
    "flags": ["list of policy flags e.g. high value transaction, SLA breach risk, VIP client, churn risk"],
    "escalationRequired": true or false,
    "escalationReason": "reason if escalation required or null"
  },
  "workflowAgent": {
    "workflowType": "one of: create_ticket | create_task | route_approval | schedule_meeting | process_invoice | send_followup | escalate_to_team",
    "workflowTitle": "short title for the workflow",
    "workflowSteps": ["step 1", "step 2", "step 3", "step 4"],
    "assignTo": "which team or role should handle this",
    "deadline": "extracted or inferred deadline or null",
    "module": "which AXIOM module this connects to: support_desk | procurement | email | complaint_desk or null"
  },
  "responseAgent": {
    "draftSubject": "Re: original subject",
    "draftBody": "professional email reply draft",
    "followUpRequired": true or false,
    "followUpAfterDays": number or null,
    "followUpMessage": "follow up message if required or null"
  }
}`

  const result = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.2,
  })

  const raw = result.choices[0].message.content
  const cleaned = raw.replace(/```json|```/g, '').trim()
  return JSON.parse(cleaned)
}

// GET all emails
router.get('/', (req, res) => res.json(EMAILS))

// POST analyze mock email
router.post('/analyze/:id', async (req, res) => {
  const email = EMAILS.find(e => e.id === parseInt(req.params.id))
  if (!email) return res.status(404).json({ error: 'Email not found' })
  try {
    const pipeline = await runAgentPipeline(email)
    res.json({ email, pipeline })
  } catch (err) {
    console.error('Pipeline error:', err)
    res.status(500).json({ error: 'Agent pipeline failed' })
  }
})

// POST analyze custom email
router.post('/analyze/custom', async (req, res) => {
  const { from, subject, body } = req.body
  if (!body) return res.status(400).json({ error: 'Email body required' })
  const email = { id: 99, from: from || 'unknown@email.com', name: from || 'Unknown', subject: subject || '(No subject)', body, time: 'Now', read: false }
  try {
    const pipeline = await runAgentPipeline(email)
    res.json({ email, pipeline })
  } catch (err) {
    console.error('Pipeline error:', err)
    res.status(500).json({ error: 'Agent pipeline failed' })
  }
})

// POST execute workflow
router.post('/execute', async (req, res) => {
  const { email, pipeline, editedDraft } = req.body
  try {
    const action = new Action({
      emailId:       String(email.id),
      emailFrom:     email.from,
      emailSubject:  email.subject,
      priority:      pipeline.classifierAgent.priority,
      summary:       pipeline.extractorAgent.summary,
      actionType:    'reply',
      actionLabel:   pipeline.workflowAgent.workflowTitle,
      actionContent: editedDraft || pipeline.responseAgent.draftBody,
    })
    await action.save()
    res.json({ success: true, workflowType: pipeline.workflowAgent.workflowType })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Execution failed' })
  }
})

// GET approved actions
router.get('/approved', async (req, res) => {
  try {
    const actions = await Action.find().sort({ executedAt: -1 })
    res.json(actions)
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch' })
  }
})

module.exports = router;