/**
 * Atelier Estate REST API client.
 *
 * Keep page components independent from the backend transport.
 * Configure the API origin with NUXT_PUBLIC_API_BASE.
 *
 * Authentication is intentionally transport-neutral until the NestJS team
 * confirms whether it uses bearer tokens, cookies, or another strategy.
 */
export function useAtelierApi() {
  const config = useRuntimeConfig()

  async function request(path, options = {}) {
    const normalizedPath = path.startsWith('/') ? path : `/${path}`
    const { headers: requestHeaders, ...requestOptions } = options

    return await $fetch(normalizedPath, {
      baseURL: config.public.apiBase,
      credentials: config.public.apiCredentials || 'same-origin',
      headers: {
        Accept: 'application/json',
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
