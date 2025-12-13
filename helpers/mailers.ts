import nodemailer from "nodemailer"
import bcryptjs from "bcryptjs"
import prisma from "@/lib/prisma"

export const sendEmail = async ({ email, emailType, userId, extraData }: any) => {
  try {
    let hashedToken: string | null = null;

    // -----------------------------------
    // Generate hashed token ONLY when needed
    // -----------------------------------
    if (["VERIFY", "RESET"].includes(emailType)) {
      if (!userId) {
        throw new Error("userId is required for this email type");
      }
      hashedToken = await bcryptjs.hash(userId.toString(), 10);
    }

    let subject = "";
    let emailBody = "";

    // -----------------------------------
    // Handle Email Types
    // -----------------------------------
    switch (emailType) {
      case "VERIFY":
        await prisma.user.update({
          where: { id: userId },
          data: {
            verifyToken: hashedToken!,
            verifyTokenExpiry: new Date(Date.now() + 3600000),
          },
        });

        subject = "Verify Your Account – EventHub";
        emailBody = `
          <p>Welcome to <strong>EventHub</strong>!</p>
          <p>Please verify your account to continue.</p>
        `;
        break;

      case "RESET":
        await prisma.user.update({
          where: { id: userId },
          data: {
            forgotPasswordToken: hashedToken!,
            forgotPasswordTokenExpiry: new Date(Date.now() + 3600000),
          },
        });

        subject = "Reset Your Password – EventHub";
        emailBody = `<p>Click the button below to reset your password.</p>`;
        break;

      case "FORGOT_PASSWORD":
        subject = "Your New Password – EventHub";
        emailBody = `
          <p>Your temporary password:</p>
          <h3 style="color:#2C73D7;">${extraData?.randomPassword}</h3>
        `;
        break;

      case "TICKET_CONFIRMATION":
        subject = `Your Ticket for ${extraData?.eventName} – Confirmed`;
        emailBody = `
          <p>Your ticket is confirmed!</p>
          <ul>
            <li><strong>Date:</strong> ${extraData?.eventDate}</li>
            <li><strong>Venue:</strong> ${extraData?.venue}</li>
            <li><strong>Ticket ID:</strong> ${extraData?.ticketId}</li>
          </ul>
        `;
        break;

      case "EVENT_UPDATE":
        subject = `Update for ${extraData?.eventName}`;
        emailBody = `<p>${extraData?.updateMessage}</p>`;
        break;

      case "EVENT_CANCELLED":
        subject = `${extraData?.eventName} – Event Cancelled`;
        emailBody = `<p>We’re sorry to inform you that this event has been cancelled.</p>`;
        break;

      // -------------------------------------------------------------
// FIXED: Contact Form Emails
// -------------------------------------------------------------
case "CONTACT_RESPONSE": {
  const fullName =
    extraData?.name ||
    `${extraData?.firstName || ""} ${extraData?.lastName || ""}`.trim();

  subject = "We Received Your Inquiry – EventHub";
  emailBody = `
    <p>Hello <strong>${fullName}</strong>,</p>
    <p>Thank you for contacting us. We have received your inquiry regarding:</p>
    <p><strong>${extraData?.subject}</strong></p>
    <p>Our team will get back to you as soon as possible.</p>
    <p>Message you sent:</p>
    <blockquote style="border-left:4px solid #2C73D7; padding-left:10px; color:#555;">
      ${extraData?.message}
    </blockquote>
  `;
  break;
}

case "CONTACT_NOTIFICATION": {
  const fullName =
    extraData?.name ||
    `${extraData?.firstName || ""} ${extraData?.lastName || ""}`.trim();

  subject = `New Contact Inquiry – ${fullName}`;
  emailBody = `
    <p><strong>${fullName}</strong> submitted a new inquiry.</p>

    <ul>
      <li><strong>Email:</strong> ${extraData?.email}</li>
      <li><strong>Inquiry Type:</strong> ${extraData?.inquryType}</li>
      <li><strong>Subject:</strong> ${extraData?.subject}</li>
    </ul>

    <p>Message:</p>
    <blockquote style="border-left:4px solid #2C73D7; padding-left:10px; color:#555;">
      ${extraData?.message}
    </blockquote>
  `;
  break;
}}


    // -----------------------------------
    // Email Transport
    // -----------------------------------
    const transport = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    const verifyUrl =
      hashedToken ? `${process.env.DOMAIN}/verifyemail?token=${hashedToken}` : "#";

    const mailOptions = {
      from: `EventHub <${process.env.SMTP_FROM}>`,
      to: email,
      subject,
      html: `
      <html>
        <body style="margin:0; padding:0; background:#f7f8fa;">
          <div style="max-width:650px; margin:auto; padding:20px;">
            <div style="background:#2C73D7; padding:35px; text-align:center; color:white;">
              <h1>EventHub</h1>
            </div>

            <div style="background:white; padding:35px;">
              <h2 style="text-align:center; color:#2C73D7;">${subject}</h2>
              <div style="font-size:15px; color:#333; margin-top:20px;">
                ${emailBody}
              </div>

              ${
                ["VERIFY", "RESET"].includes(emailType)
                  ? `
              <div style="text-align:center; margin:35px 0;">
                <a href="${verifyUrl}"
                  style="background:#2C73D7; padding:14px 32px; color:white; text-decoration:none; border-radius:6px;">
                  ${emailType === "VERIFY" ? "Verify My Account" : "Reset Password"}
                </a>
              </div>
              `
                  : ""
              }
            </div>

            <div style="text-align:center; margin-top:25px; color:#6b7280;">
              © ${new Date().getFullYear()} EventHub
            </div>
          </div>
        </body>
      </html>
      `,
    };

    const mailResponse = await transport.sendMail(mailOptions);
    return mailResponse;
  } catch (error: any) {
    console.error(error);
    throw new Error(error.message);
  }
};
