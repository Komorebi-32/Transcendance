import { Injectable } from '@nestjs/common';
import type { Uuid } from '@ft/shared';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class FriendshipService {
  constructor(private readonly prisma: PrismaService) {}

  async getFriendIds(userId: Uuid): Promise<Uuid[]> {
    const rows = await this.prisma.friendship.findMany({
      where: {
        status: 'accepted',
        OR: [{ requesterId: userId }, { addresseeId: userId }], 
      },
      select: { requesterId: true, addresseeId: true },
    });
    return rows.map((row) => (row.requesterId === userId ? row.addresseeId : row.requesterId));
  }
}
