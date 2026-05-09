export interface DatabaseConfigType {
  type?: 'postgres';
  host: string;
  port: number;
  username: string;
  password: string;
  database: string;
  synchronize?: boolean;
  logging?: boolean;
}

export const DATABASE_CONFIG_NAMESPACE = 'database';
