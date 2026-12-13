export default defineNuxtRouteMiddleware((to) => {
  if (import.meta.server) return

  const { user, ready } = useAuth()

  if (!ready.value || !user.value) {
    const redirect = encodeURIComponent(to.fullPath)
    return navigateTo(`/login?redirect=${redirect}`)
  }
})
