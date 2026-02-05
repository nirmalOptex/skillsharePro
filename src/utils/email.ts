import nodemailer from "nodemailer";

export const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export async function sendCredentials(
  to: string,
  password: string
) {
  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to,
    subject: "Your Login Credentials",
    text: `Welcome!\n\nEmail: ${to}\nPassword: ${password}\n\nPlease change your password after login.`,
  });
}
