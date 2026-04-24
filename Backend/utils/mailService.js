const { Resend } = require('resend');

const resend = new Resend(process.env.RESEND_API_KEY);

const sendWelcomeEmail = async (userEmail, userName, userRole, password) => {
  try {
    const { data, error } = await resend.emails.send({
      from: 'onboarding@resend.dev',
      to: userEmail,
      subject: 'Welcome to NeedSponsor - Your Account Has Been Created',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #4CAF50; color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0; }
            .content { background-color: #f9f9f9; padding: 30px; border-radius: 0 0 5px 5px; }
            .credentials { background-color: #fff; padding: 15px; border-left: 4px solid #4CAF50; margin: 20px 0; }
            .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
            .button { display: inline-block; padding: 12px 24px; background-color: #4CAF50; color: white; text-decoration: none; border-radius: 5px; margin-top: 15px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Welcome to NeedSponsor!</h1>
            </div>
            <div class="content">
              <h2>Hello ${userName},</h2>
              <p>Your account has been successfully created by an administrator. We're excited to have you on board!</p>
              
              <div class="credentials">
                <h3>Your Account Details:</h3>
                <p><strong>Email:</strong> ${userEmail}</p>
                <p><strong>Password:</strong> ${password}</p>
                <p><strong>Role:</strong> ${userRole.charAt(0).toUpperCase() + userRole.slice(1)}</p>
              </div>
              
              <p><strong>Important:</strong> Please keep your credentials secure and consider changing your password after your first login.</p>
              
              <p>You can now log in to your account and start exploring the platform.</p>
              
              <a href="${process.env.FRONTEND_BASE_URL || 'http://localhost:3000'}/login" class="button">Login to Your Account</a>
              
              <p style="margin-top: 30px;">If you have any questions or need assistance, please don't hesitate to contact our support team.</p>
            </div>
            <div class="footer">
              <p>&copy; ${new Date().getFullYear()} NeedSponsor. All rights reserved.</p>
            </div>
          </div>
        </body>
        </html>
      `
    });

    if (error) {
      console.error('❌ Email sending failed:', error);
      return { success: false, error };
    }

    console.log('✅ Welcome email sent successfully! Email ID:', data.id);
    return { success: true, emailId: data.id };
  } catch (err) {
    console.error('❌ Exception while sending email:', err.message);
    return { success: false, error: err.message };
  }
};

module.exports = { sendWelcomeEmail };
