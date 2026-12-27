export const APP_CONFIG = {
  brandName: "Bếp Ngon",
  apiBaseUrl:
    import.meta.env.VITE_API_BASE_URL || "http://localhost:8090/api",
  requestTimeoutMs: 15000,
  searchDebounceMs: 300,
  maxImageSizeBytes: 5 * 1024 * 1024,
  defaultPageSize: 10,
} as const;
