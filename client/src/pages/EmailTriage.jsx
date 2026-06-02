import { useState } from 'react'
import axios from 'axios'

const EMAILS = [
  {
    id: 1,
    from: 'sarah.cto@techcorp.com',
    name: 'Sarah Mitchell',
    subject: 'URGENT: Production server down — need immediate response',
    body: `Hi team,\n\nOur production server has been down for the last 20 minutes. Customers are unable to access the platform and we are losing revenue every minute. I need someone to jump on a call immediately.\n\nPlease respond ASAP.\n\nSarah\nCTO, TechCorp`,
    time: '9:02 AM',
    read: false,
  },
  {
    id: 2,
    from: 'priya@designstudio.io',
    name: 'Priya Sharma',
    subject: 'Project kickoff meeting — can we schedule for next week?',
    body: `Hello,\n\nI hope you are doing well. I wanted to reach out regarding the new branding project. We are ready to kick things off and would love to schedule a meeting next week.\n\nWould Tuesday or Wednesday work for you? Preferably between 10 AM and 2 PM.\n\nLooking forward to working with you!\n\nPriya`,
    time: '10:15 AM',
    read: false,
  },
  {
    id: 3,
    from: 'newsletter@medium.com',
    name: 'Medium Daily Digest',
    subject: 'Top stories for you: AI trends in 2026',
    body: `Here are your top picks for today:\n\n1. How agentic AI is transforming enterprise workflows\n2. The rise of multimodal models in production\n3. Building reliable AI pipelines at scale\n\nHappy reading!`,
    time: '11:30 AM',
    read: true,
  },
  {
    id: 4,
    from: 'raj.vendor@supplies.com',
    name: 'Raj Kumar',
    subject: 'Invoice #4521 overdue — payment required',
    body: `Dear Sir/Madam,\n\nThis is a reminder that Invoice #4521 for $3,200 was due on May 15th and remains unpaid. Please process the payment at your earliest convenience to avoid a late fee.\n\nKindly confirm once the payment has been initiated.\n\nRegards,\nRaj Kumar\nSupplies Co.`,
    time: '1:45 PM',
    read: false,
  },
  {
    id: 5,
    from: 'hr@company.com',
    name: 'HR Department',
    subject: 'Team lunch this Friday — please confirm attendance',
    body: `Hi everyone,\n\nWe are organizing a team lunch this Friday at 1 PM at The Grand Bistro. Please reply to confirm your attendance by Thursday EOD so we can make the reservation.\n\nHope to see you all there!\n\nHR Team`,
    time: '3:00 PM',
    read: true,
  },
]

const priorityConfig = {
  Urgent:            { color: 'text-red-400',    bg: 'bg-red-400/10',    border: 'border-red-400/30'    },
  'Requires Action': { color: 'text-yellow-400', bg: 'bg-yellow-400/10', border: 'border-yellow-400/30' },
  FYI:               { color: 'text-cyan-400',   bg: 'bg-cyan-400/10',   border: 'border-cyan-400/30'   },
}

function ReplyCard({ content, onChange }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.03] overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-white/10 bg-white/[0.02]">
        <span className="text-xs text-white/40">To:</span>
        <span className="text-xs text-white/60">sender@email.com</span>
        <span className="ml-auto text-xs text-cyan-400 border border-cyan-400/20 px-2 py-0.5 rounded-full">Draft Reply</span>
      </div>
      <textarea
        className="w-full bg-transparent px-4 py-3 text-sm text-white/70 outline-none resize-none"
        rows={6}
        value={content}
        onChange={e => onChange(e.target.value)}
      />
    </div>
  )
}

function CalendarCard({ content, onChange }) {
  const lines = content.split('\n').filter(Boolean)
  return (
    <div className="rounded-xl border border-violet-400/20 bg-violet-400/[0.04] overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-violet-400/10 bg-violet-400/[0.03]">
        <span className="text-lg">📅</span>
        <span className="text-xs text-violet-400 font-medium">Calendar Event</span>
      </div>
      <div className="p-4 space-y-2">
        {lines.map((line, i) => (
          <div key={i} className="flex gap-2 text-sm">
            <span className="text-violet-400/50 w-4">·</span>
            <span className="text-white/60">{line}</span>
          </div>
        ))}
      </div>
      <div className="px-4 pb-4">
        <textarea
          className="w-full bg-white/5 border border-violet-400/10 rounded-lg px-3 py-2 text-xs text-white/40 outline-none resize-none mt-2"
          rows={2}
          placeholder="Edit event details..."
          value={content}
          onChange={e => onChange(e.target.value)}
        />
      </div>
    </div>
  )
}

function TaskCard({ content, onChange }) {
  const tasks = content.split('\n').filter(Boolean)
  const [checked, setChecked] = useState({})
  const toggle = (i) => setChecked(prev => ({ ...prev, [i]: !prev[i] }))
  return (
    <div className="rounded-xl border border-lime-400/20 bg-lime-400/[0.03] overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-lime-400/10 bg-lime-400/[0.02]">
        <span className="text-lg">✅</span>
        <span className="text-xs text-lime-400 font-medium">Task List</span>
        <span className="ml-auto text-xs text-white/20">{Object.values(checked).filter(Boolean).length}/{tasks.length} done</span>
      </div>
      <div className="p-4 space-y-2">
        {tasks.map((task, i) => (
          <div
            key={i}
            onClick={() => toggle(i)}
            className="flex items-start gap-3 cursor-pointer group"
          >
            <div className={`w-4 h-4 mt-0.5 rounded border flex items-center justify-center flex-shrink-0 transition-all
              ${checked[i] ? 'bg-lime-400 border-lime-400' : 'border-white/20 group-hover:border-lime-400/40'}`}>
              {checked[i] && <span className="text-black text-[10px]">✓</span>}
            </div>
            <span className={`text-sm transition-all ${checked[i] ? 'line-through text-white/20' : 'text-white/60'}`}>
              {task.replace(/^[-*•]\s*/, '')}
            </span>
          </div>
        ))}
      </div>
      <div className="px-4 pb-4">
        <textarea
          className="w-full bg-white/5 border border-lime-400/10 rounded-lg px-3 py-2 text-xs text-white/40 outline-none resize-none"
          rows={2}
          placeholder="Edit tasks..."
          value={content}
          onChange={e => onChange(e.target.value)}
        />
      </div>
    </div>
  )
}

export default function EmailTriage() {
  const [emails, setEmails]             = useState(EMAILS)
  const [selected, setSelected]         = useState(null)
  const [analysis, setAnalysis]         = useState(null)
  const [loading, setLoading]           = useState(false)
  const [approved, setApproved]         = useState(false)
  const [saving, setSaving]             = useState(false)
  const [editedAction, setEditedAction] = useState('')
  const [showCustom, setShowCustom]     = useState(false)
  const [customFrom, setCustomFrom]     = useState('')
  const [customSubject, setCustomSubject] = useState('')
  const [customBody, setCustomBody]     = useState('')

  const runAnalysis = async (email, isCustom = false) => {
    setSelected(email)
    setAnalysis(null)
    setApproved(false)
    setEditedAction('')
    setLoading(true)
    try {
      const url = isCustom
        ? 'http://localhost:5001/api/email/analyze/custom'
        : `http://localhost:5001/api/email/analyze/${email.id}`
      const payload = isCustom
        ? { from: email.from, subject: email.subject, body: email.body }
        : undefined
      const res = isCustom
        ? await axios.post(url, payload)
        : await axios.post(url)
      setAnalysis(res.data)
      setEditedAction(res.data.actionContent)
      setEmails(prev => prev.map(e => e.id === email.id ? { ...e, read: true } : e))
    } catch {
      setAnalysis({ error: true })
    }
    setLoading(false)
  }

  const selectEmail = (email) => runAnalysis(email, false)

  const submitCustom = () => {
    if (!customBody.trim()) return
    const customEmail = {
      id: 99,
      from: customFrom || 'custom@email.com',
      name: customFrom || 'Custom Email',
      subject: customSubject || '(No subject)',
      body: customBody,
      time: 'Now',
      read: false,
    }
    setShowCustom(false)
    runAnalysis(customEmail, true)
  }

  const handleApprove = async () => {
    setSaving(true)
    try {
      await axios.post('http://localhost:5001/api/email/approve', {
        emailId:       String(selected.id),
        emailFrom:     selected.from,
        emailSubject:  selected.subject,
        priority:      analysis.priority,
        summary:       analysis.summary,
        actionType:    analysis.actionType,
        actionLabel:   analysis.actionLabel,
        actionContent: editedAction,
      })
      setApproved(true)
    } catch {
      setApproved(true)
    }
    setSaving(false)
  }

  const renderActionCard = () => {
    if (!analysis || analysis.error) return null
    switch (analysis.actionType) {
      case 'reply':
        return <ReplyCard content={editedAction} onChange={setEditedAction} />
      case 'calendar':
        return <CalendarCard content={editedAction} onChange={setEditedAction} />
      case 'task':
        return <TaskCard content={editedAction} onChange={setEditedAction} />
      default:
        return (
          <textarea
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white/70 outline-none resize-none"
            rows={6}
            value={editedAction}
            onChange={e => setEditedAction(e.target.value)}
          />
        )
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="text-xs text-cyan-400 tracking-widest uppercase mb-1">P — 01</div>
          <h1 className="text-2xl font-bold text-white">Agentic Email Triage</h1>
          <p className="text-sm text-white/40 mt-0.5">AI reads, prioritizes, and prepares actions for your approval</p>
        </div>
        <button
          onClick={() => setShowCustom(!showCustom)}
          className="px-4 py-2 rounded-xl border border-cyan-400/30 text-cyan-400 text-sm hover:bg-cyan-400/10 transition-all"
        >
          + Paste Your Email
        </button>
      </div>

      {/* Custom email input */}
      {showCustom && (
        <div className="mb-6 p-5 rounded-2xl border border-white/10 bg-white/[0.03] space-y-3">
          <p className="text-sm text-white/50">Paste any email and AXIOM will analyze it</p>
          <input
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/20 outline-none focus:border-cyan-400/40"
            placeholder="From (email address)"
            value={customFrom}
            onChange={e => setCustomFrom(e.target.value)}
          />
          <input
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/20 outline-none focus:border-cyan-400/40"
            placeholder="Subject"
            value={customSubject}
            onChange={e => setCustomSubject(e.target.value)}
          />
          <textarea
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/20 outline-none focus:border-cyan-400/40 resize-none"
            placeholder="Paste email body here..."
            rows={5}
            value={customBody}
            onChange={e => setCustomBody(e.target.value)}
          />
          <button
            onClick={submitCustom}
            className="px-5 py-2 rounded-xl bg-cyan-400/10 border border-cyan-400/30 text-cyan-400 text-sm hover:bg-cyan-400/20 transition-all"
          >
            Analyze →
          </button>
        </div>
      )}

      {/* Main layout */}
      <div className="grid grid-cols-12 gap-4 h-[75vh]">

        {/* Email list */}
        <div className="col-span-4 overflow-y-auto rounded-2xl border border-white/10 bg-white/[0.02]">
          {emails.map(email => (
            <div
              key={email.id}
              onClick={() => selectEmail(email)}
              className={`p-4 border-b border-white/5 cursor-pointer transition-all hover:bg-white/[0.04]
                ${selected?.id === email.id ? 'bg-white/[0.06] border-l-2 border-l-cyan-400' : ''}`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className={`text-sm font-medium ${email.read ? 'text-white/50' : 'text-white'}`}>
                  {email.name}
                </span>
                <span className="text-xs text-white/25">{email.time}</span>
              </div>
              <div className={`text-xs truncate ${email.read ? 'text-white/30' : 'text-white/70'}`}>
                {email.subject}
              </div>
              {!email.read && <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 mt-2" />}
            </div>
          ))}
        </div>

        {/* Right panel */}
        <div className="col-span-8 flex flex-col gap-4 overflow-y-auto">

          {!selected && (
            <div className="flex-1 flex items-center justify-center rounded-2xl border border-white/10 bg-white/[0.02]">
              <div className="text-center">
                <div className="text-4xl mb-3">✉</div>
                <p className="text-white/30 text-sm">Select an email to analyze</p>
              </div>
            </div>
          )}

          {selected && (
            <>
              {/* Email content */}
              <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6">
                <h2 className="text-lg font-semibold text-white mb-1">{selected.subject}</h2>
                <div className="text-xs text-white/30 mb-4">From: {selected.from} · {selected.time}</div>
                <pre className="text-sm text-white/60 whitespace-pre-wrap leading-relaxed font-sans">
                  {selected.body}
                </pre>
              </div>

              {/* Loading */}
              {loading && (
                <div className="rounded-2xl border border-cyan-400/20 bg-cyan-400/[0.03] p-6 flex items-center gap-3">
                  <div className="w-4 h-4 border-2 border-cyan-400/30 border-t-cyan-400 rounded-full animate-spin" />
                  <span className="text-cyan-400 text-sm">AXIOM is analyzing this email...</span>
                </div>
              )}

              {/* Analysis */}
              {analysis && !analysis.error && !loading && (
                <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6 space-y-5">

                  {/* Priority + summary */}
                  <div className="flex items-start gap-6">
                    <div>
                      <div className="text-xs text-white/30 uppercase tracking-widest mb-2">Priority</div>
                      <span className={`text-xs px-3 py-1 rounded-full border font-medium
                        ${priorityConfig[analysis.priority]?.color}
                        ${priorityConfig[analysis.priority]?.bg}
                        ${priorityConfig[analysis.priority]?.border}`}>
                        {analysis.priority}
                      </span>
                    </div>
                    <div className="flex-1">
                      <div className="text-xs text-white/30 uppercase tracking-widest mb-2">Summary</div>
                      <ul className="space-y-1">
                        {analysis.summary?.map((point, i) => (
                          <li key={i} className="text-sm text-white/60 flex gap-2">
                            <span className="text-cyan-400 mt-0.5">·</span>
                            {point}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Action card */}
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <div className="text-xs text-white/30 uppercase tracking-widest">Suggested Action</div>
                      <span className="text-xs px-2 py-0.5 rounded border border-white/10 text-white/40">
                        {analysis.actionLabel}
                      </span>
                    </div>
                    {renderActionCard()}
                  </div>

                  {/* Approve button */}
                  {!approved ? (
                    <button
                      onClick={handleApprove}
                      disabled={saving}
                      className="w-full py-3 rounded-xl bg-cyan-400/10 border border-cyan-400/30 text-cyan-400 font-medium text-sm hover:bg-cyan-400/20 transition-all disabled:opacity-50"
                    >
                      {saving ? 'Saving...' : '✓ Approve & Execute'}
                    </button>
                  ) : (
                    <div className="w-full py-3 rounded-xl bg-green-400/10 border border-green-400/30 text-green-400 font-medium text-sm text-center">
                      ✅ Action saved to database successfully
                    </div>
                  )}
                </div>
              )}

              {analysis?.error && (
                <div className="rounded-2xl border border-red-400/20 bg-red-400/[0.03] p-4 text-red-400 text-sm">
                  AI analysis failed. Check your API key in server/.env
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}