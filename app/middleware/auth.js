
export default defineNuxtRouteMiddleware(() => {
  const { user, ready } = useAuth()

  if (import.meta.server) {
    return
  }

  if (!ready.value || !user.value) {
    return navigateTo('/login')
  }
})
