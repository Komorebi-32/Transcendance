import { Injectable } from '@nestjs/common';
import type { Profile, Uuid } from '@ft/shared';
import { ApiException } from '../../common/errors/api.exception';
import { PrismaService } from '../../common/prisma/prisma.service';

/** The only columns of `users` a profile reads: never the email or the password hash. */
const PROFILE_COLUMNS = { id: true, displayName: true, bio: true, avatarFileId: true } as const;

/** The public profiles of the members, from the `users` table. */
@Injectable()
export class ProfilesService {
  constructor(private readonly prisma: PrismaService) {}

  async get(id: Uuid): Promise<Profile> {
    const profile = await this.prisma.user.findUnique({ where: { id }, select: PROFILE_COLUMNS });
    if (!profile) throw new ApiException('not_found', `Member ${id} not found`);
    return profile;
  }
}
