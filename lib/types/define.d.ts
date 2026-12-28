// Define
export type MultipartFormDataKey = string;
export type FilesKey = string;

export type StatusNumber = 400 | 401 | 403 | 404 | 405 | 413 | 418 | 451 | 500 | 501 | 502 | 503 | 504;

export type StatusCode<N extends StatusNumber = StatusNumber> = {
  number: N, message: string,
};

export type Status = {
  // 400
  code400: StatusCode<400>,
  code401: StatusCode<401>,
  code403: StatusCode<403>,
  code404: StatusCode<404>,
  code405: StatusCode<405>,
  code413: StatusCode<413>,
  code418: StatusCode<418>,
  code451: StatusCode<451>,
  // 500
  code500: StatusCode<500>,
  code501: StatusCode<501>,
  code502: StatusCode<502>,
  code503: StatusCode<503>,
  code504: StatusCode<504>,
};

export type Define = {
  multipartFormDataKey: MultipartFormDataKey, filesKey: FilesKey, status: Status,
};

// const
export declare const define: Define;

