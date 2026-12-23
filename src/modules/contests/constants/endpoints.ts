export const CONTEST_ENDPOINTS = {
    CREATE: '/contests',
    UPDATE: (contestId: string) => `/contests/${contestId}`,
    GET_LIST: '/contests/list',
    GET_DETAIL: (contestId: string) => `/contests/${contestId}`,
    DELETE: (contestId: string) => `/contests/${contestId}`,
  } as const