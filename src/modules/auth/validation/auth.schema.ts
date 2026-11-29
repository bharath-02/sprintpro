import { z } from "zod";

import { isPasswordWithinByteLimit, PASSWORD_MIN_CHARACTERS } from "@/modules/auth/validation/password-policy";

const passwordSchema = z
  .string()
  .min(PASSWORD_MIN_CHARACTERS, `Password must contain at least ${PASSWORD_MIN_CHARACTERS} characters.`)
  .refine(isPasswordWithinByteLimit, "Password is too long.");

const normalizedEmailSchema = z.string().trim().toLowerCase().max(320).pipe(z.email());

export const registrationSchema = z
  .object({
    fullName: z.string().trim().min(1).max(200),
    companyName: z.string().trim().min(1).max(200),
    email: normalizedEmailSchema,
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((input) => input.password === input.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  });

export const loginSchema = z.object({
  email: normalizedEmailSchema,
  password: passwordSchema,
  rememberMe: z.boolean().default(false),
});

export const resendVerificationSchema = z.object({ email: normalizedEmailSchema });
export const verificationTokenSchema = z.string().regex(/^[A-Za-z0-9_-]{43}$/, "Invalid verification token.");

export type RegistrationInput = z.infer<typeof registrationSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
