export const PASSWORD_MIN_CHARACTERS = 8;
export const PASSWORD_MAX_UTF8_BYTES = 512;

export function isPasswordWithinByteLimit(password: string): boolean {
  return new TextEncoder().encode(password).byteLength <= PASSWORD_MAX_UTF8_BYTES;
}
