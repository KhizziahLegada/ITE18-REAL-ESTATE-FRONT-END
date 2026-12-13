
export function useDemoAccount() {
  const { user } = useAuth()

  const account = useState('prima-demo-account', () => ({
    favorites: [],
    inquiries: [],
    valuationRequests: []
  }))

  const ready = useState('prima-demo-account-ready', () => false)

  onMounted(() => {
    if (!ready.value) {
      try {
        const saved = localStorage.getItem('prima-demo-account')

        if (saved) {
          const parsed = JSON.parse(saved)

          account.value = {
            favorites: Array.isArray(parsed.favorites)
              ? parsed.favorites
              : [],
            inquiries: Array.isArray(parsed.inquiries)
              ? parsed.inquiries
              : [],
            valuationRequests: Array.isArray(parsed.valuationRequests)
              ? parsed.valuationRequests
              : []
          }
        }
      } catch (error) {
        console.error('Could not load demo account:', error)

        account.value = {
          favorites: [],
          inquiries: [],
          valuationRequests: []
        }
      }

      if (user.value?.roleName === 'Customer') {
        account.value.inquiries.forEach(inquiry => {
          if (!inquiry.userId) {
            inquiry.userId = user.value.id
            inquiry.customerName =
              `${user.value.firstName || ''} ${user.value.lastName || ''}`.trim()
            inquiry.customerEmail = user.value.email || ''
          }
        })
      }

      ready.value = true
    }
  })

  watch(
    account,
    newValue => {
      if (import.meta.client && ready.value) {
        localStorage.setItem(
          'prima-demo-account',
          JSON.stringify(newValue)
        )
      }
    },
    { deep: true }
  )

  function isFavorite(propertyId) {
    return account.value.favorites.some(item => String(item) === String(propertyId))
  }

  function toggleFavorite(propertyId) {
    const id = String(propertyId)
    const alreadySaved = isFavorite(id)

    if (alreadySaved) {
      account.value.favorites = account.value.favorites.filter(
        item => String(item) !== id
      )
    } else {
      account.value.favorites.push(id)
    }
  }

  function addInquiry(inquiry) {
    const newInquiry = {
      id: Date.now(),
      userId: user.value?.id ?? null,

      customerName: inquiry.customerName ||
        `${user.value?.firstName || ''} ${user.value?.lastName || ''}`.trim(),

      customerEmail: inquiry.customerEmail ||
        user.value?.email || '',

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
    const inquiry = account.value.inquiries.find(
      item => item.id === inquiryId
    )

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
