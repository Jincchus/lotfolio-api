import type { FastifyReply } from 'fastify';
import type { ApiSuccess, ApiError, PaginatedData } from '../types/index';

export function sendOk<T>(reply: FastifyReply, data: T): void {
  const body: ApiSuccess<T> = { success: true, data };
  void reply.status(200).send(body);
}

export function sendCreated<T>(reply: FastifyReply, data: T): void {
  const body: ApiSuccess<T> = { success: true, data };
  void reply.status(201).send(body);
}

export function sendPaginated<T>(
  reply: FastifyReply,
  items: T[],
  total: number,
  page: number,
  limit: number,
): void {
  const body: ApiSuccess<PaginatedData<T>> = {
    success: true,
    data: { items, total, page, limit },
  };
  void reply.status(200).send(body);
}

export function sendError(
  reply: FastifyReply,
  status: number,
  code: string,
  message: string,
): void {
  const body: ApiError = { success: false, error: { code, message } };
  void reply.status(status).send(body);
}
