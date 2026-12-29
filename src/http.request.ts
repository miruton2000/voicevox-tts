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

const requestorBase =
  (fetcher: Fetcher) =>
  (baseUrl: string) =>
  (path: string) =>
  (method: HttpMethod) =>
  (params?: HttpQueryParams) =>
  (init?: Omit<RequestInit, 'method'>) =>
    fetcher(buildUrl(baseUrl, path, params), { method, ...init });

export const createRequestor =
  (fetcher: Fetcher) =>
  (baseUrl: string) =>
  (path: string) => ({
    get     : requestorBase(fetcher)(baseUrl)(path)('GET'),
    head    : requestorBase(fetcher)(baseUrl)(path)('HEAD'),
    post    : requestorBase(fetcher)(baseUrl)(path)('POST'),
    put     : requestorBase(fetcher)(baseUrl)(path)('PUT'),
    delete  : requestorBase(fetcher)(baseUrl)(path)('DELETE'),
    connect : requestorBase(fetcher)(baseUrl)(path)('CONNECT'),
    options : requestorBase(fetcher)(baseUrl)(path)('OPTIONS'),
    trace   : requestorBase(fetcher)(baseUrl)(path)('TRACE'),
    patch   : requestorBase(fetcher)(baseUrl)(path)('PATCH'),
  });

export type HttpRequestor = ReturnType<ReturnType<typeof createRequestor>>;
