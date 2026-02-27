import NextAuth from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import Credentials from "next-auth/providers/credentials";
import { prisma } from "./prisma";
import bcrypt from "bcryptjs";
import { z } from "zod";

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma) as any,
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  providers: [
    Credentials({
      async authorize(credentials) {
        const parsed = LoginSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const { email, password } = parsed.data;

        const user = await prisma.user.findFirst({
          where: {
            email,
            isActive: true,
            deletedAt: null,
          },
          include: {
            organization: true,
          },
        });

        if (!user || !user.hashedPassword) return null;

        const isValid = await bcrypt.compare(password, user.hashedPassword);
        if (!isValid) return null;

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          organizationId: user.organizationId,
          organizationName: user.organization.name,
        };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.role = (user as any).role;
        token.organizationId = (user as any).organizationId;
        token.organizationName = (user as any).organizationName;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.sub;
        (session.user as any).role = token.role;
        (session.user as any).organizationId = token.organizationId;
        (session.user as any).organizationName = token.organizationName;
      }
      return session;
    },
  },
});

// Helper per verificare ruoli
export function hasRole(
  session: any,
  ...roles: Array<"ADMIN" | "SALES" | "VIEWER">
): boolean {
  return roles.includes(session?.user?.role);
}

export function requireAuth(session: any) {
  if (!session?.user) {
    throw new Error("Non autenticato");
  }
  return session.user;
}

export function requireAdmin(session: any) {
  const user = requireAuth(session);
  if (user.role !== "ADMIN") {
    throw new Error("Accesso negato: richiesto ruolo Admin");
  }
  return user;
}

export function requireSalesOrAdmin(session: any) {
  const user = requireAuth(session);
  if (!["ADMIN", "SALES"].includes(user.role)) {
    throw new Error("Accesso negato");
  }
  return user;
}
