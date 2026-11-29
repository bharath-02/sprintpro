import "server-only";

import { Resend } from "resend";

import type { EmailProvider, VerificationEmail } from "@/modules/auth/ports/email-provider";

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const replacements: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return replacements[character]!;
  });
}

export class ResendEmailProvider implements EmailProvider {
  private readonly client: Resend;
  private readonly sender: string;

  constructor(apiKey: string, sender: string) {
    this.client = new Resend(apiKey);
    this.sender = sender;
  }

  async sendVerificationEmail(message: VerificationEmail): Promise<void> {
    const name = escapeHtml(message.fullName);
    const { error } = await this.client.emails.send({
      from: this.sender,
      to: message.recipient,
      subject: "Confirm your SprintPro email",
      text: `Hi ${message.fullName}, confirm your email before ${message.expiresAt.toISOString()}: ${message.verificationUrl}`,
      html: `<p>Hi ${name},</p><p>Confirm your email to enter SprintPro.</p><p><a href="${escapeHtml(message.verificationUrl)}">Confirm email</a></p><p>This link expires in 30 minutes.</p>`,
    });
    if (error) throw new Error("Verification email delivery failed.");
  }
}
