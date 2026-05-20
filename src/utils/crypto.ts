import { createDecipheriv } from 'crypto';
import { env } from '../config/env';

export function decryptAes256Gcm(encryptedHex: string): string {
  const buf = Buffer.from(encryptedHex, 'hex');
  const iv = buf.subarray(0, 12);
  const tag = buf.subarray(12, 28);
  const data = buf.subarray(28);
  const key = Buffer.from(env.TOSS_USER_ENCRYPTION_KEY, 'hex');
  const decipher = createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(data), decipher.final()]).toString('utf8');
}
