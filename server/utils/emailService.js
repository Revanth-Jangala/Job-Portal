import nodemailer from 'nodemailer';

// Transporter using environment variables (Ethereal for dev, real SMTP for prod)
export const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST || "smtp.ethereal.email",
    port: parseInt(process.env.EMAIL_PORT) || 587,
    secure: false,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

export const sendStatusEmail = async (candidateEmail, candidateName, status, jobTitle, companyName) => {
    try {
        const subject = `Update on your application for ${jobTitle} at ${companyName}`;
        const htmlBody = `
            <h2>Application Status Update</h2>
            <p>Hi ${candidateName},</p>
            <p>Your application for the <strong>${jobTitle}</strong> position at <strong>${companyName}</strong> has been <strong>${status}</strong>.</p>
            <p>Thank you for using our Job Portal!</p>
        `;

        const info = await transporter.sendMail({
            from: '"Job Portal Notifications" <no-reply@jobportal.com>',
            to: candidateEmail,
            subject,
            html: htmlBody,
        });

        console.log("Message sent: %s", info.messageId);
        console.log("Preview URL: %s", nodemailer.getTestMessageUrl(info));
        return true;
    } catch (error) {
        console.error("Error sending email:", error);
        return false;
    }
}
