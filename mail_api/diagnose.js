// Diagnostic test for Resend API key
const API_KEY = 're_8gZ7Regh_9qJftrup9QcFAoCqVneeoMsCI';

console.log('🔍 RESEND API KEY DIAGNOSTICS\n');
console.log('=' .repeat(50));

// Check key format
console.log('\n📋 Key Information:');
console.log('  Full Key:', API_KEY);
console.log('  Length:', API_KEY.length, '(should be 37-40 chars)');
console.log('  Prefix:', API_KEY.substring(0, 3), '(should be "re_")');
console.log('  Format:', /^re_[a-zA-Z0-9_]+$/.test(API_KEY) ? '✅ Valid format' : '❌ Invalid format');

// Test with different endpoints
async function testEndpoint(name, url, method = 'GET', body = null) {
  console.log(`\n🧪 Testing: ${name}`);
  try {
    const options = {
      method,
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Type': 'application/json'
      }
    };
    
    if (body) {
      options.body = JSON.stringify(body);
    }
    
    const response = await fetch(url, options);
    const data = await response.json();
    
    console.log('  Status:', response.status);
    console.log('  Response:', JSON.stringify(data, null, 2));
    
    return response.status;
  } catch (err) {
    console.log('  ❌ Error:', err.message);
    return null;
  }
}

async function runDiagnostics() {
  console.log('\n' + '='.repeat(50));
  console.log('\n🔬 API Endpoint Tests:\n');
  
  // Test 1: Send email
  await testEndpoint(
    'Send Email',
    'https://api.resend.com/emails',
    'POST',
    {
      from: 'onboarding@resend.dev',
      to: 'delivered@resend.dev',
      subject: 'Test',
      html: '<p>Test</p>'
    }
  );
  
  // Test 2: List domains
  await testEndpoint(
    'List Domains',
    'https://api.resend.com/domains',
    'GET'
  );
  
  // Test 3: List API keys
  await testEndpoint(
    'List API Keys',
    'https://api.resend.com/api-keys',
    'GET'
  );
  
  // Test 4: Get account info (if endpoint exists)
  await testEndpoint(
    'Account Info',
    'https://api.resend.com/me',
    'GET'
  );
  
  console.log('\n' + '='.repeat(50));
  console.log('\n💡 Troubleshooting Tips:');
  console.log('  1. Verify the API key in your Resend dashboard');
  console.log('  2. Check if the key has been revoked or expired');
  console.log('  3. Ensure you copied the entire key (no spaces)');
  console.log('  4. Try generating a new API key');
  console.log('  5. Check if your Resend account is active');
  console.log('\n🔗 Resend Dashboard: https://resend.com/api-keys');
}

runDiagnostics();
