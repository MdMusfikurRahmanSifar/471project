# 📧 Complete Resend API Setup Guide

## Step 1: Create a Resend Account

1. Go to **https://resend.com**
2. Click **"Sign Up"** or **"Get Started"**
3. Sign up with:
   - Email address
   - OR GitHub account
   - OR Google account
4. **Verify your email** (check inbox/spam)

---

## Step 2: Access Your Dashboard

1. Log in to **https://resend.com/login**
2. You'll land on the **Dashboard**
3. Look for the sidebar menu on the left

---

## Step 3: Generate an API Key

### Option A: Quick Start (First Time)
1. On the dashboard, you might see a **"Get your API key"** prompt
2. Click **"Create API Key"** or **"Generate API Key"**

### Option B: From API Keys Page
1. Click **"API Keys"** in the left sidebar
2. Click the **"+ Create API Key"** button (top right)
3. You'll see a form:

   ```
   Name: [Enter a name, e.g., "Development Key" or "Test Key"]
   Permission: [Select "Full Access" or "Sending Access"]
   Domain: [Optional - leave blank for now]
   ```

4. Click **"Create"**

---

## Step 4: Copy Your API Key (IMPORTANT!)

⚠️ **CRITICAL**: The API key is shown **ONLY ONCE**!

1. After clicking "Create", you'll see a popup with your key:
   ```
   re_AbCdEfGh_1234567890abcdefghijklmno
   ```

2. **Copy the ENTIRE key** (it starts with `re_`)
3. Click the **copy icon** or select all and copy
4. **Save it immediately** - you won't see it again!

---

## Step 5: Add API Key to Your Project

### Method 1: Update .env file (Recommended)
1. Open `mail_api/.env` in your editor
2. Replace the existing key:
   ```env
   RESEND_API_KEY=re_YOUR_NEW_KEY_HERE
   ```
3. Save the file

### Method 2: Use the command line
```bash
cd mail_api
echo "RESEND_API_KEY=re_YOUR_NEW_KEY_HERE" > .env
```

---

## Step 6: Verify Your Domain (Optional but Recommended)

### Why verify a domain?
- Without verification: Can only send from `onboarding@resend.dev` to test addresses
- With verification: Can send from `your-email@yourdomain.com` to any email

### How to verify:
1. Go to **"Domains"** in the sidebar
2. Click **"+ Add Domain"**
3. Enter your domain (e.g., `yourdomain.com`)
4. Add the DNS records shown to your domain provider:
   - **SPF record** (TXT)
   - **DKIM record** (TXT)
   - **DMARC record** (TXT)
5. Wait for verification (can take 24-48 hours)

### For Testing (No Domain):
- Use `from: 'onboarding@resend.dev'`
- Use `to: 'delivered@resend.dev'` (Resend's test inbox)

---

## Step 7: Test Your API Key

Run the test suite:

```bash
cd mail_api
npm test
```

You should see:
```
✅ Success! Email ID: abc123...
✅ API Key is valid!
✅ Domains retrieved!
```

---

## Step 8: Send Your First Real Email

### Basic Example:
```javascript
import { Resend } from 'resend';

const resend = new Resend('re_YOUR_API_KEY');

await resend.emails.send({
  from: 'onboarding@resend.dev',  // Use this for testing
  to: 'your-email@gmail.com',      // Your actual email
  subject: 'Hello from Resend!',
  html: '<h1>It works!</h1><p>Your API key is working correctly.</p>'
});
```

### With Your Own Domain (after verification):
```javascript
await resend.emails.send({
  from: 'noreply@yourdomain.com',  // Your verified domain
  to: 'customer@example.com',
  subject: 'Welcome!',
  html: '<p>Welcome to our platform!</p>'
});
```

---

## Common Issues & Solutions

### ❌ "API key is invalid"
**Causes:**
- Key was copied incorrectly (missing characters)
- Key was revoked in the dashboard
- Account not verified
- Using an old/expired key

**Solutions:**
1. Generate a **new API key**
2. Copy the **entire key** (starts with `re_`)
3. Check for extra spaces before/after the key
4. Verify your email address in Resend

---

### ❌ "Domain not verified"
**Cause:** Trying to send from an unverified domain

**Solutions:**
1. Use `onboarding@resend.dev` for testing
2. OR verify your domain (see Step 6)

---

### ❌ "Rate limit exceeded"
**Cause:** Free tier limits (100 emails/day)

**Solutions:**
1. Wait 24 hours for reset
2. Upgrade to paid plan
3. Use test addresses for development

---

## API Key Best Practices

### ✅ DO:
- Store keys in `.env` files
- Add `.env` to `.gitignore`
- Use different keys for dev/staging/production
- Rotate keys periodically
- Use "Sending Access" permission when possible

### ❌ DON'T:
- Commit keys to Git
- Share keys publicly
- Use production keys in development
- Hardcode keys in source code

---

## Resend Free Tier Limits

- **100 emails per day**
- **3,000 emails per month**
- Test email addresses only (without domain verification)
- Full API access

---

## Quick Reference

| Action | URL |
|--------|-----|
| Dashboard | https://resend.com/home |
| API Keys | https://resend.com/api-keys |
| Domains | https://resend.com/domains |
| Docs | https://resend.com/docs |
| API Reference | https://resend.com/docs/api-reference |

---

## Test Commands

```bash
# Quick test (3 tests)
npm test

# Comprehensive test (9 tests)
npm run test-all

# Simple diagnostic
node simple-test.js

# Full diagnostics
node diagnose.js
```

---

## Need Help?

1. **Resend Docs**: https://resend.com/docs
2. **API Reference**: https://resend.com/docs/api-reference/emails/send-email
3. **Support**: https://resend.com/support
4. **Discord**: https://resend.com/discord

---

## Summary Checklist

- [ ] Created Resend account
- [ ] Verified email address
- [ ] Generated API key
- [ ] Copied entire key (starts with `re_`)
- [ ] Added key to `mail_api/.env`
- [ ] Ran `npm test` successfully
- [ ] (Optional) Verified custom domain
- [ ] Sent test email

---

**🎉 You're all set! Your Resend API is ready to use.**
