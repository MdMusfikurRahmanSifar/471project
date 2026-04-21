import { Resend } from 'resend';
import dotenv from 'dotenv';

dotenv.config();

const resend = new Resend(process.env.RESEND_API_KEY);

async function testBasicEmail() {
  console.log('🧪 Test 1: Basic Email Send');
  console.log('API Key:', process.env.RESEND_API_KEY?.substring(0, 10) + '...');
  
  try {
    const { data, error } = await resend.emails.send({
      from: 'onboarding@resend.dev',
      to: 'delivered@resend.dev',
      subject: 'Test Email from Resend API',
      html: '<strong>Hello!</strong> This is a test email.'
    });

    if (error) {
      console.error('❌ Error:', error);
      return false;
    }

    console.log('✅ Success! Email ID:', data.id);
    return true;
  } catch (err) {
    console.error('❌ Exception:', err.message);
    return false;
  }
}

async function testAPIKeyValidation() {
  console.log('\n🧪 Test 2: API Key Validation');
  
  try {
    const { data, error } = await resend.apiKeys.list();
    
    if (error) {
      console.error('❌ Error:', error);
      return false;
    }

    console.log('✅ API Key is valid!');
    console.log('Keys found:', data?.data?.length || 0);
    return true;
  } catch (err) {
    console.error('❌ Exception:', err.message);
    return false;
  }
}

async function testDomainList() {
  console.log('\n🧪 Test 3: List Domains');
  
  try {
    const { data, error } = await resend.domains.list();
    
    if (error) {
      console.error('❌ Error:', error);
      return false;
    }

    console.log('✅ Domains retrieved!');
    console.log('Domains:', data?.data?.length || 0);
    if (data?.data?.length > 0) {
      data.data.forEach(domain => {
        console.log(`  - ${domain.name} (${domain.status})`);
      });
    }
    return true;
  } catch (err) {
    console.error('❌ Exception:', err.message);
    return false;
  }
}

async function runAllTests() {
  console.log('🚀 Starting Resend API Tests\n');
  console.log('='.repeat(50));
  
  const results = [];
  
  results.push(await testBasicEmail());
  results.push(await testAPIKeyValidation());
  results.push(await testDomainList());
  
  console.log('\n' + '='.repeat(50));
  console.log('\n📊 Test Summary:');
  console.log(`Passed: ${results.filter(r => r).length}/${results.length}`);
  console.log(`Failed: ${results.filter(r => !r).length}/${results.length}`);
}

runAllTests();
