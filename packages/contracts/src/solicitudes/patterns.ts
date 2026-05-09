export const SOLICITUD_PATTERNS = {
  CREATE: { cmd: 'solicitud.create' },
  FIND_ALL: { cmd: 'solicitud.find-all' },
  FIND_BY_ID: { cmd: 'solicitud.find-by-id' },
  UPDATE_STATE: { cmd: 'solicitud.update-state' },
} as const;
