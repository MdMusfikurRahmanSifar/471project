import { Resend } from 'resend';

const API_KEY = 're_8gZ7Regh_9qJftrup9QcFAoCqVneeoMsCI';

console.log('Testing Resend API Key...');
console.log('API Key:', API_KEY);
console.log('Key length:', API_KEY.length);
console.log('Key starts with:', API_KEY.substring(0, 3));

const resend = new Resend(API_KEY);

// Test 1: Send basic email
console.log('\n--- Test 1: Send Email ---');
resend.emails.send({
  from: 'onboarding@resend.dev',
  to: 'delivered@resend.dev',
  subject: 'Test Email',
  html: '<p>Testing API key</p>'
}).then(result => {
  console.log('Success:', JSON.stringify(result, null, 2));
}).catch(err => {
  console.error('Error:', JSON.stringify(err, null, 2));
});

// Test 2: List domains
console.log('\n--- Test 2: List Domains ---');
resend.domains.list().then(result => {
  console.log('Success:', JSON.stringify(result, null, 2));
}).catch(err => {
  console.error('Error:', JSON.stringify(err, null, 2));
});

// Test 3: Direct fetch test
console.log('\n--- Test 3: Direct API Call ---');
fetch('https://api.resend.com/emails', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${API_KEY}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    from: 'onboarding@resend.dev',
    to: 'delivered@resend.dev',
    subject: 'Direct API Test',
    html: '<p>Testing with fetch</p>'
  })
}).then(res => res.json()).then(data => {
  console.log('Response:', JSON.stringify(data, null, 2));
}).catch(err => {
  console.error('Error:', err.message);
});
