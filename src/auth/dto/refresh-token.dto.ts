import z from 'zod';

export const RefreshTokenBody = z
  .object({
    refreshToken: z
      .string()
      .min(1, { message: 'Refresh token không được để trống' }),
  })
  .strict();

export type RefreshTokenDto = z.TypeOf<typeof RefreshTokenBody>;

export const RefreshTokenRes = z.object({
  data: z.object({
    accessToken: z.string(),
    refreshToken: z.string(),
  }),
  message: z.string(),
});

export type RefreshTokenResType = z.TypeOf<typeof RefreshTokenRes>;
