import {
  Controller,
  Delete,
  FileTypeValidator,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseFilePipe,
  Post,
  StreamableFile,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type {} from 'multer';
import { FILE_MAX_SIZE, FILE_MIME_TYPES, UuidSchema, type Uuid } from '@ft/shared';
import { ZodValidationPipe } from '../../common/validation/zod-validation.pipe';
import { ApiException } from '../../common/errors/api.exception';
import { FilesService } from './files.service';

/**
 * The HTTP routes of uploaded files, under /api/files.
 * Multer refuses a file over FILE_MAX_SIZE (413); the pipe reads the file content
 * to check its real type (415), so a renamed file is caught.
 */
@Controller('files')
export class FilesController {
  constructor(private readonly files: FilesService) {}

  @Post()
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: FILE_MAX_SIZE } }))
  upload(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new FileTypeValidator({
            // PNG, JPEG or PDF: the shared list as one pattern
            fileType: new RegExp(`^(${FILE_MIME_TYPES.join('|')})$`),
            overrideMimeType: true,
          }),
        ],
        errorHttpStatusCode: HttpStatus.UNSUPPORTED_MEDIA_TYPE,
        fileIsRequired: false, // a missing file is a 400, checked below
      }),
    )
    file: Express.Multer.File | undefined,
  ): Promise<{ id: Uuid }> {
    if (!file) {
      throw new ApiException('validation_failed', 'File is required', [
        { path: 'file', message: 'Required' },
      ]);
    }
    return this.files.create(file);
  }

  @Get(':id')
  async get(@Param('id', new ZodValidationPipe(UuidSchema)) id: Uuid): Promise<StreamableFile> {
    const file = await this.files.get(id);
    return new StreamableFile(file.content, { type: file.mimeType });
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', new ZodValidationPipe(UuidSchema)) id: Uuid): Promise<void> {
    return this.files.remove(id);
  }
}
