type HttpQueryParamValue = string | number | boolean | null | undefined;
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
type HttpQueryParams = Record<string, HttpQueryParamValue>;

const buildUrl = (baseUrl: string, path: string, params?: HttpQueryParams) => {
  const url = new URL(path.replace(/^\/+/, ''), baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`);

  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null) {
        url.searchParams.set(key, String(value));
      }
    }
  }

  return url;
};

type Fetcher = typeof fetch;

export const httpRequestor =
  (fetcher: Fetcher) =>
  (baseUrl: string) =>
  (path: string) =>
  (method: HttpMethod) =>
  (params?: HttpQueryParams) =>
  (init?: Omit<RequestInit, 'method'>) =>
    fetcher(buildUrl(baseUrl, path, params), { method, ...init });
