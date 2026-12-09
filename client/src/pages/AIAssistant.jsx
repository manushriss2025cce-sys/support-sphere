
import { useState, useRef, useEffect } from 'react'

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000'
).replace(/\/+$/, '')

const API_URL = `${API_BASE_URL}/api/ai/chat`
const TICKET_API_URL = `${API_BASE_URL}/api/tickets`
const ESCALATION_API_URL = `${API_BASE_URL}/api/notifications/escalate`

const INITIAL_MESSAGE =
  'Hello! 👋 Welcome to SupportSphere AI. How can I help you today?'

const categories = [
  'Payment',
  'Order',
  'Technical Issue',
  'Account',
  'Other',
]

function AIAssistant() {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: INITIAL_MESSAGE },
  ])

  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [ticketDraft, setTicketDraft] = useState(null)
  const [escalationDraft, setEscalationDraft] = useState(null)

  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const addAssistantMessage = (content) => {
    setMessages((prev) => [
      ...prev,
      { role: 'assistant', content },
    ])
  }

  // CREATE SUPPORT TICKET
  const handleTicketFlow = async (message) => {
    const answer = message.trim()

    if (/^(cancel|stop|exit)$/i.test(answer)) {
      setTicketDraft(null)
      addAssistantMessage('Ticket creation cancelled.')
      return
    }

    if (!ticketDraft) {
      setTicketDraft({ step: 'title' })
      addAssistantMessage(
        'Sure! First, what is the title of your issue?'
      )
      return
    }

    if (ticketDraft.step === 'title') {
      setTicketDraft({
        ...ticketDraft,
        title: answer,
        step: 'category',
      })

      addAssistantMessage(
        `Your issue title is "${answer}".\n\nChoose a category:\n${categories.join(', ')}`
      )
      return
    }

    if (ticketDraft.step === 'category') {
      const category = categories.find(
        (item) => item.toLowerCase() === answer.toLowerCase()
      )

      if (!category) {
        addAssistantMessage(
          `Please enter a valid category:\n${categories.join(', ')}`
        )
        return
      }

      setTicketDraft({
        ...ticketDraft,
        category,
        step: 'priority',
      })

      addAssistantMessage(
        'Choose a priority: Low, Medium or High.'
      )
      return
    }

    if (ticketDraft.step === 'priority') {
      const priority = ['Low', 'Medium', 'High'].find(
        (item) => item.toLowerCase() === answer.toLowerCase()
      )

      if (!priority) {
        addAssistantMessage(
          'Please choose Low, Medium or High.'
        )
        return
      }

      setTicketDraft({
        ...ticketDraft,
        priority,
        step: 'description',
      })

      addAssistantMessage(
        'Please describe your issue in detail.'
      )
      return
    }

    if (ticketDraft.step === 'description') {
      if (answer.toLowerCase() === 'null') {
        addAssistantMessage(
          'Please enter a proper description of your issue.'
        )
        return
      }

      const completedDraft = {
        ...ticketDraft,
        description: answer,
        step: 'confirm',
      }

      setTicketDraft(completedDraft)

      addAssistantMessage(
        `Please review your ticket:\n\nTitle: ${completedDraft.title}\nCategory: ${completedDraft.category}\nPriority: ${completedDraft.priority}\nDescription: ${completedDraft.description}\n\nReply Yes to create it or No to cancel.`
      )
      return
    }

    if (ticketDraft.step === 'confirm') {
      if (/^(no|nope|cancel)$/i.test(answer)) {
        setTicketDraft(null)
        addAssistantMessage('Ticket creation cancelled.')
        return
      }

      if (!/^(yes|yeah|yep|confirm)$/i.test(answer)) {
        addAssistantMessage('Please reply Yes or No.')
        return
      }

      const token = localStorage.getItem('token')

      if (!token) {
        setTicketDraft(null)
        addAssistantMessage(
          'Your session has expired. Please log in again.'
        )
        return
      }

      setLoading(true)

      try {
        const response = await fetch(TICKET_API_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            title: ticketDraft.title,
            category: ticketDraft.category,
            priority: ticketDraft.priority,
            description: ticketDraft.description,
          }),
        })

        const data = await response.json()

        if (!response.ok) {
          throw new Error(
            data.message || 'Unable to create ticket.'
          )
        }

        const createdTicket =
          data.ticket || data.createdTicket || data

        const ticketId =
          createdTicket.ticketId || data.ticketId

        setTicketDraft(null)

        addAssistantMessage(
          `Your ticket was created successfully! 🎉\n\nTicket ID: ${ticketId || 'Created successfully'}\nTitle: ${ticketDraft.title}\nStatus: Open`
        )
      } catch (error) {
        addAssistantMessage(
          `Unable to create your ticket: ${error.message}\n\nReply Yes to retry or Cancel to stop.`
        )
      } finally {
        setLoading(false)
      }
    }
  }

  // HUMAN SUPPORT ESCALATION
  const handleEscalationFlow = async (message) => {
    const answer = message.trim()

    if (/^(cancel|stop|exit)$/i.test(answer)) {
      setEscalationDraft(null)
      addAssistantMessage(
        'Your human support request has been cancelled.'
      )
      return
    }

    if (!escalationDraft) {
      setEscalationDraft({ step: 'reason' })

      addAssistantMessage(
        'I can connect you with our human support team. Please explain why you need assistance.'
      )
      return
    }

    if (escalationDraft.step === 'reason') {
      setEscalationDraft({
        ...escalationDraft,
        reason: answer,
        step: 'ticket',
      })

      addAssistantMessage(
        'Do you have an existing Ticket ID to link to this request?\n\nEnter your Ticket ID (example: TKT-1234567890), or type Skip.'
      )
      return
    }

    if (escalationDraft.step === 'ticket') {
      let ticketId = null

      if (!/^skip$/i.test(answer)) {
        if (!/^TKT-\d+$/i.test(answer)) {
          addAssistantMessage(
            'Please enter a valid Ticket ID, or type Skip.'
          )
          return
        }

        ticketId = answer.toUpperCase()
      }

      const completedDraft = {
        ...escalationDraft,
        ticketId,
        step: 'confirm',
      }

      setEscalationDraft(completedDraft)

      addAssistantMessage(
        `Please confirm your human support request:\n\nReason: ${completedDraft.reason}\nTicket ID: ${ticketId || 'Not linked'}\n\nReply Yes to send the request or No to cancel.`
      )
      return
    }

    if (escalationDraft.step === 'confirm') {
      if (/^(no|nope)$/i.test(answer)) {
        setEscalationDraft(null)
        addAssistantMessage(
          'Your escalation request was cancelled.'
        )
        return
      }

      if (!/^(yes|yeah|yep|confirm)$/i.test(answer)) {
        addAssistantMessage('Please reply Yes or No.')
        return
      }

      const token = localStorage.getItem('token')

      if (!token) {
        setEscalationDraft(null)
        addAssistantMessage(
          'Your session has expired. Please log in again.'
        )
        return
      }

      setLoading(true)

      try {
        const response = await fetch(ESCALATION_API_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            reason: escalationDraft.reason,
            ticketId: escalationDraft.ticketId,
          }),
        })

        const data = await response.json()

        if (!response.ok) {
          throw new Error(
            data.message || 'Unable to send escalation request.'
          )
        }

        setEscalationDraft(null)

        addAssistantMessage(
          `Your human support request has been sent successfully! 🎉\n\n${data.message}\n\nOur support team has been notified.`
        )
      } catch (error) {
        addAssistantMessage(
          `Unable to send your request: ${error.message}\n\nReply Yes to retry or Cancel to stop.`
        )
      } finally {
        setLoading(false)
      }
    }
  }

  // SEND MESSAGE
  const sendMessage = async (text = input) => {
    const message = text.trim()

    if (!message || loading) return

    const token = localStorage.getItem('token')

    if (!token) {
      addAssistantMessage(
        'Your session has expired. Please log in again.'
      )
      return
    }

    setMessages((prev) => [
      ...prev,
      { role: 'user', content: message },
    ])

    setInput('')

    const isCancel =
      /^(cancel|stop|exit)$/i.test(message)

    const isLoginHelp =
      /\b(login|log in|sign in|signin|password|forgot password|account access)\b/i.test(message)

    const startEscalation =
      /\b(talk to human|talk to a human|human support|speak to human|speak to a human|real person|live agent|support agent|speak to someone|talk to someone|escalate)\b/i.test(message)

    const startTicket =
      /\b(create|raise|open|submit)\b.*\bticket\b/i.test(message)

    // CANCEL ACTIVE FLOW
    if (isCancel) {
      if (escalationDraft) {
        await handleEscalationFlow(message)
        return
      }

      if (ticketDraft) {
        await handleTicketFlow(message)
        return
      }
    }

    // LOGIN HELP INTERRUPTS ESCALATION OR TICKET FLOW
    if (
      isLoginHelp &&
      (escalationDraft || ticketDraft)
    ) {
      setEscalationDraft(null)
      setTicketDraft(null)

      addAssistantMessage(
        'No problem! I have paused the current request. Let me help with your login issue.'
      )

      setLoading(true)

      try {
        const response = await fetch(API_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ message }),
        })

        const data = await response.json()

        if (!response.ok) {
          throw new Error(
            data.message || 'Unable to get a response'
          )
        }

        addAssistantMessage(data.reply)
      } catch (error) {
        addAssistantMessage(
          error.message || 'Please try again.'
        )
      } finally {
        setLoading(false)
      }

      return
    }

    // EXISTING TICKET CREATION
    if (ticketDraft) {
      await handleTicketFlow(message)
      return
    }

    // EXISTING HUMAN ESCALATION
    if (escalationDraft) {
      await handleEscalationFlow(message)
      return
    }

    // START NEW ESCALATION
    if (startEscalation) {
      await handleEscalationFlow(message)
      return
    }

    // START NEW TICKET
    if (startTicket) {
      await handleTicketFlow(message)
      return
    }

    // NORMAL BACKEND ASSISTANCE
    setLoading(true)

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ message }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message || 'Unable to get a response'
        )
      }

      addAssistantMessage(data.reply)
    } catch (error) {
      addAssistantMessage(
        error.message ||
        'Sorry, I could not connect. Please try again.'
      )

      console.error('AI chat error:', error)
    } finally {
      setLoading(false)
    }
  }

  // CLEAR CHAT
  const clearChat = () => {
    setMessages([
      { role: 'assistant', content: INITIAL_MESSAGE },
    ])

    setTicketDraft(null)
    setEscalationDraft(null)
    setInput('')
  }

  const suggestions = [
    'Show my recent tickets',
    'Create a ticket',
    'Talk to human support',
    'I have a login problem',
    'How can I reset my password?',
  ]

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="mx-auto max-w-5xl">

        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              SupportSphere AI
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Your intelligent customer support assistant
            </p>
          </div>

          <button
            onClick={clearChat}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
          >
            Clear Chat
          </button>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          <div className="flex items-center gap-3 border-b border-slate-100 p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-xl text-white">
              ✨
            </div>

            <div>
              <h2 className="font-semibold text-slate-800">
                SupportSphere Assistant
              </h2>

              <p className="text-xs text-green-600">
                ● Online
              </p>
            </div>
          </div>

          <div className="h-[480px] space-y-5 overflow-y-auto bg-slate-50 p-5">

            {messages.map((msg, index) => (
              <div
                key={index}
                className={`flex ${
                  msg.role === 'user'
                    ? 'justify-end'
                    : 'justify-start'
                }`}
              >
                <div
                  className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-6 ${
                    msg.role === 'user'
                      ? 'rounded-br-sm bg-blue-600 text-white'
                      : 'rounded-bl-sm border border-slate-200 bg-white text-slate-700'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}

            {loading && (
              <div className="text-sm text-slate-500">
                SupportSphere AI is typing...
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          <div className="border-t border-slate-100 p-5">

            <p className="mb-3 text-xs font-semibold text-slate-500">
              SUGGESTED QUESTIONS
            </p>

            <div className="mb-5 flex flex-wrap gap-2">
              {suggestions.map((item, index) => (
                <button
                  key={index}
                  onClick={() => sendMessage(item)}
                  disabled={loading}
                  className="rounded-full border border-blue-100 bg-blue-50 px-3 py-2 text-xs text-blue-700 hover:bg-blue-100 disabled:opacity-50"
                >
                  {item}
                </button>
              ))}
            </div>

            <form
              onSubmit={(event) => {
                event.preventDefault()
                sendMessage()
              }}
              className="flex gap-3"
            >
              <input
                value={input}
                onChange={(event) =>
                  setInput(event.target.value)
                }
                placeholder="Ask SupportSphere AI anything..."
                className="min-w-0 flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

              <button
                type="submit"
                disabled={!input.trim() || loading}
                className="rounded-xl bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Send
              </button>
            </form>

            {(ticketDraft || escalationDraft) && (
              <p className="mt-3 text-xs text-slate-500">
                You can type Cancel anytime to stop this process.
              </p>
            )}

          </div>
        </div>

        <p className="mt-4 text-center text-xs text-slate-400">
          SupportSphere AI • Intelligent Support Assistance
        </p>

      </div>
    </div>
  )
}

export default AIAssistant
