import { readFileSync } from 'fs';
import https from 'https';
import { env } from '../config/env';

export function createMtlsAgent(): https.Agent {
  return new https.Agent({
    cert: readFileSync(env.MTLS_CERT_PATH),
    key: readFileSync(env.MTLS_KEY_PATH),
    ca: readFileSync(env.MTLS_CA_PATH),
  });
}
