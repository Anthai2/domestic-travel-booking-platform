import { createTransport } from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

const transporter = createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const canConnectEmailService = async () => {
  try {
    return await transporter.verify();
  } catch (error) {
    console.error("Error connecting to email service:", error);
    return false;
  }
};

const sendEmail = async (to, subject, html, text) => {
  if (!(await canConnectEmailService())) {
    throw new Error("Cannot connect to email service");
  }

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to,
    subject,
    html,
    text,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log("Email sent: " + info.response);
  } catch (error) {
    console.error("Error sending email:", error);
  }
};

const sendVerificationOtpEmail = async ({ email, fullName, username, otp }) => {
  const displayName = fullName || username;
  const subject = "Verify your email address";
  const html = `
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #111827;">
      <h2>Hello ${displayName}!</h2>
      <p>Thank you for registering on Domestic Travel Booking Platform.</p>
      <p>Your verification code is:</p>
      <div style="font-size: 32px; font-weight: bold; letter-spacing: 6px; margin: 16px 0; color: #2563eb;">
        ${otp}
      </div>
      <p>This OTP will expire in 10 minutes.</p>
    </div>
  `;
  const text = `Hello ${displayName}! Your verification code is ${otp}. This OTP will expire in 10 minutes.`;

  return sendEmail(email, subject, html, text);
};

const sendWelcomeEmail = async ({ email, fullName, username }) => {
  const displayName = fullName || username;
  const subject = "Welcome to Domestic Travel Booking Platform";
  const html = `
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #111827;">
      <h2>Welcome ${displayName}!</h2>
      <p>Your email has been verified successfully.</p>
      <p>You can now log in with your username:</p>
      <p><strong>${username}</strong></p>
    </div>
  `;
  const text = `Welcome ${displayName}! Your email has been verified successfully. You can now log in with your username: ${username}`;

  return sendEmail(email, subject, html, text);
};

export {
  sendEmail,
  canConnectEmailService,
  sendVerificationOtpEmail,
  sendWelcomeEmail,
};
