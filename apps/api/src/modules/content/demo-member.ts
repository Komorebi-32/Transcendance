import { ApiException } from '../../common/errors/api.exception';
import type { PrismaService } from '../../common/prisma/prisma.service';

/** TEMPORARY until login exists: files and contents belong to the demo member Ada (make seed). */
const DEMO_OWNER_EMAIL = 'ada@example.com';

/** TEMPORARY until login exists: the member who sends files and adds contents. */
export async function findDemoMember(prisma: PrismaService) {
  const member = await prisma.user.findUnique({ where: { email: DEMO_OWNER_EMAIL } });
  if (!member) throw new ApiException('internal', 'Demo member missing: run make seed');
  return member;
}
