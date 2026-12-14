import { properties as demoProperties } from '~/data/properties'

const SALE_STATUSES = new Set(['for sale', 'sold'])
const RENT_STATUSES = new Set(['for rent', 'rented'])

function mapBackendProperty(item) {
  const statusName = String(item.status?.name || item.status?.status_name || '').trim()
  const normalizedStatus = statusName.toLowerCase()
  const type = SALE_STATUSES.has(normalizedStatus) ? 'For Sale'
    : RENT_STATUSES.has(normalizedStatus) ? 'For Rent' : null

  if (!type) return null

  const details = item.details || {}
  const images = [...(item.images || [])]
    .sort((a, b) => Number(Boolean(b.is_primary)) - Number(Boolean(a.is_primary)))
    .map(image => image.url)
    .filter(Boolean)

  return {
    id: Number(item.property_id),
    title: item.title || 'Untitled property',
    type,
    propertyCategory: item.property_type?.name || '',
    status: statusName,
    price: Number(item.price) || 0,
    location: item.address || '',
    bedrooms: details.bedrooms ?? 0,
    bathrooms: details.bathrooms ?? 0,
    area: Number(details.floor_area_sqm || details.lot_area_sqm) || 0,
    description: item.description || '',
    images,
    agentId: Number(item.agent?.user_id ?? item.agent_id) || null,
    agent: item.agent
      ? {
          id: item.agent.user_id,
          name: [item.agent.first_name, item.agent.last_name].filter(Boolean).join(' '),
          role: 'Property Agent',
          email: item.agent.email || '',
          phone: item.agent.phone || ''
        }
      : { name: 'Atelier Estate Team', role: 'Property Representative', email: '', phone: '' }
  }
}

export function usePropertyCatalog() {
  const config = useRuntimeConfig()
  const api = useAtelierApi()
  const isBackendMode = computed(() => config.public.authMode === 'backend')
  const properties = useState('atelier-property-catalog', () =>
    config.public.authMode === 'backend' ? [] : demoProperties
  )
  const loading = useState('atelier-property-catalog-loading', () => false)
  const error = useState('atelier-property-catalog-error', () => '')
  const loaded = useState('atelier-property-catalog-loaded', () => false)

  async function refresh() {
    if (!isBackendMode.value) return
    if (loading.value) {
      await new Promise(resolve => {
        const stop = watch(loading, isLoading => {
          if (!isLoading) {
            stop()
            resolve()
          }
        })
        if (!loading.value) {
          stop()
          resolve()
        }
      })
      return
    }
    loading.value = true
    error.value = ''

    try {
      const allItems = []
      let page = 1
      let total = Infinity

      while (allItems.length < total) {
        const response = await api.get('/properties', { query: { page, limit: 100 } })
        const batch = Array.isArray(response?.data) ? response.data : []
        allItems.push(...batch)
        total = Number(response?.total ?? batch.length)
        if (!batch.length || batch.length < 100) break
        page += 1
      }

      properties.value = allItems.map(mapBackendProperty).filter(Boolean)
      loaded.value = true
    } catch (cause) {
      error.value = cause?.data?.message || cause?.message || 'Unable to load properties from the server.'
      properties.value = []
    } finally {
      loading.value = false
    }
  }

  if (import.meta.client && isBackendMode.value && !loaded.value && !loading.value) {
    onMounted(refresh)
  }

  return { properties, loading, error, refresh, isBackendMode }
}
