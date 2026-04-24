import { Resend } from 'resend';
import dotenv from 'dotenv';

dotenv.config();

const resend = new Resend(process.env.RESEND_API_KEY);

// ============================================
// EXAMPLE 1: Simple Text Email
// ============================================
async function sendSimpleEmail() {
  const { data, error } = await resend.emails.send({
    from: 'onboarding@resend.dev',
    to: 'your-email@example.com',  // Replace with your email
    subject: 'Hello from Resend!',
    text: 'This is a simple text email.'
  });

  if (error) {
    console.error('Error:', error);
  } else {
    console.log('Email sent! ID:', data.id);
  }
}

// ============================================
// EXAMPLE 2: HTML Email with Styling
// ============================================
async function sendHTMLEmail() {
  const { data, error } = await resend.emails.send({
    from: 'onboarding@resend.dev',
    to: 'your-email@example.com',
    subject: 'Welcome to Our Platform!',
    html: `
      <div style="font-family: Arial, sans-serif; padding: 20px;">
        <h1 style="color: #333;">Welcome!</h1>
        <p>Thank you for joining our platform.</p>
        <a href="https://example.com" style="
          background-color: #007bff;
          color: white;
          padding: 10px 20px;
          text-decoration: none;
          border-radius: 5px;
          display: inline-block;
        ">Get Started</a>
      </div>
    `
  });

  if (error) {
    console.error('Error:', error);
  } else {
    console.log('HTML email sent! ID:', data.id);
  }
}

// ============================================
// EXAMPLE 3: Email with Multiple Recipients
// ============================================
async function sendToMultiple() {
  const { data, error } = await resend.emails.send({
    from: 'onboarding@resend.dev',
    to: ['user1@example.com', 'user2@example.com'],
    subject: 'Team Update',
    html: '<p>This email goes to multiple recipients.</p>'
  });

  if (error) {
    console.error('Error:', error);
  } else {
    console.log('Email sent to multiple recipients! ID:', data.id);
  }
}

// ============================================
// EXAMPLE 4: Email with CC and BCC
// ============================================
async function sendWithCCBCC() {
  const { data, error } = await resend.emails.send({
    from: 'onboarding@resend.dev',
    to: 'primary@example.com',
    cc: 'manager@example.com',
    bcc: 'archive@example.com',
    subject: 'Project Update',
    html: '<p>This email has CC and BCC recipients.</p>'
  });

  if (error) {
    console.error('Error:', error);
  } else {
    console.log('Email with CC/BCC sent! ID:', data.id);
  }
}

// ============================================
// EXAMPLE 5: Email with Reply-To
// ============================================
async function sendWithReplyTo() {
  const { data, error } = await resend.emails.send({
    from: 'onboarding@resend.dev',
    to: 'customer@example.com',
    reply_to: 'support@example.com',
    subject: 'Customer Support',
    html: '<p>Reply to this email to reach our support team.</p>'
  });

  if (error) {
    console.error('Error:', error);
  } else {
    console.log('Email with reply-to sent! ID:', data.id);
  }
}

// ============================================
// EXAMPLE 6: Transactional Email (Password Reset)
// ============================================
async function sendPasswordReset(userEmail, resetToken) {
  const resetLink = `https://yourapp.com/reset-password?token=${resetToken}`;
  
  const { data, error } = await resend.emails.send({
    from: 'onboarding@resend.dev',
    to: userEmail,
    subject: 'Reset Your Password',
    html: `
      <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2>Password Reset Request</h2>
        <p>You requested to reset your password. Click the button below:</p>
        <a href="${resetLink}" style="
          background-color: #dc3545;
          color: white;
          padding: 12px 24px;
          text-decoration: none;
          border-radius: 5px;
          display: inline-block;
          margin: 20px 0;
        ">Reset Password</a>
        <p>This link expires in 1 hour.</p>
        <p>If you didn't request this, please ignore this email.</p>
      </div>
    `
  });

  if (error) {
    console.error('Error:', error);
    return false;
  } else {
    console.log('Password reset email sent! ID:', data.id);
    return true;
  }
}

// ============================================
// EXAMPLE 7: Event Registration Confirmation
// ============================================
async function sendEventConfirmation(userEmail, eventName, eventDate) {
  const { data, error } = await resend.emails.send({
    from: 'onboarding@resend.dev',
    to: userEmail,
    subject: `Registration Confirmed: ${eventName}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #28a745;">✓ Registration Confirmed!</h1>
        <p>You're all set for <strong>${eventName}</strong></p>
        <div style="background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin: 20px 0;">
          <p><strong>Event:</strong> ${eventName}</p>
          <p><strong>Date:</strong> ${eventDate}</p>
        </div>
        <p>We look forward to seeing you there!</p>
      </div>
    `
  });

  if (error) {
    console.error('Error:', error);
    return false;
  } else {
    console.log('Event confirmation sent! ID:', data.id);
    return true;
  }
}

// ============================================
// EXAMPLE 8: Sponsorship Notification
// ============================================
async function sendSponsorshipNotification(companyEmail, clubName, amount) {
  const { data, error } = await resend.emails.send({
    from: 'onboarding@resend.dev',
    to: companyEmail,
    subject: 'Sponsorship Opportunity',
    html: `
      <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2>New Sponsorship Opportunity</h2>
        <p><strong>${clubName}</strong> is seeking sponsorship.</p>
        <div style="background-color: #e7f3ff; padding: 15px; border-left: 4px solid #007bff; margin: 20px 0;">
          <p><strong>Requested Amount:</strong> $${amount}</p>
          <p><strong>Club:</strong> ${clubName}</p>
        </div>
        <a href="https://yourapp.com/sponsorships" style="
          background-color: #007bff;
          color: white;
          padding: 12px 24px;
          text-decoration: none;
          border-radius: 5px;
          display: inline-block;
        ">View Details</a>
      </div>
    `
  });

  if (error) {
    console.error('Error:', error);
    return false;
  } else {
    console.log('Sponsorship notification sent! ID:', data.id);
    return true;
  }
}

// ============================================
// EXAMPLE 9: Batch Emails (Loop)
// ============================================
async function sendBatchEmails(recipients) {
  console.log(`Sending emails to ${recipients.length} recipients...`);
  
  for (const recipient of recipients) {
    const { data, error } = await resend.emails.send({
      from: 'onboarding@resend.dev',
      to: recipient.email,
      subject: `Hello ${recipient.name}!`,
      html: `<p>Hi ${recipient.name}, this is a personalized email.</p>`
    });

    if (error) {
      console.error(`Failed to send to ${recipient.email}:`, error);
    } else {
      console.log(`✓ Sent to ${recipient.email} (ID: ${data.id})`);
    }
    
    // Add delay to avoid rate limits
    await new Promise(resolve => setTimeout(resolve, 100));
  }
}

// ============================================
// EXAMPLE 10: Check Email Status
// ============================================
async function checkEmailStatus(emailId) {
  const { data, error } = await resend.emails.get(emailId);

  if (error) {
    console.error('Error:', error);
  } else {
    console.log('Email Status:', data);
    console.log('Status:', data.last_event);
  }
}

// ============================================
// RUN EXAMPLES
// ============================================

console.log('📧 Resend API Usage Examples\n');
console.log('Uncomment the function you want to test:\n');

// Uncomment to test:
// sendSimpleEmail();
// sendHTMLEmail();
// sendToMultiple();
// sendWithCCBCC();
// sendWithReplyTo();
// sendPasswordReset('user@example.com', 'abc123token');
// sendEventConfirmation('user@example.com', 'Tech Conference 2024', 'May 15, 2024');
// sendSponsorshipNotification('company@example.com', 'Robotics Club', 5000);
// sendBatchEmails([
//   { name: 'Alice', email: 'alice@example.com' },
//   { name: 'Bob', email: 'bob@example.com' }
// ]);
// checkEmailStatus('your-email-id-here');

console.log('Edit this file to uncomment and test different examples!');
