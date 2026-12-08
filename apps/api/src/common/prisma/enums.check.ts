import type * as Db from '../../generated/prisma/client';
import type * as Shared from '@ft/shared';

/**
 * Compile-time only: the build fails if an enum in @ft/shared no longer matches
 * the database (schema.prisma). Nothing here runs.
 *
 * AssertEqual<A, B> is `true` only when A and B contain exactly the same values;
 * otherwise it is `never`, and assigning `true` to it does not compile.
 */
type AssertEqual<A, B> = [A] extends [B] ? ([B] extends [A] ? true : never) : never;

export const contentTypeInSync: AssertEqual<Db.ContentType, Shared.ContentType> = true;
export const roomVisibilityInSync: AssertEqual<Db.RoomVisibility, Shared.RoomVisibility> = true;
export const friendshipStatusInSync: AssertEqual<Db.FriendshipStatus, Shared.FriendshipStatus> =
  true;
export const tagSourceInSync: AssertEqual<Db.TagSource, Shared.TagSource> = true;
