
function createStableUserId(email) {
  let hash = 0

  for (let i = 0; i < email.length; i++) {
    hash = (hash * 31 + email.charCodeAt(i)) | 0
  }

  return Math.abs(hash) + 1
}

// Demo account registry (no passwords are stored)
function readAccounts() {
  try {
    return JSON.parse(localStorage.getItem('prima-accounts')) || {}
  } catch {
    return {}
  }
}

export function useAuth() {
  const user = useState('prima-auth-user', () => null)
  const ready = useState('prima-auth-ready', () => false)

  // Load the currently signed-in demo account
  if (import.meta.client && !ready.value) {
    try {
      const savedUser = localStorage.getItem('prima-auth-user')
      user.value = savedUser ? JSON.parse(savedUser) : null

      // Convert old Agent demo accounts to Seller
      if (user.value?.roleName === 'Agent' && user.value.email !== 'agent@prima.test') {
        user.value.roleId = 2
        user.value.roleName = 'Seller'
        localStorage.setItem(
          'prima-auth-user',
          JSON.stringify(user.value)
        )
      }
    } catch {
      user.value = null
    }

    ready.value = true
  }

  function saveUser(userData) {
    user.value = userData

    if (import.meta.client) {
      localStorage.setItem(
        'prima-auth-user',
        JSON.stringify(userData)
      )
    }
  }

  // Public registration: Customer or Seller only
  function register(userData) {
    const email = userData.email.trim().toLowerCase()

    const roleName = userData.roleName === 'Seller'
      ? 'Seller'
      : 'Customer'

    const newUser = {
      id: createStableUserId(email),
      firstName: userData.firstName,
      lastName: userData.lastName,
      email,
      phone: userData.phone,
      roleId: roleName === 'Seller' ? 2 : 1,
      roleName
    }

    saveUser(newUser)
    localStorage.setItem('prima-accounts',
      JSON.stringify({ ...readAccounts(), [email]: newUser }))
    return newUser
  }

  // Temporary frontend demo login
  function login(email) {
    const normalizedEmail = email.trim().toLowerCase()

    const saved = readAccounts()[normalizedEmail]
    const reserved = ['admin@prima.test', 'seller@prima.test', 'agent@prima.test']

    if (saved && !reserved.includes(normalizedEmail)) {
      saveUser(saved)
      return saved
    }

    let roleId = 1
    let roleName = 'Customer'
    let userId = createStableUserId(normalizedEmail)

    if (normalizedEmail === 'admin@prima.test') {
      roleId = 3
      roleName = 'Admin'
      userId = 3
    } else if (normalizedEmail === 'seller@prima.test') {
      roleId = 2
      roleName = 'Seller'

      // Preserve the ID used by existing Seller submissions
      userId = 1797097242512
    } else if (normalizedEmail === 'agent@prima.test') {
      roleId = 4
      roleName = 'Agent'
      userId = 4
    }

    const demoProfiles = {
      'customer@prima.test': {
        firstName: 'Jordan',
        lastName: 'Reyes',
        bio: ''
      },
      'seller@prima.test': {
        firstName: 'Alex',
        lastName: 'Morgan',
        businessName: 'Alex Morgan Properties',
        businessDescription: 'Sample seller business profile for the Atelier Estate demonstration.'
      },
      'agent@prima.test': {
        firstName: 'Maria',
        lastName: 'Santos',
        bio: 'Sample property professional profile for the Atelier Estate demonstration.',
        specializations: 'Residential property sales and leasing',
        experience: 'Sample profile — experience not verified',
        credentials: 'Not provided',
        serviceAreas: 'Butuan City, Agusan del Norte'
      },
      'admin@prima.test': {
        firstName: 'Prima',
        lastName: 'Administrator',
        bio: ''
      }
    }

    const newUser = {
      id: userId,
      firstName: normalizedEmail.split('@')[0],
      lastName: '',
      email: normalizedEmail,
      phone: '',
      roleId,
      roleName,
      ...(demoProfiles[normalizedEmail] || {})
    }

    // Demo accounts keep their edited profile, never a stored role.
    // The role and ID are always restored from the selected demo account.
    if (saved) Object.assign(newUser, saved, { id: userId, roleId, roleName })

    saveUser(newUser)
    return newUser
  }

  function updateProfile(changes) {
    const { id, email, roleId, roleName } = user.value
    const updated = { ...user.value, ...changes, id, email, roleId, roleName }
    localStorage.setItem('prima-accounts',
      JSON.stringify({ ...readAccounts(), [email]: updated }))
    saveUser(updated)
  }

  function logout() {
    user.value = null

    if (import.meta.client) {
      localStorage.removeItem('prima-auth-user')
    }

    return navigateTo('/login')
  }

  const isLoggedIn = computed(() => !!user.value)

  const isCustomer = computed(() =>
    user.value?.roleName === 'Customer'
  )

  const isSeller = computed(() =>
    user.value?.roleName === 'Seller'
  )

  const isAdmin = computed(() =>
    user.value?.roleName === 'Admin'
  )

  const homeRoute = computed(() => {
    if (isAdmin.value) return '/admin'
    if (isSeller.value) return '/seller/dashboard'
    if (user.value?.roleName === 'Agent') return '/agent'
    return '/dashboard'
  })

  return {
    user,
    ready,
    isLoggedIn,
    isCustomer,
    isSeller,
    isAdmin,
    homeRoute,
    register,
    updateProfile,
    login,
    logout
  }
}
