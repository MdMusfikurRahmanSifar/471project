import { Resend } from 'resend';
import dotenv from 'dotenv';

dotenv.config();

const resend = new Resend(process.env.RESEND_API_KEY);

// Test 1: Simple text email
async function testSimpleEmail() {
  console.log('📧 Test: Simple Text Email');
  try {
    const { data, error } = await resend.emails.send({
      from: 'onboarding@resend.dev',
      to: 'delivered@resend.dev',
      subject: 'Simple Test',
      text: 'This is a plain text email.'
    });
    console.log(error ? `❌ ${error.message}` : `✅ Sent: ${data.id}`);
    return !error;
  } catch (err) {
    console.log(`❌ ${err.message}`);
    return false;
  }
}

// Test 2: HTML email
async function testHTMLEmail() {
  console.log('\n📧 Test: HTML Email');
  try {
    const { data, error } = await resend.emails.send({
      from: 'onboarding@resend.dev',
      to: 'delivered@resend.dev',
      subject: 'HTML Test',
      html: '<h1>Hello!</h1><p>This is an <strong>HTML</strong> email.</p>'
    });
    console.log(error ? `❌ ${error.message}` : `✅ Sent: ${data.id}`);
    return !error;
  } catch (err) {
    console.log(`❌ ${err.message}`);
    return false;
  }
}

// Test 3: Email with multiple recipients
async function testMultipleRecipients() {
  console.log('\n📧 Test: Multiple Recipients');
  try {
    const { data, error } = await resend.emails.send({
      from: 'onboarding@resend.dev',
      to: ['delivered@resend.dev', 'delivered@resend.dev'],
      subject: 'Multiple Recipients Test',
      html: '<p>Testing multiple recipients</p>'
    });
    console.log(error ? `❌ ${error.message}` : `✅ Sent: ${data.id}`);
    return !error;
  } catch (err) {
    console.log(`❌ ${err.message}`);
    return false;
  }
}

// Test 4: Email with CC and BCC
async function testCCBCC() {
  console.log('\n📧 Test: CC and BCC');
  try {
    const { data, error } = await resend.emails.send({
      from: 'onboarding@resend.dev',
      to: 'delivered@resend.dev',
      cc: 'delivered@resend.dev',
      bcc: 'delivered@resend.dev',
      subject: 'CC/BCC Test',
      html: '<p>Testing CC and BCC</p>'
    });
    console.log(error ? `❌ ${error.message}` : `✅ Sent: ${data.id}`);
    return !error;
  } catch (err) {
    console.log(`❌ ${err.message}`);
    return false;
  }
}

// Test 5: Email with reply-to
async function testReplyTo() {
  console.log('\n📧 Test: Reply-To Header');
  try {
    const { data, error } = await resend.emails.send({
      from: 'onboarding@resend.dev',
      to: 'delivered@resend.dev',
      reply_to: 'reply@resend.dev',
      subject: 'Reply-To Test',
      html: '<p>Testing reply-to header</p>'
    });
    console.log(error ? `❌ ${error.message}` : `✅ Sent: ${data.id}`);
    return !error;
  } catch (err) {
    console.log(`❌ ${err.message}`);
    return false;
  }
}

// Test 6: Get email by ID (if we have one)
async function testGetEmail(emailId) {
  console.log('\n📧 Test: Get Email by ID');
  if (!emailId) {
    console.log('⏭️  Skipped (no email ID)');
    return null;
  }
  try {
    const { data, error } = await resend.emails.get(emailId);
    console.log(error ? `❌ ${error.message}` : `✅ Retrieved: ${data.id}`);
    return !error;
  } catch (err) {
    console.log(`❌ ${err.message}`);
    return false;
  }
}

// Test 7: List API keys
async function testListAPIKeys() {
  console.log('\n🔑 Test: List API Keys');
  try {
    const { data, error } = await resend.apiKeys.list();
    console.log(error ? `❌ ${error.message}` : `✅ Found ${data?.data?.length || 0} keys`);
    return !error;
  } catch (err) {
    console.log(`❌ ${err.message}`);
    return false;
  }
}

// Test 8: List domains
async function testListDomains() {
  console.log('\n🌐 Test: List Domains');
  try {
    const { data, error } = await resend.domains.list();
    console.log(error ? `❌ ${error.message}` : `✅ Found ${data?.data?.length || 0} domains`);
    if (data?.data?.length > 0) {
      data.data.forEach(d => console.log(`   - ${d.name} (${d.status})`));
    }
    return !error;
  } catch (err) {
    console.log(`❌ ${err.message}`);
    return false;
  }
}

// Test 9: List audiences
async function testListAudiences() {
  console.log('\n👥 Test: List Audiences');
  try {
    const { data, error } = await resend.audiences.list();
    console.log(error ? `❌ ${error.message}` : `✅ Found ${data?.data?.length || 0} audiences`);
    return !error;
  } catch (err) {
    console.log(`❌ ${err.message}`);
    return false;
  }
}

// Run all tests
async function runAllTests() {
  console.log('🚀 COMPREHENSIVE RESEND API TEST SUITE\n');
  console.log('API Key:', process.env.RESEND_API_KEY?.substring(0, 15) + '...\n');
  console.log('='.repeat(60));

  const results = [];
  let emailId = null;

  // Email sending tests
  results.push(await testSimpleEmail());
  results.push(await testHTMLEmail());
  results.push(await testMultipleRecipients());
  results.push(await testCCBCC());
  results.push(await testReplyTo());
  
  // API tests
  results.push(await testListAPIKeys());
  results.push(await testListDomains());
  results.push(await testListAudiences());

  console.log('\n' + '='.repeat(60));
  console.log('\n📊 FINAL RESULTS:');
  console.log(`✅ Passed: ${results.filter(r => r === true).length}`);
  console.log(`❌ Failed: ${results.filter(r => r === false).length}`);
  console.log(`⏭️  Skipped: ${results.filter(r => r === null).length}`);
  console.log(`\n🎯 Success Rate: ${Math.round((results.filter(r => r === true).length / results.filter(r => r !== null).length) * 100)}%`);
}

runAllTests();
