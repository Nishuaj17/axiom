const { google } = require('googleapis');
const { oauth2Client } = require('../routes/auth');

const getGmailClient = (tokens) => {
  oauth2Client.setCredentials(tokens)
  return google.gmail({ version: 'v1', auth: oauth2Client })
}

const getCalendarClient = (tokens) => {
  oauth2Client.setCredentials(tokens)
  return google.calendar({ version: 'v3', auth: oauth2Client })
}

// fetch inbox emails
const fetchEmails = async (tokens, maxResults = 10) => {
  const gmail = getGmailClient(tokens)

  const { data: { messages } } = await gmail.users.messages.list({
    userId: 'me',
    maxResults,
    labelIds: ['INBOX'],
    q: 'is:unread OR is:read',
  })

  if (!messages || messages.length === 0) return []

  const emails = await Promise.all(
    messages.map(async (msg) => {
      const { data } = await gmail.users.messages.get({
        userId: 'me',
        id: msg.id,
        format: 'full',
      })

      const headers = data.payload.headers
      const getHeader = (name) => headers.find(h => h.name.toLowerCase() === name.toLowerCase())?.value || ''

      // extract body
      let body = ''
      const extractBody = (part) => {
        if (part.mimeType === 'text/plain' && part.body?.data) {
          body += Buffer.from(part.body.data, 'base64').toString('utf-8')
        }
        if (part.parts) part.parts.forEach(extractBody)
      }
      extractBody(data.payload)

      return {
        id: data.id,
        threadId: data.threadId,
        from: getHeader('from'),
        name: getHeader('from').split('<')[0].trim(),
        subject: getHeader('subject') || '(No subject)',
        body: body.slice(0, 2000),
        time: new Date(parseInt(data.internalDate)).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        read: !data.labelIds?.includes('UNREAD'),
        labels: data.labelIds || [],
      }
    })
  )

  return emails
}

// send email
const sendEmail = async (tokens, { to, subject, body }) => {
  const gmail = getGmailClient(tokens)
  const message = [`To: ${to}`, `Subject: ${subject}`, '', body].join('\n')
  const encoded = Buffer.from(message).toString('base64').replace(/\+/g, '-').replace(/\//g, '_')
  await gmail.users.messages.send({ userId: 'me', requestBody: { raw: encoded } })
}

// mark as read
const markAsRead = async (tokens, messageId) => {
  const gmail = getGmailClient(tokens)
  await gmail.users.messages.modify({
    userId: 'me',
    id: messageId,
    requestBody: { removeLabelIds: ['UNREAD'] },
  })
}

// create calendar event
const createCalendarEvent = async (tokens, { summary, description, startDateTime, endDateTime }) => {
  const calendar = getCalendarClient(tokens)
  const { data } = await calendar.events.insert({
    calendarId: 'primary',
    requestBody: {
      summary,
      description,
      start: { dateTime: startDateTime, timeZone: 'Asia/Kolkata' },
      end:   { dateTime: endDateTime,   timeZone: 'Asia/Kolkata' },
      reminders: {
        useDefault: false,
        overrides: [
          { method: 'email',  minutes: 60 },
          { method: 'popup',  minutes: 15 },
        ],
      },
    },
  })
  return data
}

module.exports = { fetchEmails, sendEmail, markAsRead, createCalendarEvent }