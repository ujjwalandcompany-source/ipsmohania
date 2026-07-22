// IPS Mohania - NextAuth v5 Configuration
// Credentials provider with bcrypt password verification

import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { prisma } from "@/services/prisma";
import { UserRole } from "@prisma/client";
import bcrypt from "bcryptjs";
import { loginRateLimit, getClientIp } from "@/lib/rate-limit";

export const { handlers, signIn, signOut, auth } = NextAuth({
  session: { strategy: "jwt" },

  pages: {
    signIn: "/admin/login",
    error: "/admin/login",
  },

  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
      },

      async authorize(credentials, request) {
        // Basic input guard
        if (
          !credentials?.username ||
          !credentials?.password ||
          typeof credentials.username !== "string" ||
          typeof credentials.password !== "string"
        ) {
          return null;
        }

        // Rate limit by IP address
        const ip = getClientIp(request.headers as unknown as Headers);
        const rateCheck = loginRateLimit(ip);
        if (!rateCheck.allowed) {
          throw new Error(
            `Too many login attempts. Please wait ${rateCheck.retryAfter} seconds.`
          );
        }

        // Look up user
        const user = await prisma.user.findUnique({
          where: { username: credentials.username.trim().toLowerCase() },
          select: { id: true, username: true, password: true, role: true },
        });

        if (!user) {
          // Constant-time rejection (prevents username enumeration via timing)
          await bcrypt.compare("dummy", "$2b$12$placeholder.hash.to.prevent.timing.attacks");
          return null;
        }

        // Verify password
        const passwordMatch = await bcrypt.compare(
          credentials.password,
          user.password
        );

        if (!passwordMatch) return null;

        return {
          id: user.id,
          username: user.username,
          role: user.role,
        };
      },
    }),
  ],

  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        // Store user info in JWT on first sign-in
        token.id = (user as { id: string }).id;
        token.username = (user as { username: string }).username;
        token.role = (user as { role: UserRole }).role;
      }
      return token;
    },

    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id as string;
        session.user.username = token.username as string;
        session.user.role = token.role as UserRole;
      }
      return session;
    },
  },

  jwt: {
    maxAge: parseInt(process.env.SESSION_EXPIRY_SECONDS ?? "86400"),
  },

  trustHost: process.env.AUTH_TRUST_HOST === "true",
});
