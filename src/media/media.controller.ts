import {
  BadRequestException,
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { MediaService } from './media.service';
import { FileInterceptor } from '@nestjs/platform-express';
import storage from './oss';
import path from 'path';

@Controller('media')
export class MediaController {
  constructor(private readonly mediaService: MediaService) {}

  @Post('upload')
  @UseInterceptors(
    FileInterceptor('file', {
      storage,
      limits: { fileSize: 1024 * 1024 * 5, fields: 1, files: 1 },
      fileFilter: (req, file, cb) => {
        const extname = path.extname(file.originalname);
        if (extname !== '.png' && extname !== '.jpg' && extname !== '.jpeg') {
          return cb(new BadRequestException('Invalid file type'), false);
        }
        cb(null, true);
      },
    }),
  )
  uploadFile(@UploadedFile() file: Express.Multer.File) {
    const url = this.mediaService.uploadFile(file);
    return { message: 'Upload file thành công', data: url };
  }
}
