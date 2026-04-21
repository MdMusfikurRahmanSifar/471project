# Resend API Testing

This folder contains comprehensive tests for the Resend API key.

## Setup

1. Install dependencies:
```bash
npm install
```

## Run Tests

### Quick Test (3 main tests)
```bash
npm test
```

### Comprehensive Test (9 different tests)
```bash
npm run test-all
```

## What Gets Tested

### test.js (Quick Tests)
1. ✉️ Basic email sending
2. 🔑 API key validation
3. 🌐 Domain listing

### test-all.js (Comprehensive Tests)
1. 📧 Simple text email
2. 📧 HTML email
3. 📧 Multiple recipients
4. 📧 CC and BCC
5. 📧 Reply-To header
6. 🔑 List API keys
7. 🌐 List domains
8. 👥 List audiences

## API Key
The API key is stored in `.env` file and loaded automatically.

## Notes
- Uses Resend's test email addresses (`delivered@resend.dev`)
- All tests are non-destructive
- Tests validate API key functionality across different endpoints
