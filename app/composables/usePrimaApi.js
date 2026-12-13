/**
 * Prima Estate REST API client.
 *
 * Pages should use this composable instead of calling $fetch directly.
 * Configure the API base URL with NUXT_PUBLIC_API_BASE.
 * Authentication, authorization, validation and persistence belong on the server.
 */
export function usePrimaApi() {
  const config = useRuntimeConfig()

  async function request(path, options = {}) {
    const normalizedPath = path.startsWith('/') ? path : `/${path}`

    return await $fetch(normalizedPath, {
      baseURL: config.public.apiBase,
      credentials: 'include',
      headers: {
        Accept: 'application/json',
        ...options.headers
      },
      ...options
    })
  }

  return {
    get: (path, options) => request(path, { ...options, method: 'GET' }),
    post: (path, body, options) => request(path, { ...options, method: 'POST', body }),
    patch: (path, body, options) => request(path, { ...options, method: 'PATCH', body }),
    put: (path, body, options) => request(path, { ...options, method: 'PUT', body }),
    delete: (path, options) => request(path, { ...options, method: 'DELETE' })
  }
}
