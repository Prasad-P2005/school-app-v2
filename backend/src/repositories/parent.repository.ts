import { eq, sql } from 'drizzle-orm';

import { db } from '../db/index.js';
import { parentDetails } from '../db/schema/index.js';

interface ParentInput {
  name: string;
  relationship: string;
  email: string;
  mobile: string;
  altContact?: string | null;
}

export const parentRepository = {
  async find(userId: string) {
    const [row] = await db.select().from(parentDetails).where(eq(parentDetails.userId, userId)).limit(1);
    return row;
  },

  async upsert(userId: string, data: ParentInput): Promise<void> {
    await db
      .insert(parentDetails)
      .values({
        userId,
        name: data.name,
        relationship: data.relationship,
        email: data.email,
        mobile: data.mobile,
        altContact: data.altContact ?? null,
      })
      .onConflictDoUpdate({
        target: parentDetails.userId,
        set: {
          name: data.name,
          relationship: data.relationship,
          email: data.email,
          mobile: data.mobile,
          altContact: data.altContact ?? null,
          updatedAt: sql`now()`,
        },
      });
  },

  async update(userId: string, data: ParentInput): Promise<void> {
    await db
      .update(parentDetails)
      .set({
        name: data.name,
        relationship: data.relationship,
        email: data.email,
        mobile: data.mobile,
        altContact: data.altContact ?? null,
        updatedAt: sql`now()`,
      })
      .where(eq(parentDetails.userId, userId));
  },

  async setOtp(
    userId: string,
    otp: { hash: string; salt: string; expiresAt: Date; lastSentAt: Date },
  ): Promise<void> {
    await db
      .update(parentDetails)
      .set({
        otpCodeHash: otp.hash,
        otpSalt: otp.salt,
        otpExpiresAt: otp.expiresAt,
        otpLastSentAt: otp.lastSentAt,
        otpAttempts: 0,
        updatedAt: sql`now()`,
      })
      .where(eq(parentDetails.userId, userId));
  },

  async incrementAttempts(userId: string): Promise<void> {
    await db
      .update(parentDetails)
      .set({ otpAttempts: sql`${parentDetails.otpAttempts} + 1`, updatedAt: sql`now()` })
      .where(eq(parentDetails.userId, userId));
  },

  async markVerified(userId: string): Promise<void> {
    await db
      .update(parentDetails)
      .set({
        verifiedAt: sql`now()`,
        otpCodeHash: null,
        otpSalt: null,
        otpExpiresAt: null,
        otpLastSentAt: null,
        otpAttempts: 0,
        updatedAt: sql`now()`,
      })
      .where(eq(parentDetails.userId, userId));
  },

  async isVerified(userId: string): Promise<boolean> {
    const [row] = await db
      .select({ verifiedAt: parentDetails.verifiedAt })
      .from(parentDetails)
      .where(eq(parentDetails.userId, userId))
      .limit(1);
    return Boolean(row?.verifiedAt);
  },
};
