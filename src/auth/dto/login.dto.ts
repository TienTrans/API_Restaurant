import { Role } from 'src/constants/type';
import z from 'zod';

export const LoginBody = z
  .object({
    email: z.string().email({ message: 'Email không hợp lệ' }),
    password: z.string().min(1, { message: 'Mật khẩu không được để trống' }),
  })
  .strict();

export type LoginDto = z.TypeOf<typeof LoginBody>;

export const LoginRes = z.object({
  data: z.object({
    accessToken: z.string(),
    refreshToken: z.string(),
    account: z.object({
      id: z.number(),
      name: z.string(),
      email: z.string(),
      role: z.enum([Role.Owner, Role.Employee]),
      avatar: z.string().nullable(),
    }),
  }),
  message: z.string(),
});

export type LoginResType = z.TypeOf<typeof LoginRes>;

export const LoginGoogleQuery = z.object({
  code: z.string(),
});

export type LoginGoogleQueryType = z.TypeOf<typeof LoginGoogleQuery>;
