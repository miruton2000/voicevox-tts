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

const buildParameters = (params?: HttpQueryParams): string => {
  if (!params) return "";

  const validEntries = Object.entries(params)
    .filter(([_, value]) => value !== undefined && value !== null)
    .map(([key, value]) => [key, String(value)]);

  if (validEntries.length === 0) {
    return "";
  }

  return '?' + new URLSearchParams(validEntries);
};

const requestBase = (baseUrl: string) => (method: HttpMethod) => (
  (path: string, params?: HttpQueryParams) => (init?: Omit<RequestInit, 'method'>) => (
    fetch(
      [baseUrl, path, buildParameters(params)].join(''),
      { method, ...init },
    )
    .then((response) => {
      if (!response.ok) {
        throw response;
      }

      return response;
    })
  )
);

export const createRequestor = (baseUrl: string) => {
  const requestorBase = requestBase(baseUrl);

  return {
    get     : requestorBase('GET'),
    head    : requestorBase('HEAD'),
    post    : requestorBase('POST'),
    put     : requestorBase('PUT'),
    delete  : requestorBase('DELETE'),
    connect : requestorBase('CONNECT'),
    options : requestorBase('OPTIONS'),
    trace   : requestorBase('TRACE'),
    patch   : requestorBase('PATCH'),
  };
};

export type HttpRequestor = ReturnType<typeof createRequestor>;

export const withJson = <T>(json: T) => ({
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(json),
});
