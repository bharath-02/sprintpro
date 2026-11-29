declare module "pg" {
  export class Client {
    constructor(config: { connectionString?: string });
    connect(): Promise<void>;
    end(): Promise<void>;
    query<Row extends Record<string, unknown> = Record<string, unknown>>(
      queryText: string,
    ): Promise<{ rows: Row[] }>;
  }
}
