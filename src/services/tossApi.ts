import { createMtlsAgent } from '../plugins/mtls';
import { env } from '../config/env';

const agent = createMtlsAgent();

export async function tossGet<T>(path: string, accessToken: string): Promise<T> {
  const res = await fetch(`${env.TOSS_API_BASE_URL}${path}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
    // @ts-expect-error Node.js fetch agent
    agent,
  });
  if (!res.ok) throw new Error(`Toss API ${res.status}: ${path}`);
  return res.json() as Promise<T>;
}

export async function tossPost<T>(path: string, body: unknown, accessToken: string): Promise<T> {
  const res = await fetch(`${env.TOSS_API_BASE_URL}${path}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    // @ts-expect-error Node.js fetch agent
    agent,
  });
  if (!res.ok) throw new Error(`Toss API ${res.status}: ${path}`);
  return res.json() as Promise<T>;
}
