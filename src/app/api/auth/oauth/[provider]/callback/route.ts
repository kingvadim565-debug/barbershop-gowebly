import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { handleError } from "@/lib/api";
import { setSessionCookie, upsertOAuthUser } from "@/lib/auth";
import { callbackUrl, getProvider, isConfigured, normalizeProfile } from "@/lib/oauth";

export async function GET(
  req: Request,
  ctx: { params: Promise<{ provider: string }> },
) {
  const url = new URL(req.url);
  const origin = url.origin;
  const denied = (reason: string) =>
    NextResponse.redirect(new URL(`/logowanie?error=${reason}`, origin));

  try {
    const { provider: id } = await ctx.params;
    const provider = getProvider(id);
    if (!provider || !isConfigured(provider)) return denied("provider");

    const code = url.searchParams.get("code");
    const state = url.searchParams.get("state");
    if (!code || !state) return denied("cancelled");

    const jar = await cookies();
    const cookieName = `gw_oauth_${provider.id}`;
    const stored = jar.get(cookieName)?.value;
    jar.delete(cookieName);

    const [expectedState, next = "/profil"] = (stored ?? "").split("|");
    if (!expectedState || expectedState !== state) return denied("state");

    const tokenRes = await fetch(provider.tokenUrl, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: provider.clientId!,
        client_secret: provider.clientSecret!,
        redirect_uri: callbackUrl(origin, provider.id),
        grant_type: "authorization_code",
      }),
    });
    if (!tokenRes.ok) return denied("token");

    const { access_token: accessToken } = (await tokenRes.json()) as {
      access_token?: string;
    };
    if (!accessToken) return denied("token");

    const profileRes = await fetch(provider.userInfoUrl, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!profileRes.ok) return denied("profile");

    const profile = normalizeProfile(provider.id, await profileRes.json());
    const user = await upsertOAuthUser({ provider: provider.id, ...profile });
    await setSessionCookie(user);

    return NextResponse.redirect(new URL(next, origin));
  } catch (error) {
    handleError(error);
    return denied("unknown");
  }
}
