function createStableUserId(email) {
  let hash = 0
  for (let i = 0; i < email.length; i++) hash = (hash * 31 + email.charCodeAt(i)) | 0
  return Math.abs(hash) + 1
}

function readAccounts() {
  try {
    return JSON.parse(localStorage.getItem('prima-accounts')) || {}
  } catch {
    return {}
  }
}

function decodeJwtPayload(token) {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const decoded = atob(payload)
    const bytes = Uint8Array.from(decoded, char => char.charCodeAt(0))
    return JSON.parse(new TextDecoder().decode(bytes))
  } catch {
    throw new Error('The server returned an unreadable sign-in token.')
  }
}

function normalizeBackendUser(profile, claims) {
  const role = String(profile?.role?.role_name || claims.role || '').toLowerCase()
  const roleNames = { customer: 'Customer', agent: 'Agent', admin: 'Admin', seller: 'Seller' }
  const roleName = roleNames[role]
  if (!roleName) throw new Error('Your account has a role this frontend does not support.')

  return {
    id: Number(profile?.user_id ?? claims.sub),
    firstName: profile?.first_name || '',
    lastName: profile?.last_name || '',
    email: profile?.email || claims.email || '',
    phone: profile?.phone || '',
    roleId: role === 'admin' ? 3 : role === 'agent' ? 4 : role === 'seller' ? 2 : 1,
    roleName,
    ...(profile?.profile || {})
  }
}

export function useAuth() {
  const config = useRuntimeConfig()
  const api = useAtelierApi()
  const backendEnabled = computed(() => config.public.authMode === 'backend')

  const demoEmailAliases = {
    'customer@atelier.test': 'customer@prima.test',
    'seller@atelier.test': 'seller@prima.test',
    'agent@atelier.test': 'agent@prima.test',
    'admin@atelier.test': 'admin@prima.test'
  }

  const user = useState('prima-auth-user', () => null)
  const ready = useState('prima-auth-ready', () => false)
  const accessToken = useState('atelier-access-token', () => null)

  if (import.meta.client && !ready.value) {
    if (backendEnabled.value) {
      const token = sessionStorage.getItem('atelier-access-token')
      if (token) {
        try {
          const claims = decodeJwtPayload(token)
          if (!claims.exp || claims.exp * 1000 > Date.now()) {
            accessToken.value = token
            user.value = normalizeBackendUser(null, claims)
            // Restore the full backend profile after a browser refresh.
            loadBackendProfile(token, claims).then(profile => {
              if (accessToken.value === token) user.value = profile
            })
          } else {
            sessionStorage.removeItem('atelier-access-token')
          }
        } catch {
          sessionStorage.removeItem('atelier-access-token')
        }
      }
    } else {
      try {
        const savedUser = localStorage.getItem('prima-auth-user')
        user.value = savedUser ? JSON.parse(savedUser) : null
      } catch {
        user.value = null
      }
    }
    ready.value = true
  }

  function saveUser(userData) {
    user.value = userData
    if (import.meta.client && !backendEnabled.value) {
      localStorage.setItem('prima-auth-user', JSON.stringify(userData))
    }
  }

  async function loadBackendProfile(token, claims) {
    try {
      const response = await api.get(`/users/${claims.sub}`, { token })
      const profile = response?.data ?? response
      return normalizeBackendUser(profile, claims)
    } catch {
      return normalizeBackendUser(null, claims)
    }
  }

  async function login(emailOrData, password) {
    if (backendEnabled.value) {
      const email = typeof emailOrData === 'object' ? emailOrData.email : emailOrData
      const secret = typeof emailOrData === 'object' ? emailOrData.password : password
      const response = await api.post('/auth/login', {
        email: String(email || '').trim().toLowerCase(),
        password: secret
      })
      const token = response?.data?.access_token
      if (!token) throw new Error('The server did not return an access token.')

      const claims = decodeJwtPayload(token)
      if (claims.exp && claims.exp * 1000 <= Date.now()) {
        throw new Error('The server returned an expired sign-in token.')
      }

      const backendUser = await loadBackendProfile(token, claims)
      accessToken.value = token
      user.value = backendUser
      if (import.meta.client) sessionStorage.setItem('atelier-access-token', token)
      ready.value = true
      return backendUser
    }

    const normalizedEmail = String(emailOrData || '').trim().toLowerCase()
    const demoEmail = demoEmailAliases[normalizedEmail] || normalizedEmail
    const accounts = readAccounts()
    const saved = accounts[normalizedEmail] || accounts[demoEmail]
    const reserved = ['admin@prima.test', 'seller@prima.test', 'agent@prima.test']

    if (saved && !reserved.includes(normalizedEmail) && !reserved.includes(demoEmail)) {
      saveUser(saved)
      return saved
    }

    let roleId = 1
    let roleName = 'Customer'
    let userId = createStableUserId(normalizedEmail)
    if (demoEmail === 'admin@prima.test') { roleId = 3; roleName = 'Admin'; userId = 3 }
    else if (demoEmail === 'seller@prima.test') { roleId = 2; roleName = 'Seller'; userId = 1797097242512 }
    else if (demoEmail === 'agent@prima.test') { roleId = 4; roleName = 'Agent'; userId = 4 }

    const demoProfiles = {
      'customer@prima.test': { firstName: 'Jordan', lastName: 'Reyes', bio: '' },
      'seller@prima.test': { firstName: 'Alex', lastName: 'Morgan', businessName: 'Alex Morgan Properties', businessDescription: 'Sample seller business profile for the Atelier Estate demonstration.' },
      'agent@prima.test': { firstName: 'Maria', lastName: 'Santos', bio: 'Sample property professional profile for the Atelier Estate demonstration.', specializations: 'Residential property sales and leasing', experience: 'Sample profile — experience not verified', credentials: 'Not provided', serviceAreas: 'Butuan City, Agusan del Norte' },
      'admin@prima.test': { firstName: 'Avery', lastName: 'Administrator', bio: '' }
    }
    const newUser = {
      id: userId,
      firstName: normalizedEmail.split('@')[0],
      lastName: '',
      email: normalizedEmail,
      phone: '',
      roleId,
      roleName,
      ...(demoProfiles[demoEmail] || {})
    }
    if (saved) Object.assign(newUser, saved, { id: userId, roleId, roleName })
    saveUser(newUser)
    return newUser
  }

  async function register(userData) {
    if (backendEnabled.value) {
      const role = userData.roleName === 'Agent' ? 'agent' : 'customer'
      if (userData.roleName === 'Seller') {
        throw new Error('Seller registration is not supported by the connected backend yet.')
      }
      await api.post('/auth/register', {
        first_name: userData.firstName,
        last_name: userData.lastName,
        email: userData.email.trim().toLowerCase(),
        password: userData.password,
        role
      })
      const registeredUser = await login(userData.email, userData.password)
      if (userData.phone?.trim()) {
        const response = await api.put('/users/' + registeredUser.id, {
          phone: userData.phone.trim()
        }, { token: accessToken.value })
        const profile = response?.data ?? response
        const claims = decodeJwtPayload(accessToken.value)
        user.value = normalizeBackendUser(profile, claims)
      }
      return user.value
    }

    const email = userData.email.trim().toLowerCase()
    const roleName = userData.roleName === 'Seller' ? 'Seller' : 'Customer'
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
    localStorage.setItem('prima-accounts', JSON.stringify({ ...readAccounts(), [email]: newUser }))
    return newUser
  }

  async function updateProfile(changes) {
    if (backendEnabled.value) {
      const token = accessToken.value
      if (!token || !user.value?.id) throw new Error('Please sign in again.')
      const body = {
        ...(changes.firstName ? { first_name: changes.firstName } : {}),
        ...(changes.lastName ? { last_name: changes.lastName } : {}),
        ...(changes.phone !== undefined ? { phone: changes.phone } : {})
      }
      const response = await api.put(`/users/${user.value.id}`, body, { token })
      const profile = response?.data ?? response
      const claims = decodeJwtPayload(token)
      user.value = normalizeBackendUser(profile, claims)
      return user.value
    }

    const { id, email, roleId, roleName } = user.value
    const updated = { ...user.value, ...changes, id, email, roleId, roleName }
    localStorage.setItem('prima-accounts', JSON.stringify({ ...readAccounts(), [email]: updated }))
    saveUser(updated)
    return updated
  }

  function logout() {
    user.value = null
    accessToken.value = null
    if (import.meta.client) {
      if (backendEnabled.value) sessionStorage.removeItem('atelier-access-token')
      else localStorage.removeItem('prima-auth-user')
    }
    return navigateTo('/login')
  }

  const isLoggedIn = computed(() => !!user.value)
  const isCustomer = computed(() => user.value?.roleName === 'Customer')
  const isSeller = computed(() => user.value?.roleName === 'Seller')
  const isAdmin = computed(() => user.value?.roleName === 'Admin')
  const isAgent = computed(() => user.value?.roleName === 'Agent')
  const homeRoute = computed(() => {
    if (isAdmin.value) return '/admin'
    if (isSeller.value) return '/seller/dashboard'
    if (isAgent.value) return '/agent'
    return '/dashboard'
  })

  return {
    user, ready, accessToken, backendEnabled,
    isLoggedIn, isCustomer, isSeller, isAdmin, isAgent, homeRoute,
    register, updateProfile, login, logout
  }
}
