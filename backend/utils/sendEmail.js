const nodemailer = require('nodemailer');

const sendEmail = async ({ email, subject, message }) => {
    try {
        if (!process.env.GMAIL_USER || !process.env.GMAIL_PASS) {
            console.log('[Mail System] Email skipped: GMAIL_USER or GMAIL_PASS not configured in .env');
            return;
        }

        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.GMAIL_USER,
                pass: process.env.GMAIL_PASS
            }
        });

        await transporter.sendMail({
            from: `"Groc-eva Support" <${process.env.GMAIL_USER}>`,
            to: email,
            subject: subject,
            html: message
        });    
        console.log(`[Mail System] ✅ Email successfully sent to ${email}`);
    } catch (error) {
        if (error.message && error.message.includes('535')) {
            console.warn(`[Mail System] ⚠️ Gmail Authentication Note: Google requires a 16-character App Password for SMTP in GMAIL_PASS (https://myaccount.google.com/apppasswords). Order saved successfully.`);
        } else {
            console.error(`[Mail System] ❌ Failed to send email to ${email}: ${error.message}`);
        }
    }
};

module.exports = { sendEmail };