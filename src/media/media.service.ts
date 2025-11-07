import { Injectable } from '@nestjs/common';
import { API_URL } from '../config';

@Injectable()
export class MediaService {
  uploadFile(file: Express.Multer.File): string {
    const url = `${API_URL}/static/${file.filename}`;
    return url;
  }
}
