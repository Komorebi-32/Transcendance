import { Injectable } from '@nestjs/common';
import type { Profile, UpdateProfile, Uuid } from '@ft/shared';
import { findDemoMember } from '../../common/demo-member';
import { ApiException } from '../../common/errors/api.exception';
import { AppEventsService } from '../../common/events/app-events.service';
import { PrismaService } from '../../common/prisma/prisma.service';

/** The only columns of `users` a profile reads: never the email or the password hash. */
const PROFILE_COLUMNS = { id: true, displayName: true, bio: true, avatarFileId: true } as const;

/** The public profiles of the members, from the `users` table. */
@Injectable()
export class ProfilesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly events: AppEventsService,
  ) {}

  async get(id: Uuid): Promise<Profile> {
    const profile = await this.prisma.user.findUnique({ where: { id }, select: PROFILE_COLUMNS });
    if (!profile) throw new ApiException('not_found', `Member ${id} not found`);
    return profile;
  }

  /** Gives the profile of the demo member. */
  async getMine(): Promise<Profile> {
    const member = await findDemoMember(this.prisma);
    return this.get(member.id);
  }

  /** Changes the fields sent, on the profile of the demo member. */
  async update(changes: UpdateProfile): Promise<Profile> {
    const member = await findDemoMember(this.prisma);
    if (changes.avatarFileId) await this.checkAvatar(changes.avatarFileId, member.id);
    const profile = await this.prisma.user.update({
      where: { id: member.id },
      data: changes,
      select: PROFILE_COLUMNS,
    });
    if (member.avatarFileId && member.avatarFileId !== profile.avatarFileId) {
      this.events.emit('avatar.replaced', { oldFileId: member.avatarFileId });
    }
    return profile;
  }

  /** An avatar is an image that the member uploaded: not a PDF, not someone else's file. */
  private async checkAvatar(fileId: Uuid, memberId: string): Promise<void> {
    const file = await this.prisma.file.findUnique({ where: { id: fileId } });
    if (file?.ownerId !== memberId || !file.mimeType.startsWith('image/')) {
      throw new ApiException('validation_failed', 'Request is invalid', [
        { path: 'avatarFileId', message: 'Not one of your images' },
      ]);
    }
  }
}
