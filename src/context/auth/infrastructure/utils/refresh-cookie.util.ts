import type { Response } from 'express';

const PATH_REFRESH_TOKEN = '/auth';

export function setRefreshCookie(res: Response, token: string, maxAge: number) {
  res.cookie('refresh_token', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: PATH_REFRESH_TOKEN,
    maxAge,
  });
}

export function clearRefreshCookie(res: Response) {
  res.clearCookie('refresh_token', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: PATH_REFRESH_TOKEN,
  });
}
