import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { fail, handleError } from "@/lib/api";
import { setSessionCookie, upsertOAuthUser } from "@/lib/auth";
import { localPath } from "@/lib/utils";
import {
  DEMO_PROFILES,
  callbackUrl,
  getProvider,
  isConfigured,
  type OAuthProviderId,
} from "@/lib/oauth";

export async function GET(
  req: Request,
  ctx: { params: Promise<{ provider: string }> },
) {
  try {
    const { provider: id } = await ctx.params;
    const provider = getProvider(id);
    if (!provider) return fail("Nieznany dostawca logowania.", 404);

    const url = new URL(req.url);
    const origin = url.origin;
    const next = localPath(url.searchParams.get("next"), "/profil");

    // Bez kluczy API logujemy konto demonstracyjne – flow UI działa identycznie.
    if (!isConfigured(provider)) {
      const demo = DEMO_PROFILES[provider.id as OAuthProviderId];
      const user = await upsertOAuthUser({ provider: provider.id, ...demo });
      await setSessionCookie(user);
      return NextResponse.redirect(new URL(next, origin));
    }

    const state = crypto.randomUUID();
    const jar = await cookies();
    jar.set(`gw_oauth_${provider.id}`, `${state}|${next}`, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 600,
    });

    const authorize = new URL(provider.authorizeUrl);
    authorize.searchParams.set("client_id", provider.clientId!);
    authorize.searchParams.set("redirect_uri", callbackUrl(origin, provider.id));
    authorize.searchParams.set("response_type", "code");
    authorize.searchParams.set("scope", provider.scope);
    authorize.searchParams.set("state", state);
    if (provider.id === "google") authorize.searchParams.set("prompt", "select_account");

    return NextResponse.redirect(authorize.toString());
  } catch (error) {
    return handleError(error);
  }
}
