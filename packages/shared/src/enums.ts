import { z } from 'zod';

/**
 * The database enums, mirrored from apps/api/prisma/schema.prisma.
 * Owner: A (platform) created this file. Each enum's values belong to one group:
 *   ContentType, TagSource → Samira (D) · RoomVisibility → Benjamin (B) · FriendshipStatus → Amandine (C)
 *
 * Changing a value takes a migration and a change here, in the same pull request.
 * The API build checks that both sides match (apps/api/src/common/prisma/enums.check.ts).
 */

/** What a content is. One hotspot in the room per type. */
export const ContentTypeSchema = z.enum([
  'book',
  'movie',
  'music',
  'meditation',
  'photo',
  'game',
  'painting',
]);
export type ContentType = z.infer<typeof ContentTypeSchema>;

/** Who can see a room and everything in it. */
export const RoomVisibilitySchema = z.enum(['public', 'friends_only', 'private']);
export type RoomVisibility = z.infer<typeof RoomVisibilitySchema>;

/** A friendship is pending until the addressee accepts it. */
export const FriendshipStatusSchema = z.enum(['pending', 'accepted']);
export type FriendshipStatus = z.infer<typeof FriendshipStatusSchema>;

/** Who added a tag: the owner, or image recognition. */
export const TagSourceSchema = z.enum(['user', 'ai']);
export type TagSource = z.infer<typeof TagSourceSchema>;
