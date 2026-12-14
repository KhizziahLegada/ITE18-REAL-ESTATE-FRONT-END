export function useFavoriteProperties() {
  const { user, accessToken, backendEnabled, isCustomer } = useAuth()
  const { isFavorite: isDemoFavorite, toggleFavorite: toggleDemoFavorite } = useDemoAccount()
  const api = useAtelierApi()
  const ids = useState('atelier-backend-favorite-ids', () => [])
  const loading = useState('atelier-favorites-loading', () => false)
  const error = useState('atelier-favorites-error', () => '')
  const loadedForUser = useState('atelier-favorites-user', () => null)

  function isFavorite(propertyId) {
    if (backendEnabled.value) return ids.value.includes(Number(propertyId))
    return isDemoFavorite(propertyId)
  }

  async function load() {
    if (!backendEnabled.value || !accessToken.value || !isCustomer.value) return
    const userId = user.value?.id
    if (loading.value || loadedForUser.value === userId) return
    if (loadedForUser.value !== userId) ids.value = []
    loading.value = true
    error.value = ''
    try {
      const response = await api.get('/favorites/me', { token: accessToken.value })
      const rows = Array.isArray(response) ? response : (response?.data || [])
      ids.value = rows.map(row => Number(row.property_id)).filter(Number.isFinite)
      loadedForUser.value = userId
    } catch (cause) {
      error.value = cause?.data?.message || cause?.message || 'Unable to load saved properties.'
    } finally {
      loading.value = false
    }
  }

  async function toggleFavorite(propertyId) {
    if (!backendEnabled.value) return toggleDemoFavorite(propertyId)
    if (!isCustomer.value || !accessToken.value) {
      error.value = 'Sign in with a Customer account to save properties.'
      return
    }
    const id = Number(propertyId)
    error.value = ''
    try {
      if (ids.value.includes(id)) {
        await api.delete('/favorites/' + id, { token: accessToken.value })
        ids.value = ids.value.filter(value => value !== id)
      } else {
        await api.post('/favorites', { property_id: id }, { token: accessToken.value })
        ids.value = [...ids.value, id]
      }
    } catch (cause) {
      error.value = cause?.data?.message || cause?.message || 'Unable to update saved properties.'
    }
  }

  if (import.meta.client && backendEnabled.value) onMounted(load)

  return { ids, loading, error, isFavorite, toggleFavorite, load }
}
