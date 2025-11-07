import { PipeTransform } from '@nestjs/common';
import { ZodType } from 'zod';

export class ZodValidationPipe<T = unknown> implements PipeTransform {
  constructor(private schema: ZodType<T>) {}

  transform(value: unknown): T {
    // schema.parse() sẽ tự động throw ZodError nếu validation fail
    // GlobalExceptionFilter sẽ bắt và xử lý ZodError
    return this.schema.parse(value);
  }
}
