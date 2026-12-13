export function useDemoAccount() {
  const { user } = useAuth()

  const account = useState('prima-demo-account', () => ({
    favorites: [],
    inquiries: [],
    valuationRequests: []
  }))

  const ready = useState('prima-demo-account-ready', () => false)

  function favoritesKey() {
    return user.value?.id
      ? `prima-favorites-${user.value.id}`
      : 'prima-favorites-guest'
  }

  function loadAccount() {
    try {
      const saved = localStorage.getItem('prima-demo-account')
      const parsed = saved ? JSON.parse(saved) : {}
      const savedFavorites = localStorage.getItem(favoritesKey())

      account.value = {
        favorites: savedFavorites ? JSON.parse(savedFavorites) : [],
        inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : [],
        valuationRequests: Array.isArray(parsed.valuationRequests)
          ? parsed.valuationRequests
          : []
      }
    } catch (error) {
      console.error('Could not load demo account:', error)
      account.value = { favorites: [], inquiries: [], valuationRequests: [] }
    }
  }

  onMounted(() => {
    if (!ready.value) {
      loadAccount()
      ready.value = true
    }
  })

  watch(
    () => user.value?.id,
    () => {
      if (import.meta.client && ready.value) loadAccount()
    }
  )

  watch(
    account,
    newValue => {
      if (!import.meta.client || !ready.value) return

      // Favorites belong to the active account; inquiries remain available
      // to the demo admin's shared inquiry-management screen.
      localStorage.setItem(favoritesKey(), JSON.stringify(newValue.favorites))
      localStorage.setItem('prima-demo-account', JSON.stringify({
        inquiries: newValue.inquiries,
        valuationRequests: newValue.valuationRequests
      }))
    },
    { deep: true }
  )

  function isFavorite(propertyId) {
    return account.value.favorites.some(item => String(item) === String(propertyId))
  }

  function toggleFavorite(propertyId) {
    const id = String(propertyId)
    account.value.favorites = isFavorite(id)
      ? account.value.favorites.filter(item => String(item) !== id)
      : [...account.value.favorites, id]
  }

  function addInquiry(inquiry) {
    if (!user.value) return null

    const newInquiry = {
      id: Date.now(),
      userId: user.value.id,
      customerName: inquiry.customerName ||
        `${user.value.firstName || ''} ${user.value.lastName || ''}`.trim(),
      customerEmail: inquiry.customerEmail || user.value.email || '',
      customerPhone: inquiry.customerPhone || '',
      propertyId: inquiry.propertyId,
      propertyTitle: inquiry.propertyTitle,
      message: inquiry.message,
      date: new Date().toISOString(),
      status: 'Pending'
    }

    account.value.inquiries.unshift(newInquiry)
    return newInquiry
  }

  function addValuationRequest(request) {
    account.value.valuationRequests.unshift({
      id: Date.now(),
      userId: user.value?.id ?? null,
      propertyAddress: request.propertyAddress,
      propertyType: request.propertyType,
      bedrooms: request.bedrooms,
      email: request.email,
      date: new Date().toISOString(),
      status: 'Pending'
    })
  }

  function updateInquiryStatus(inquiryId, status) {
    const inquiry = account.value.inquiries.find(item => item.id === inquiryId)
    if (!inquiry) return
    inquiry.status = status
    inquiry.updatedAt = new Date().toISOString()
  }

  return {
    account,
    isFavorite,
    toggleFavorite,
    addInquiry,
    addValuationRequest,
    updateInquiryStatus
  }
}
