import { body, fail, handleError, ok } from "@/lib/api";
import { normalizePhone } from "@/lib/auth";
import { mutate, newId } from "@/lib/db";

const TTL = 5 * 60 * 1000;

export async function POST(req: Request) {
  try {
    const { phone } = await body<{ phone?: string }>(req);
    const normalized = normalizePhone(phone ?? "");
    if (normalized.length < 9) return fail("Podaj poprawny numer telefonu.");

    const code = String(Math.floor(100000 + Math.random() * 900000));

    await mutate((db) => {
      const now = Date.now();
      db.otps = db.otps.filter((o) => o.expiresAt > now && o.phone !== normalized);
      db.otps.push({ id: newId("otp"), phone: normalized, code, expiresAt: now + TTL });
    });

    // Brak skonfigurowanej bramki SMS -> kod wraca do UI w trybie demo.
    const smsConfigured = Boolean(process.env.SMS_API_KEY);
    if (!smsConfigured) console.info(`[OTP] ${normalized} -> ${code}`);

    return ok({ sent: true, demoCode: smsConfigured ? null : code });
  } catch (error) {
    return handleError(error);
  }
}
