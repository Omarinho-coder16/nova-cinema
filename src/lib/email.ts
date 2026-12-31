import { Resend } from "resend";

export async function sendBookingEmail(input: {
  to: string;
  customerName: string;
  serviceName: string;
  startsAt: Date;
}) {
  const mode = process.env.EMAIL_MODE ?? "console";
  const subject = `Appointment confirmed: ${input.serviceName}`;
  const text = `Hi ${input.customerName},\n\nYour ${input.serviceName} appointment is confirmed for ${input.startsAt.toLocaleString()}.\n\nThis is a portfolio demo.\n`;
  if (mode === "console") {
    console.log("[demo email]", { to: input.to, subject, text });
    return;
  }
  const apiKey = process.env.RESEND_API_KEY;
  const testInbox = process.env.DEMO_TEST_INBOX;
  const from = process.env.EMAIL_FROM;
  if (!apiKey || !testInbox || !from) {
    throw new Error("RESEND_API_KEY, DEMO_TEST_INBOX and EMAIL_FROM are required when EMAIL_MODE=resend");
  }
  const resend = new Resend(apiKey);
  const result = await resend.emails.send({
    from,
    to: testInbox,
    subject: `[DEMO for ${input.to}] ${subject}`,
    text,
  });
  if (result.error) throw new Error(result.error.message);
}
