type QueryParamValue = string | number | boolean | null | undefined;
type HttpMethod = (
  'GET'     |
  'HEAD'    |
  'POST'    |
  'PUT'     |
  'DELETE'  |
  'CONNECT' |
  'OPTIONS' |
  'TRACE'   |
  'PATCH'
);
type HttpQueryParams = Record<string, QueryParamValue>;

const buildUrl = (baseUrl: string, path: string, params?: HttpQueryParams): string => {
  const url = new URL(path.replace(/^\/+/, ''), baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`);

  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null) {
        url.searchParams.set(key, String(value));
      }
    }
  }

  return url.toString();
};

const requestBase = (baseUrl: string, method: HttpMethod) => (
  (path: string, params?: HttpQueryParams) => (init?: Omit<RequestInit, 'method'>) => (
    fetch(
      buildUrl(baseUrl, path, params),
      { method, ...init },
    )
  )
);

export const createRequestor = (baseUrl: string) => ({
  get     : requestBase(baseUrl, 'GET'),
  head    : requestBase(baseUrl, 'HEAD'),
  post    : requestBase(baseUrl, 'POST'),
  put     : requestBase(baseUrl, 'PUT'),
  delete  : requestBase(baseUrl, 'DELETE'),
  connect : requestBase(baseUrl, 'CONNECT'),
  options : requestBase(baseUrl, 'OPTIONS'),
  trace   : requestBase(baseUrl, 'TRACE'),
  patch   : requestBase(baseUrl, 'PATCH'),
});

export type HttpRequestor = ReturnType<typeof createRequestor>;

export const withJson = <T>(json: T) => ({
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(json),
});
