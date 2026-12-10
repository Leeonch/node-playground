export const H5_BIZ_URL = {
  "user-center": "http://localhost:3000/dist.zip",
} as const;

export type H5BizKey = keyof typeof H5_BIZ_URL;
