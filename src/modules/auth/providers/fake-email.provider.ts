import type { EmailProvider, VerificationEmail } from "@/modules/auth/ports/email-provider";

type FakeEmailGlobal = typeof globalThis & { sprintProFakeEmails?: VerificationEmail[] };

function getMailbox(): VerificationEmail[] {
  const globalWithMailbox = globalThis as FakeEmailGlobal;
  globalWithMailbox.sprintProFakeEmails ??= [];
  return globalWithMailbox.sprintProFakeEmails;
}

export class FakeEmailProvider implements EmailProvider {
  shouldFail = false;

  async sendVerificationEmail(message: VerificationEmail): Promise<void> {
    if (this.shouldFail) throw new Error("Fake email delivery failure.");
    getMailbox().push(message);
  }
}

export function readFakeEmailPreviews(): VerificationEmail[] {
  return [...getMailbox()].reverse();
}
