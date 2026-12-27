import { randomUUID } from "node:crypto";
import { asc, eq, inArray } from "drizzle-orm";
import { type DatabaseExecutor } from "@/platform/db";
import { AppError } from "@/shared/errors";
import { wishlistIntent } from "./schema";

export const WISHLIST_PREFERENCES = ["exact", "alternatives", "still_deciding"] as const;
export type WishlistPreference = (typeof WISHLIST_PREFERENCES)[number];

export interface WishlistIntentDto {
  id: string;
  projectId: string;
  preference: WishlistPreference;
  notes: string | null;
  createdBy: string;
  updatedBy: string;
  createdAt: Date;
  updatedAt: Date;
}

function toWishlistDto(row: typeof wishlistIntent.$inferSelect): WishlistIntentDto {
  return {
    id: row.id,
    projectId: row.projectId,
    preference: row.preference,
    notes: row.notes,
    createdBy: row.createdBy,
    updatedBy: row.updatedBy,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

function normalizeNotes(value: string | null | undefined, field: string, max = 4000): string | null {
  if (value === undefined || value === null) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (trimmed.length > max) throw new AppError("validation", `${field} is too long`);
  return trimmed;
}

export async function getWishlistIntent(
  executor: DatabaseExecutor,
  projectId: string,
): Promise<WishlistIntentDto | null> {
  const [row] = await executor
    .select()
    .from(wishlistIntent)
    .where(eq(wishlistIntent.projectId, projectId))
    .limit(1);
  return row ? toWishlistDto(row) : null;
}

export async function listWishlistIntents(
  executor: DatabaseExecutor,
  projectIds: string[],
): Promise<WishlistIntentDto[]> {
  if (projectIds.length === 0) return [];
  const rows = await executor
    .select()
    .from(wishlistIntent)
    .where(inArray(wishlistIntent.projectId, projectIds))
    .orderBy(asc(wishlistIntent.createdAt));
  return rows.map(toWishlistDto);
}

export async function setWishlistIntent(
  executor: DatabaseExecutor,
  input: {
    projectId: string;
    preference: string;
    notes?: string | null;
    actorId: string;
  },
): Promise<WishlistIntentDto> {
  if (!(WISHLIST_PREFERENCES as readonly string[]).includes(input.preference)) {
    throw new AppError("validation", "Unknown wishlist preference");
  }
  const notes = normalizeNotes(input.notes, "Wishlist notes");
  const [row] = await executor
    .insert(wishlistIntent)
    .values({
      id: randomUUID(),
      projectId: input.projectId,
      preference: input.preference as WishlistPreference,
      notes,
      createdBy: input.actorId,
      updatedBy: input.actorId,
    })
    .onConflictDoUpdate({
      target: wishlistIntent.projectId,
      set: {
        preference: input.preference as WishlistPreference,
        notes,
        updatedBy: input.actorId,
        updatedAt: new Date(),
      },
    })
    .returning();
  if (!row) throw new AppError("conflict", "Wishlist intent could not be saved");
  return toWishlistDto(row);
}

export async function removeWishlistIntent(
  executor: DatabaseExecutor,
  projectId: string,
): Promise<void> {
  await executor.delete(wishlistIntent).where(eq(wishlistIntent.projectId, projectId));
}
