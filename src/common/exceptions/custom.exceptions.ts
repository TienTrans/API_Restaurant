import { UnprocessableEntityException } from '@nestjs/common';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';

export class EntityError extends UnprocessableEntityException {
  fields: { message: string; field: string }[];
  constructor(fields: { message: string; field: string }[]) {
    super('Lỗi xác thực dữ liệu');
    this.fields = fields;
  }
}

export class AuthError extends UnprocessableEntityException {
  constructor(message: string) {
    super(message);
  }
}

export class ForbiddenError extends UnprocessableEntityException {
  constructor(message: string) {
    super(message);
  }
}

export function isPrismaClientKnownRequestError(
  error: unknown,
): error is PrismaClientKnownRequestError {
  return error instanceof PrismaClientKnownRequestError;
}
