import z from 'zod';

export const LogoutBody = z
  .object({
    refreshToken: z
      .string()
      .min(1, { message: 'Refresh token không được để trống' }),
  })
  .strict();

export type LogoutDto = z.TypeOf<typeof LogoutBody>;

export const LogoutRes = z.object({
  message: z.string(),
});

export type LogoutResType = z.TypeOf<typeof LogoutRes>;
