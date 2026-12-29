import { Controller, Get, Param } from '@nestjs/common';
import { UuidSchema, type Profile, type Uuid } from '@ft/shared';
import { ZodValidationPipe } from '../../common/validation/zod-validation.pipe';
import { ProfilesService } from './profiles.service';

/** The HTTP routes of profiles, under /api/users. */
@Controller('users')
export class ProfilesController {
  constructor(private readonly profiles: ProfilesService) {}

  @Get(':id')
  get(@Param('id', new ZodValidationPipe(UuidSchema)) id: Uuid): Promise<Profile> {
    return this.profiles.get(id);
  }
}
