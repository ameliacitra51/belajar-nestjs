import { existsSync, mkdirSync, unlinkSync } from 'fs';

export const ensureFolderExists = (path: string) => {
  if (!existsSync(path)) {
    mkdirSync(path, { recursive: true });
  }
};

export const deleteFile = (path: string) => {
  if (existsSync(path)) {
    unlinkSync(path);
  }
};
