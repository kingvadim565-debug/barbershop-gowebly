export type OAuthProviderId = "google" | "facebook";

interface ProviderConfig {
  id: OAuthProviderId;
  label: string;
  authorizeUrl: string;
  tokenUrl: string;
  userInfoUrl: string;
  scope: string;
  clientId?: string;
  clientSecret?: string;
}

export function getProvider(id: string): ProviderConfig | null {
  if (id === "google") {
    return {
      id: "google",
      label: "Google",
      authorizeUrl: "https://accounts.google.com/o/oauth2/v2/auth",
      tokenUrl: "https://oauth2.googleapis.com/token",
      userInfoUrl: "https://www.googleapis.com/oauth2/v3/userinfo",
      scope: "openid email profile",
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    };
  }
  if (id === "facebook") {
    return {
      id: "facebook",
      label: "Facebook",
      authorizeUrl: "https://www.facebook.com/v21.0/dialog/oauth",
      tokenUrl: "https://graph.facebook.com/v21.0/oauth/access_token",
      userInfoUrl:
        "https://graph.facebook.com/me?fields=id,name,email,picture.type(large)",
      scope: "email,public_profile",
      clientId: process.env.FACEBOOK_CLIENT_ID,
      clientSecret: process.env.FACEBOOK_CLIENT_SECRET,
    };
  }
  return null;
}

export const isConfigured = (p: ProviderConfig) =>
  Boolean(p.clientId && p.clientSecret);

export const callbackUrl = (origin: string, id: OAuthProviderId) =>
  `${origin}/api/auth/oauth/${id}/callback`;

interface RawProfile {
  name?: string;
  email?: string | null;
  picture?: string | { data?: { url?: string } };
}

export function normalizeProfile(id: OAuthProviderId, raw: RawProfile) {
  const picture =
    typeof raw.picture === "string" ? raw.picture : raw.picture?.data?.url ?? null;
  return {
    name: raw.name ?? (id === "google" ? "Użytkownik Google" : "Użytkownik Facebook"),
    email: raw.email ?? null,
    image: picture,
  };
}

/** Profile używane, gdy dostawca nie ma jeszcze kluczy API (tryb demo). */
export const DEMO_PROFILES: Record<
  OAuthProviderId,
  { name: string; email: string; image: string }
> = {
  google: {
    name: "Adam Nowak",
    email: "adam.nowak.demo@gmail.com",
    image:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&q=70&auto=format&fit=crop",
  },
  facebook: {
    name: "Piotr Lis",
    email: "piotr.lis.demo@facebook.com",
    image:
      "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&q=70&auto=format&fit=crop",
  },
};
