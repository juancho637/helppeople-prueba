export interface NatsRequest<T> {
  data: T;
  requestId: string;
}
