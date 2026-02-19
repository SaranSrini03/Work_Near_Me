const CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** Generates a short, URL-safe referral code. */
export function generateReferralCode(): string {
  let code = "";
  for (let i = 0; i < 8; i++) {
    code += CHARS[Math.floor(Math.random() * CHARS.length)];
  }
  return code;
}
