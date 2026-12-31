import type { StatusNumber } from './define.js';

// ConfigurationException
export declare class ConfigurationException extends Error {
  constructor(message?: string, options?: ErrorOptions);
}

// ConnectionException
export declare class ConnectionException extends Error {
  constructor(message?: string, options?: ErrorOptions);
}

// UrlException
export declare class UrlException extends Error {
  constructor(message?: string, options?: ErrorOptions);
}

// ClientException
export declare class ClientException extends Error {
  constructor(message?: string, options?: ErrorOptions);
}

// ServerException
export declare class ServerException extends Error {
  static header: string;
  status: { code: { number: number, message: string } };
  debug: string | null;
  constructor(number: StatusNumber, debug?: string | null, options?: ErrorOptions & { [key: string]: any });
}

// ServerError
export declare class ServerError extends Error {
  static header: string;
  status: { code: { number: number, message: string } };
  debug: string | null;
  constructor(number: StatusNumber, debug?: string | null, options?: ErrorOptions & { [key: string]: any });
}
