
export default defineNuxtRouteMiddleware(async (to) => {
  if (import.meta.server) return

  const { user, ready, homeRoute } = useAuth()

  // Wait until the saved account has finished loading
  while (!ready.value) {
    await new Promise(resolve => setTimeout(resolve, 50))
  }

  const requiredRole = to.meta.role

  if (!requiredRole) return

  const allowedRoles = Array.isArray(requiredRole)
    ? requiredRole
    : [requiredRole]

  if (!user.value) {
    return navigateTo('/login')
  }

  if (!allowedRoles.includes(user.value.roleName)) {
    return navigateTo(homeRoute.value)
  }
})
