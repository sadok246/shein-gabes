import "server-only";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { createHash, randomBytes } from "node:crypto";
import type { RoleName } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { SESSION_COOKIE } from "@/i18n/config";
import { can, type Permission } from "@/lib/permissions";

const SESSION_ISSUER = "gabes-fashion-store";
const SESSION_AUDIENCE = "admin";

function getSecret(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("AUTH_SECRET must be set to at least 32 characters.");
  }
  return new TextEncoder().encode(secret);
}

export function sessionTtlSeconds(): number {
  const hours = Number(process.env.SESSION_TTL_HOURS ?? 12);
  return Math.max(1, Number.isFinite(hours) ? hours : 12) * 3600;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export type AdminSession = {
  user: {
    id: string;
    name: string;
    email: string;
    role: RoleName;
  };
  sessionId: string;
  expiresAt: Date;
};

export async function createSession(userId: string): Promise<void> {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + sessionTtlSeconds() * 1000);
  const headerStore = await headers();
  const session = await prisma.session.create({
    data: {
      userId,
      tokenHash: hashToken(token),
      expiresAt,
      ip: headerStore.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null,
      userAgent: headerStore.get("user-agent")?.slice(0, 500) ?? null,
    },
  });

  const jwt = await new SignJWT({ sid: session.id })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuer(SESSION_ISSUER)
    .setAudience(SESSION_AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(Math.floor(expiresAt.getTime() / 1000))
    .sign(getSecret());

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, jwt, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (token) {
    try {
      const { payload } = await jwtVerify(token, getSecret(), {
        issuer: SESSION_ISSUER,
        audience: SESSION_AUDIENCE,
      });
      if (typeof payload.sid === "string") {
        await prisma.session.delete({ where: { id: payload.sid } }).catch(() => undefined);
      }
    } catch {
      // invalid token: just clear it
    }
  }
  cookieStore.set(SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export const getSession = cache(async (): Promise<AdminSession | null> => {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getSecret(), {
      issuer: SESSION_ISSUER,
      audience: SESSION_AUDIENCE,
    });
    if (typeof payload.sid !== "string") return null;
    const session = await prisma.session.findUnique({
      where: { id: payload.sid },
      include: { user: { include: { role: true } } },
    });
    if (!session || session.expiresAt.getTime() <= Date.now()) return null;
    if (!session.user.active) return null;
    return {
      user: {
        id: session.user.id,
        name: session.user.name,
        email: session.user.email,
        role: session.user.role.name,
      },
      sessionId: session.id,
      expiresAt: session.expiresAt,
    };
  } catch {
    return null;
  }
});

export async function requireAdmin(): Promise<AdminSession> {
  const session = await getSession();
  if (!session) redirect("/admin/login");
  return session;
}

export async function requirePermission(permission: Permission): Promise<AdminSession> {
  const session = await requireAdmin();
  if (!can(session.user.role, permission)) {
    redirect("/admin/dashboard?denied=1");
  }
  return session;
}

export async function requirePermissionForAction(permission: Permission): Promise<AdminSession> {
  const session = await getSession();
  if (!session) throw new Error("errors.unauthorized");
  if (!can(session.user.role, permission)) throw new Error("errors.forbidden");
  return session;
}

export async function authenticate(email: string, password: string) {
  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase() },
    include: { role: true },
  });
  if (!user) return { ok: false as const, reason: "invalid" as const };
  if (!user.active) return { ok: false as const, reason: "inactive" as const };
  const valid = await verifyPassword(password, user.passwordHash);
  if (!valid) return { ok: false as const, reason: "invalid" as const };
  await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
  return { ok: true as const, user };
}

export async function countUsers(): Promise<number> {
  return prisma.user.count();
}

export function hasPermission(session: AdminSession | null, permission: Permission): boolean {
  return can(session?.user.role, permission);
}
