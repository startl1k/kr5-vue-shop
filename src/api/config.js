// По умолчанию сайт работает автономно; режим go использует локальный сервер.
export const apiBase = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
export const usesServer = Boolean(apiBase);
