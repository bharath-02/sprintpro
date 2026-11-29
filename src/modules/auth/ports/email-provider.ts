export type VerificationEmail = {
  recipient: string;
  fullName: string;
  verificationUrl: string;
  expiresAt: Date;
};

export interface EmailProvider {
  sendVerificationEmail(message: VerificationEmail): Promise<void>;
}
