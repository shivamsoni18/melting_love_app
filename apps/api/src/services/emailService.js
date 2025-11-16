import dotenv from "dotenv";

dotenv.config();

let resendClient = null;

if (process.env.RESEND_API_KEY) {
  const { Resend } = await import("resend");
  resendClient = new Resend(process.env.RESEND_API_KEY);
}

export const sendEmail = async ({ to, subject, html }) => {
  if (!resendClient) {
    console.log("✅ Email skipped: No RESEND_API_KEY set.");
    return;
  }

  try {
    await resendClient.emails.send({
      from: "noreply@cellentric.com",
      to,
      subject,
      html,
    });
  } catch (err) {
    console.error("Email send error:", err.message);
  }
};
