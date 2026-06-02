import { useState, useEffect, useRef } from 'react'
import axios from 'axios'
import { io } from 'socket.io-client'

const socket = io('http://localhost:5001')

const severityConfig = {
  Low:    { color: 'text-cyan-400',   bg: 'bg-cyan-400/10',   border: 'border-cyan-400/30'   },
  Medium: { color: 'text-yellow-400', bg: 'bg-yellow-400/10', border: 'border-yellow-400/30' },
  High:   { color: 'text-red-400',    bg: 'bg-red-400/10',    border: 'border-red-400/30'    },
}

const statusConfig = {
  Open:        { color: 'text-yellow-400', bg: 'bg-yellow-400/10', border: 'border-yellow-400/30' },
  'In Progress': { color: 'text-cyan-400', bg: 'bg-cyan-400/10',   border: 'border-cyan-400/30'   },
  Resolved:    { color: 'text-green-400',  bg: 'bg-green-400/10',  border: 'border-green-400/30'  },
}

function ChatView({ onTicketCreated }) {
  const [step, setStep]           = useState('info') // info | chat | escalated
  const [name, setName]           = useState('')
  const [email, setEmail]         = useState('')
  const [messages, setMessages]   = useState([])
  const [input, setInput]         = useState('')
  const [loading, setLoading]     = useState(false)
  const [lastAI, setLastAI]       = useState(null)
  const [ticket, setTicket]       = useState(null)
  const bottomRef = useRef()

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const startChat = () => {
    if (!name.trim()) return
    setStep('chat')
    setMessages([{
      role: 'bot',
      content: `Hi ${name}! 👋 I'm AXIOM Support. How can I help you today?`,
      time: new Date(),
    }])
  }

  const sendMessage = async () => {
    if (!input.trim() || loading) return
    const userMsg = { role: 'user', content: input, time: new Date() }
    const newMessages = [...messages, userMsg]
    setMessages(newMessages)
    setInput('')
    setLoading(true)

    try {
      const res = await axios.post('http://localhost:5001/api/support/chat', {
        message: input,
        history: messages,
        userName: name,
      })
      const botMsg = { role: 'bot', content: res.data.response, time: new Date() }
      setMessages(prev => [...prev, botMsg])
      setLastAI(res.data)

      if (res.data.shouldEscalate) {
        setTimeout(() => {
          setMessages(prev => [...prev, {
            role: 'bot',
            content: `I'll escalate this to a human agent right away. Creating your support ticket now...`,
            time: new Date(),
          }])
          setStep('escalated')
        }, 1000)
      }
    } catch {
      setMessages(prev => [...prev, {
        role: 'bot',
        content: 'Sorry, something went wrong. Please try again.',
        time: new Date(),
      }])
    }
    setLoading(false)
  }

  const createTicket = async () => {
    try {
      const res = await axios.post('http://localhost:5001/api/support/ticket', {
        name,
        email,
        transcript: messages,
        severity: lastAI?.severity || 'Low',
        category: lastAI?.category || 'General',
      })
      setTicket(res.data)
      onTicketCreated(res.data)
    } catch {
      alert('Ticket creation failed')
    }
  }

  if (step === 'info') return (
    <div className="flex flex-col items-center justify-center h-full gap-6 p-8">
      <div className="text-center">
        <div className="text-4xl mb-3">💬</div>
        <h3 className="text-lg font-semibold text-white mb-1">AXIOM Support</h3>
        <p className="text-sm text-white/40">Tell us who you are to get started</p>
      </div>
      <div className="w-full max-w-sm space-y-3">
        <input
          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-white/20 outline-none focus:border-pink-400/40 transition-all"
          placeholder="Your name *"
          value={name}
          onChange={e => setName(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && startChat()}
        />
        <input
          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-white/20 outline-none focus:border-pink-400/40 transition-all"
          placeholder="Your email (optional)"
          value={email}
          onChange={e => setEmail(e.target.value)}
        />
        <button
          onClick={startChat}
          className="w-full py-3 rounded-xl bg-pink-400/10 border border-pink-400/30 text-pink-400 font-medium text-sm hover:bg-pink-400/20 transition-all"
        >
          Start Chat →
        </button>
      </div>
    </div>
  )

  return (
    <div className="flex flex-col h-full">
      {/* Chat header */}
      <div className="px-5 py-3 border-b border-white/10 flex items-center gap-3">
        <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
        <span className="text-sm text-white/60">AXIOM Support Bot</span>
        {lastAI?.severity && (
          <span className={`ml-auto text-xs px-2 py-0.5 rounded-full border ${severityConfig[lastAI.severity]?.color} ${severityConfig[lastAI.severity]?.bg} ${severityConfig[lastAI.severity]?.border}`}>
            {lastAI.severity} severity
          </span>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed
              ${msg.role === 'user'
                ? 'bg-pink-400/15 border border-pink-400/20 text-white'
                : 'bg-white/[0.04] border border-white/10 text-white/70'
              }`}>
              {msg.content}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="bg-white/[0.04] border border-white/10 px-4 py-3 rounded-2xl flex gap-1">
              {[0,1,2].map(i => (
                <div key={i} className="w-1.5 h-1.5 rounded-full bg-white/30 animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
              ))}
            </div>
          </div>
        )}

        {/* Escalation card */}
        {step === 'escalated' && !ticket && (
          <div className="rounded-xl border border-yellow-400/20 bg-yellow-400/[0.04] p-4">
            <p className="text-sm text-yellow-400 font-medium mb-1">Escalating to human agent</p>
            <p className="text-xs text-white/40 mb-3">A ticket will be created with your chat transcript</p>
            <button
              onClick={createTicket}
              className="w-full py-2 rounded-lg bg-yellow-400/10 border border-yellow-400/30 text-yellow-400 text-xs font-medium hover:bg-yellow-400/20 transition-all"
            >
              ✓ Create Support Ticket
            </button>
          </div>
        )}

        {ticket && (
          <div className="rounded-xl border border-green-400/20 bg-green-400/[0.04] p-4">
            <p className="text-sm text-green-400 font-medium mb-1">✅ Ticket Created</p>
            <p className="text-xs text-white/40">Ticket ID: <span className="text-white/60 font-mono">{ticket.ticketId}</span></p>
            <p className="text-xs text-white/40 mt-1">Severity: <span className={severityConfig[ticket.severity]?.color}>{ticket.severity}</span></p>
            <p className="text-xs text-white/30 mt-1">An agent will be in touch shortly.</p>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      {step !== 'escalated' && (
        <div className="px-4 py-3 border-t border-white/10 flex gap-2">
          <input
            className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/20 outline-none focus:border-pink-400/40 transition-all"
            placeholder="Type your message..."
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && sendMessage()}
          />
          <button
            onClick={sendMessage}
            disabled={loading || !input.trim()}
            className="px-4 py-2.5 rounded-xl bg-pink-400/10 border border-pink-400/30 text-pink-400 text-sm hover:bg-pink-400/20 transition-all disabled:opacity-30"
          >
            Send
          </button>
        </div>
      )}
    </div>
  )
}

function AgentDashboard() {
  const [tickets, setTickets]   = useState([])
  const [selected, setSelected] = useState(null)
  const [agentName] = useState('Agent Smith')

  useEffect(() => {
    axios.get('http://localhost:5001/api/support/tickets').then(res => setTickets(res.data))

    socket.on('new_ticket', ticket => {
      setTickets(prev => [ticket, ...prev])
    })
    socket.on('ticket_updated', updated => {
      setTickets(prev => prev.map(t => t._id === updated._id ? updated : t))
      if (selected?._id === updated._id) setSelected(updated)
    })
    return () => {
      socket.off('new_ticket')
      socket.off('ticket_updated')
    }
  }, [selected])

  const updateTicket = async (id, data) => {
    await axios.patch(`http://localhost:5001/api/support/ticket/${id}`, data)
  }

  return (
    <div className="flex h-full gap-4">
      {/* Ticket list */}
      <div className="w-72 flex-shrink-0 overflow-y-auto rounded-2xl border border-white/10 bg-white/[0.02]">
        <div className="px-4 py-3 border-b border-white/10">
          <p className="text-xs text-white/30 uppercase tracking-widest">All Tickets</p>
          <p className="text-xs text-white/20 mt-0.5">{tickets.length} total</p>
        </div>
        {tickets.length === 0 && (
          <div className="p-6 text-center text-white/20 text-xs">No tickets yet</div>
        )}
        {tickets.map(ticket => (
          <div
            key={ticket._id}
            onClick={() => setSelected(ticket)}
            className={`p-4 border-b border-white/5 cursor-pointer transition-all hover:bg-white/[0.03]
              ${selected?._id === ticket._id ? 'bg-white/[0.05] border-l-2 border-l-pink-400' : ''}`}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-mono text-white/40">{ticket.ticketId}</span>
              <span className={`text-[0.6rem] px-2 py-0.5 rounded-full border ${severityConfig[ticket.severity]?.color} ${severityConfig[ticket.severity]?.bg} ${severityConfig[ticket.severity]?.border}`}>
                {ticket.severity}
              </span>
            </div>
            <p className="text-sm text-white/70 truncate">{ticket.name}</p>
            <p className="text-xs text-white/30 truncate">{ticket.category}</p>
            <span className={`text-[0.6rem] px-2 py-0.5 rounded-full border mt-1 inline-block ${statusConfig[ticket.status]?.color} ${statusConfig[ticket.status]?.bg} ${statusConfig[ticket.status]?.border}`}>
              {ticket.status}
            </span>
          </div>
        ))}
      </div>

      {/* Ticket detail */}
      <div className="flex-1 rounded-2xl border border-white/10 bg-white/[0.02] overflow-hidden flex flex-col">
        {!selected ? (
          <div className="flex-1 flex items-center justify-center text-white/20 text-sm">
            Select a ticket to view details
          </div>
        ) : (
          <>
            <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-3 mb-1">
                  <span className="font-mono text-sm text-white/50">{selected.ticketId}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full border ${severityConfig[selected.severity]?.color} ${severityConfig[selected.severity]?.bg} ${severityConfig[selected.severity]?.border}`}>
                    {selected.severity}
                  </span>
                  <span className={`text-xs px-2 py-0.5 rounded-full border ${statusConfig[selected.status]?.color} ${statusConfig[selected.status]?.bg} ${statusConfig[selected.status]?.border}`}>
                    {selected.status}
                  </span>
                </div>
                <p className="text-white font-medium">{selected.name}</p>
                <p className="text-xs text-white/30">{selected.email} · {selected.category}</p>
              </div>
              <div className="flex gap-2">
                {selected.status === 'Open' && (
                  <button
                    onClick={() => updateTicket(selected._id, { status: 'In Progress', claimedBy: agentName })}
                    className="px-3 py-1.5 rounded-lg border border-cyan-400/30 text-cyan-400 text-xs hover:bg-cyan-400/10 transition-all"
                  >
                    Claim Ticket
                  </button>
                )}
                {selected.status === 'In Progress' && (
                  <button
                    onClick={() => updateTicket(selected._id, { status: 'Resolved' })}
                    className="px-3 py-1.5 rounded-lg border border-green-400/30 text-green-400 text-xs hover:bg-green-400/10 transition-all"
                  >
                    Mark Resolved
                  </button>
                )}
              </div>
            </div>

            {/* Transcript */}
            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              <p className="text-xs text-white/20 uppercase tracking-widest mb-3">Chat Transcript</p>
              {selected.transcript?.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm
                    ${msg.role === 'user'
                      ? 'bg-pink-400/10 border border-pink-400/15 text-white/70'
                      : 'bg-white/[0.03] border border-white/10 text-white/50'
                    }`}>
                    <p className="text-[0.6rem] mb-1 opacity-50">{msg.role === 'user' ? selected.name : 'Bot'}</p>
                    {msg.content}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default function SupportDesk() {
  const [view, setView]       = useState('chat')
  const [newTickets, setNewTickets] = useState(0)

  const handleTicketCreated = () => {
    if (view !== 'agent') setNewTickets(prev => prev + 1)
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col" style={{ height: 'calc(100vh - 80px)' }}>

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="text-xs text-pink-400 tracking-widest uppercase mb-1">P — 04</div>
          <h1 className="text-2xl font-bold text-white">Smart Support Desk</h1>
          <p className="text-sm text-white/40 mt-0.5">AI chatbot + human agent escalation with real-time ticketing</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setView('chat')}
            className={`px-4 py-2 rounded-xl border text-sm transition-all
              ${view === 'chat' ? 'border-pink-400/40 text-pink-400 bg-pink-400/10' : 'border-white/10 text-white/30 hover:text-white/50'}`}
          >
            💬 Chat
          </button>
          <button
            onClick={() => { setView('agent'); setNewTickets(0) }}
            className={`px-4 py-2 rounded-xl border text-sm transition-all relative
              ${view === 'agent' ? 'border-pink-400/40 text-pink-400 bg-pink-400/10' : 'border-white/10 text-white/30 hover:text-white/50'}`}
          >
            🎧 Agent Dashboard
            {newTickets > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-400 text-white text-[0.55rem] flex items-center justify-center">
                {newTickets}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 rounded-2xl border border-white/10 bg-white/[0.02] overflow-hidden">
        {view === 'chat'
          ? <ChatView onTicketCreated={handleTicketCreated} />
          : <AgentDashboard />
        }
      </div>
    </div>
  )
}