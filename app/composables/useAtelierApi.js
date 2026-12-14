/**
 * Shared Atelier Estate API client.
 *
 * Set NUXT_PUBLIC_API_BASE to the backend origin plus /api, for example:
 * https://your-backend.example.com/api
 *
 * Protected requests may pass { token } and receive a JWT Bearer header.
 */
export function useAtelierApi() {
  const config = useRuntimeConfig()

  async function request(path, options = {}) {
    const normalizedPath = path.startsWith('/') ? path : `/${path}`
    const {
      headers: requestHeaders = {},
      token,
      ...requestOptions
    } = options

    return await $fetch(normalizedPath, {
      ...requestOptions,
      baseURL: config.public.apiBase,
      credentials: config.public.apiCredentials || 'same-origin',
      headers: {
        Accept: 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...requestHeaders
      }
    })
  }

  return {
    request,
    get: (path, options = {}) => request(path, { ...options, method: 'GET' }),
    post: (path, body, options = {}) => request(path, { ...options, method: 'POST', body }),
    patch: (path, body, options = {}) => request(path, { ...options, method: 'PATCH', body }),
    put: (path, body, options = {}) => request(path, { ...options, method: 'PUT', body }),
    delete: (path, options = {}) => request(path, { ...options, method: 'DELETE' })
  }
}
