
import nodemailer from 'nodemailer'

export const sendEmail = async (to, subject, html) => {
  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    })

    const result = await transporter.sendMail({
      from: `"SupportSphere" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html
    })

    console.log('Email sent successfully:', result.messageId)
    return result
  } catch (error) {
    console.error('Email sending failed:', error.message)
    throw error
  }
}
