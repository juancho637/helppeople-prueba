import type {
  CreateSolicitudDto,
  SolicitudResponse,
  SolicitudState,
} from '@repo/contracts';

const API_URL =
  process.env.INTERNAL_API_URL ??
  process.env.NEXT_PUBLIC_API_URL ??
  'http://localhost:3000';

export class ApiError extends Error {
  status: number;
  body: unknown;
  constructor(status: number, body: unknown) {
    const msg =
      body && typeof body === 'object' && 'message' in body
        ? String((body as { message: unknown }).message)
        : `HTTP ${status}`;
    super(msg);
    this.status = status;
    this.body = body;
  }
}

async function request<T>(
  path: string,
  init?: RequestInit & { revalidate?: number | false },
): Promise<T> {
  const { revalidate, ...rest } = init ?? {};
  const res = await fetch(`${API_URL}${path}`, {
    ...rest,
    headers: { 'Content-Type': 'application/json', ...(rest.headers ?? {}) },
    next: revalidate === false ? { revalidate: 0 } : { revalidate },
  });

  const text = await res.text();
  const body = text ? JSON.parse(text) : null;

  if (!res.ok) throw new ApiError(res.status, body);
  return body as T;
}

export async function listSolicitudes(): Promise<SolicitudResponse[]> {
  return request<SolicitudResponse[]>('/solicitudes', { revalidate: 0 });
}

export async function getSolicitud(id: string): Promise<SolicitudResponse> {
  return request<SolicitudResponse>(`/solicitudes/${id}`, { revalidate: 0 });
}

export async function createSolicitud(
  dto: CreateSolicitudDto,
): Promise<SolicitudResponse> {
  return request<SolicitudResponse>('/solicitudes', {
    method: 'POST',
    body: JSON.stringify(dto),
  });
}

export async function updateSolicitudState(
  id: string,
  estado: SolicitudState,
): Promise<SolicitudResponse> {
  return request<SolicitudResponse>(`/solicitudes/${id}/estado`, {
    method: 'PUT',
    body: JSON.stringify({ estado }),
  });
}
