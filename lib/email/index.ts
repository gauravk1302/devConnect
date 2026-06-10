import nodemailer from 'nodemailer'

// Mailtrap Sandbox Transporter
const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'sandbox.smtp.mailtrap.io',
    port: Number(process.env.SMTP_PORT) || 2525,
    auth: {
        user: process.env.SMTP_USER || '1ce241cc1e19cb',
        pass: process.env.SMTP_PASS || 'f2fe1250ae88f6',
    },
})

// Yeh line add karni zaroori hai link banane ke liye
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

const FROM = `DevConnect <noreply@devconnect.dev>`

// 1. Email Verification (OTP Flow - Pure Black Theme)
export async function sendVerificationEmail(email: string, token: string): Promise<void> {
  const link = `${APP_URL}/verify-email?token=${token}`  // ← link banao token se
  
  await transporter.sendMail({
    from: FROM,
    to: email,
    subject: 'Verify your DevConnect email',
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:0 auto;background-color:#000000;color:#ffffff;padding:40px;border-radius:12px;border:1px solid #27272a;">
        <h2 style="color:#ffffff;margin-top:0;font-size:24px;">Welcome to DevConnect </h2>
        <p style="color:#a1a1aa;font-size:16px;line-height:1.5;">Click below to verify your email. Link expires in 24 hours.</p>
        
        <div style="margin:36px 0;text-align:center;">
          <a href="${link}" style="display:inline-block;background:#F5E827;color:#050505;padding:14px 28px;border-radius:8px;text-decoration:none;font-weight:700;font-size:16px;">
            Verify Email
          </a>
        </div>
        
        <p style="color:#71717a;font-size:12px;margin-bottom:0;">If you didn't create an account, ignore this email.</p>
      </div>
    `,
  })
}

// 2. Password Reset (Link Flow - Black Theme with your custom button color)
export async function sendPasswordResetEmail(email: string, token: string): Promise<void> {
    const link = `${APP_URL}/reset-password?token=${token}`
    
    await transporter.sendMail({
        from: FROM,
        to: email,
        subject: 'Reset your DevConnect password',
        html: `
      <div style="font-family:sans-serif;max-width:480px;margin:0 auto;background-color:#000000;color:#ffffff;padding:40px;border-radius:12px;border:1px solid #27272a;">
        <h2 style="color:#ffffff;margin-top:0;font-size:24px;">Password Reset</h2>
        <p style="color:#a1a1aa;font-size:16px;line-height:1.5;">Click the button below to reset your password. This link expires in 1 hour.</p>
        
        <div style="margin:36px 0;text-align:center;">
          <a href="${link}" style="display:inline-block;background:#F5E827;color:#050505;padding:14px 28px;border-radius:8px;text-decoration:none;font-weight:700;font-size:16px;box-shadow: 0 4px 14px rgba(245, 232, 39, 0.2);">
            Reset Password
          </a>
        </div>
        
        <p style="color:#71717a;font-size:12px;margin-bottom:0;">If you didn't request a password reset, you can safely ignore this email.</p>
      </div>
    `,
    })
}