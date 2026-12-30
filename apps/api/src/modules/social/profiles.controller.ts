import { Body, Controller, Get, Param, Patch } from '@nestjs/common';
import {
  UpdateProfileSchema,
  UuidSchema,
  type Profile,
  type UpdateProfile,
  type Uuid,
} from '@ft/shared';
import { ZodValidationPipe } from '../../common/validation/zod-validation.pipe';
import { ProfilesService } from './profiles.service';

/** The HTTP routes of profiles, under /api/users. */
@Controller('users')
export class ProfilesController {
  constructor(private readonly profiles: ProfilesService) {}

  /** Before ':id': NestJS takes the first route that matches. */
  @Get('me')
  getMine(): Promise<Profile> {
    return this.profiles.getMine();
  }

  @Get(':id')
  get(@Param('id', new ZodValidationPipe(UuidSchema)) id: Uuid): Promise<Profile> {
    return this.profiles.get(id);
  }

  /** "me" and not an id: a member can only edit their own profile. */
  @Patch('me')
  update(
    @Body(new ZodValidationPipe(UpdateProfileSchema)) changes: UpdateProfile,
  ): Promise<Profile> {
    return this.profiles.update(changes);
  }
}
