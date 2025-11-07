import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
  UnprocessableEntityException,
} from '@nestjs/common';
import { Response } from 'express';
import { ZodError } from 'zod';
import { AuthError, ForbiddenError } from '../exceptions/custom.exceptions';
import { EntityError } from '../exceptions/custom.exceptions';

const isZodError = (error: any): error is ZodError => {
  return error instanceof ZodError;
};

const isEntityError = (error: any): error is EntityError => {
  return error instanceof EntityError;
};

const isAuthError = (error: any): error is AuthError => {
  return error instanceof AuthError;
};

const isForbiddenError = (error: any): error is ForbiddenError => {
  return error instanceof ForbiddenError;
};

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: any, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    if (isZodError(exception)) {
      return response.status(HttpStatus.UNPROCESSABLE_ENTITY).json({
        message: 'Validation error',
        errors: exception.issues,
      });
    } else if (isEntityError(exception)) {
      return response.status(HttpStatus.UNPROCESSABLE_ENTITY).json({
        message: 'Entity error',
        errors: exception.fields,
      });
    } else if (isAuthError(exception)) {
      return response.status(HttpStatus.UNAUTHORIZED).json({
        message: 'Authentication error',
        statusCode: HttpStatus.UNAUTHORIZED,
      });
    } else if (isForbiddenError(exception)) {
      return response.status(HttpStatus.FORBIDDEN).json({
        message: 'Forbidden error',
        statusCode: HttpStatus.FORBIDDEN,
      });
    } else {
      return response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        message: 'Internal server error',
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      });
    }
  }
}
