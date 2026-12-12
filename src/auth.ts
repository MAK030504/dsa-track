import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { organizerEmailAllowlist } from "@/lib/organizer-allowlist";

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  secret: process.env.AUTH_SECRET,
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
    }),
  ],
  callbacks: {
    signIn({ profile }) {
      const email = profile?.email?.trim().toLowerCase();
      if (!email) return false;
      const allowed = organizerEmailAllowlist();
      return allowed.size > 0 && allowed.has(email);
    },
  },
});

export function googleAuthConfigured(): boolean {
  return Boolean(
    process.env.AUTH_GOOGLE_ID?.trim() && process.env.AUTH_GOOGLE_SECRET?.trim(),
  );
}