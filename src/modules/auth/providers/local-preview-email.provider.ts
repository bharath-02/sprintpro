import "server-only";

import { randomUUID } from "node:crypto";

import type { EmailProvider, VerificationEmail } from "@/modules/auth/ports/email-provider";

export type LocalEmailPreview = VerificationEmail & { id: string; createdAt: Date };

type EmailPreviewGlobal = typeof globalThis & { sprintProLocalEmails?: LocalEmailPreview[] };

function getMailbox(): LocalEmailPreview[] {
  const globalWithMailbox = globalThis as EmailPreviewGlobal;
  globalWithMailbox.sprintProLocalEmails ??= [];
  return globalWithMailbox.sprintProLocalEmails;
}

export class LocalPreviewEmailProvider implements EmailProvider {
  async sendVerificationEmail(message: VerificationEmail): Promise<void> {
    getMailbox().push({ ...message, id: randomUUID(), createdAt: new Date() });
  }
}

export function readLocalEmailPreviews(): LocalEmailPreview[] {
  return [...getMailbox()].reverse();
}

export function clearLocalEmailPreviews(): void {
  getMailbox().length = 0;
}
