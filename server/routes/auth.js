const express = require('express');
const router = express.Router();
const { google } = require('googleapis');

const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  process.env.GOOGLE_REDIRECT_URI
);

const SCOPES = [
  'https://www.googleapis.com/auth/gmail.readonly',
  'https://www.googleapis.com/auth/gmail.send',
  'https://www.googleapis.com/auth/gmail.modify',
  'https://www.googleapis.com/auth/calendar.events',
  'https://www.googleapis.com/auth/userinfo.email',
  'https://www.googleapis.com/auth/userinfo.profile',
]

// GET — start OAuth flow
router.get('/google', (req, res) => {
  const url = oauth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: SCOPES,
    prompt: 'consent',
  })
  res.redirect(url)
})

// GET — OAuth callback
router.get('/google/callback', async (req, res) => {
  const { code } = req.query
  try {
    const { tokens } = await oauth2Client.getToken(code)
    oauth2Client.setCredentials(tokens)

    // get user info
    const oauth2 = google.oauth2({ version: 'v2', auth: oauth2Client })
    const { data: userInfo } = await oauth2.userinfo.get()

    // store in session
    req.session.tokens = tokens
    req.session.user = {
      email: userInfo.email,
      name: userInfo.name,
      picture: userInfo.picture,
    }

    res.redirect('http://localhost:5173/email-triage?connected=true')
  } catch (err) {
    console.error('OAuth error:', err)
    res.redirect('http://localhost:5173/email-triage?error=auth_failed')
  }
})

// GET — check auth status
router.get('/status', (req, res) => {
  if (req.session.tokens && req.session.user) {
    res.json({ authenticated: true, user: req.session.user })
  } else {
    res.json({ authenticated: false })
  }
})

// GET — logout
router.get('/logout', (req, res) => {
  req.session.destroy()
  res.json({ success: true })
})

module.exports = { router, oauth2Client }