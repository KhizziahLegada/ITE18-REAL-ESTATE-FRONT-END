/**
 * Atelier Estate REST API client.
 *
 * Keep page components independent from the backend transport.
 * Configure the API origin with NUXT_PUBLIC_API_BASE.
 *
 * The current NestJS API uses JWT bearer authentication. Callers may pass
 * a short-lived access token as the request option `token`; token storage
 * and session lifecycle remain the responsibility of the auth layer.
 */
export function useAtelierApi() {
  const config = useRuntimeConfig()

  async function request(path, options = {}) {
    const normalizedPath = path.startsWith('/') ? path : `/${path}`
    const { headers: requestHeaders, token, ...requestOptions } = options

    return await $fetch(normalizedPath, {
      baseURL: config.public.apiBase,
      credentials: config.public.apiCredentials || 'same-origin',
      headers: {
        Accept: 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...requestHeaders
      },
      ...requestOptions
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
