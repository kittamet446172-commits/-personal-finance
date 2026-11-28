import { betterAuth } from 'better-auth';
import { createAuthMiddleware, APIError } from 'better-auth/api';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { PrismaClient } from '@prisma/client';
import { Resend } from 'resend';

let authInstance: ReturnType<typeof betterAuth> | null = null;

export function createAuth(prisma: PrismaClient) {
  if (authInstance) return authInstance;

  const secret = process.env.BETTER_AUTH_SECRET;
  if (!secret) throw new Error('BETTER_AUTH_SECRET env var is required');

  authInstance = betterAuth({
    database: prismaAdapter(prisma, {
      provider: 'postgresql',
    }),
    baseURL: process.env.BETTER_AUTH_URL ?? 'http://localhost:4000',
    secret,
    trustedOrigins: [
      ...(process.env.FRONTEND_URL ?? 'http://localhost:3000')
        .split(',')
        .map((u) => u.trim())
        .filter(Boolean),
      'https://*.vercel.app',
    ],
    advanced: {
      useSecureCookies: true,
      disableCSRFCheck: true,
      defaultCookieAttributes: {
        sameSite: 'none' as const,
        secure: true,
      },
    },
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 8,
      sendResetPassword: async ({ user, url }) => {
        const apiKey = process.env.RESEND_API_KEY;
        if (!apiKey) {
          console.error('[auth] RESEND_API_KEY not set — cannot send reset email');
          return;
        }
        const resend = new Resend(apiKey);
        const from = process.env.RESEND_FROM_EMAIL ?? 'onboarding@resend.dev';
        await resend.emails.send({
          from,
          to: user.email,
          subject: 'รีเซ็ตรหัสผ่าน Long Gu',
          html: `
            <div style="font-family:sans-serif;max-width:480px;margin:0 auto">
              <h2>รีเซ็ตรหัสผ่าน Long Gu</h2>
              <p>สวัสดี ${user.name},</p>
              <p>คลิกปุ่มด้านล่างเพื่อตั้งรหัสผ่านใหม่ ลิงก์นี้จะหมดอายุใน 1 ชั่วโมง</p>
              <a href="${url}" style="display:inline-block;padding:12px 24px;background:#18181b;color:#fff;text-decoration:none;border-radius:6px;margin:16px 0">
                รีเซ็ตรหัสผ่าน
              </a>
              <p style="color:#71717a;font-size:13px">ถ้าคุณไม่ได้ขอรีเซ็ตรหัสผ่าน ไม่ต้องทำอะไรครับ</p>
            </div>
          `,
        });
      },
    },
    user: {
      additionalFields: {},
    },
    hooks: {
      before: createAuthMiddleware(async (ctx) => {
        if (ctx.path === '/sign-up/email') {
          const inviteCode = ctx.headers?.get('x-invite-code');
          const expected = process.env.INVITE_CODE;
          if (expected && inviteCode !== expected) {
            throw new APIError('FORBIDDEN', { message: 'รหัสเชิญไม่ถูกต้อง' });
          }
        }
      }),
    },
  }) as ReturnType<typeof betterAuth>;

  return authInstance;
}

export function getAuth() {
  if (!authInstance) {
    throw new Error('Auth not initialized. Call createAuth() first.');
  }
  return authInstance;
}
