const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('./user.model');
const { JWT_SECRET } = require('../../config/jwt');

function getFrontendUrl() {
  return (process.env.FRONTEND_URL || 'http://localhost:4200').replace(/\/$/, '');
}

function getRedirectUri() {
  return process.env.GOOGLE_REDIRECT_URI || 'http://localhost:3000/auth/google/callback';
}

// GET /auth/google - Start Google OAuth 2.0 Authorization Code flow
router.get('/auth/google', (req, res) => {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) {
    return res.redirect(`${getFrontendUrl()}/auth/callback?google_error=${encodeURIComponent('GOOGLE_CLIENT_ID is not configured on the server.')}`);
  }

  const statePayload = {
    role: ['client', 'freelancer'].includes(req.query.role) ? req.query.role : '',
    source: req.query.source === 'sign-up' ? 'sign-up' : 'sign-in'
  };
  const state = Buffer.from(JSON.stringify(statePayload)).toString('base64url');

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: getRedirectUri(),
    response_type: 'code',
    scope: 'openid email profile',
    access_type: 'offline',
    prompt: 'select_account',
    state
  });

  res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
});

// GET /auth/google/callback - Handle Google OAuth 2.0 callback
router.get('/auth/google/callback', async (req, res) => {
  const frontendUrl = getFrontendUrl();
  let stateObj = { role: '', source: 'sign-in' };

  if (req.query.state) {
    try {
      stateObj = JSON.parse(Buffer.from(String(req.query.state), 'base64url').toString('utf8'));
    } catch {
      // ignore invalid state
    }
  }

  const targetPath = stateObj.source === 'sign-up' ? '/sign-up' : '/sign-in';

  if (req.query.error) {
    return res.redirect(`${frontendUrl}/auth/callback?google_error=${encodeURIComponent(String(req.query.error))}`);
  }

  const code = req.query.code;
  if (!code) {
    return res.redirect(`${frontendUrl}/auth/callback?google_error=${encodeURIComponent('Authorization code missing from Google callback.')}`);
  }

  try {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

    if (!clientId || !clientSecret) {
      return res.redirect(`${frontendUrl}/auth/callback?google_error=${encodeURIComponent('Google OAuth credentials are not configured on the backend.')}`);
    }

    // Exchange authorization code for tokens
    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code: String(code),
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: getRedirectUri(),
        grant_type: 'authorization_code'
      }).toString()
    });

    const tokenData = await tokenResponse.json();
    if (!tokenResponse.ok || !tokenData.access_token) {
      const errMsg = tokenData.error_description || tokenData.error || 'Failed to exchange Google authorization code.';
      return res.redirect(`${frontendUrl}${targetPath}?google_error=${encodeURIComponent(errMsg)}`);
    }

    // Fetch Google user profile
    const userInfoResponse = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` }
    });

    if (!userInfoResponse.ok) {
      return res.redirect(`${frontendUrl}${targetPath}?google_error=${encodeURIComponent('Failed to fetch Google user profile.')}`);
    }

    const profile = await userInfoResponse.json();
    const email = profile.email ? String(profile.email).trim().toLowerCase() : '';
    const name = profile.name || (email ? email.split('@')[0] : 'Google User');

    if (!email) {
      return res.redirect(`${frontendUrl}${targetPath}?google_error=${encodeURIComponent('Google account did not return an email address.')}`);
    }

    const isRayen = email === 'rayenkh683@gmail.com';
    const chosenRole = isRayen
      ? 'admin'
      : (['client', 'freelancer'].includes(stateObj.role) ? stateObj.role : 'freelancer');

    const [user] = await User.findOrCreate({
      where: { email },
      defaults: {
        name,
        skills: isRayen
          ? ['Platform Management', 'Security', 'Auditing']
          : (chosenRole === 'client' ? [] : ['Web Development', 'Student Gigs']),
        portfolio: '',
        role: chosenRole,
        status: 'active',
        isEmailVerified: true
      }
    });

    const updates = {};
    if (isRayen && user.role !== 'admin') updates.role = 'admin';
    if (!user.isEmailVerified) updates.isEmailVerified = true;
    if (!user.name && name) updates.name = name;
    if (Object.keys(updates).length > 0) {
      await user.update(updates);
    }

    const effectiveRole = isRayen ? 'admin' : (user.role || 'freelancer');
    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });

    const redirectParams = new URLSearchParams({
      google_auth: '1',
      token,
      id: String(user.id),
      email: user.email,
      name: user.name || name,
      role: effectiveRole
    });

    return res.redirect(`${frontendUrl}/auth/callback?${redirectParams.toString()}`);
  } catch (err) {
    console.error('Google OAuth callback error:', err);
    return res.redirect(`${frontendUrl}/auth/callback?google_error=${encodeURIComponent(err.message || 'Google authentication failed.')}`);
  }
});

module.exports = router;
