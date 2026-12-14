
<script setup>
definePageMeta({
  middleware: ['auth', 'role'],
  role: 'Customer'
})

const { user, logout, backendEnabled, accessToken } = useAuth()
const { account } = useDemoAccount()
const { ids: backendFavoriteIds, load: loadFavorites } = useFavoriteProperties()
const api = useAtelierApi()
const backendInquiries = ref([])
const activityLoading = ref(false)
const activityError = ref('')

const myInquiries = computed(() => backendEnabled.value
  ? backendInquiries.value.map(item => ({
      id: item.inq_id,
      propertyTitle: item.property?.title || ('Property #' + item.property_id),
      status: item.status?.status_name || 'Pending',
      date: item.created_at
    }))
  : account.value.inquiries.filter(inquiry => inquiry.userId === user.value?.id)
)

const favoriteCount = computed(() => backendEnabled.value
  ? backendFavoriteIds.value.length
  : account.value.favorites.length)
const inquiryCount = computed(() => myInquiries.value.length)

const recentInquiries = computed(() =>
  [...myInquiries.value]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 3)
)

async function loadCustomerActivity() {
  if (!backendEnabled.value || !accessToken.value) return
  activityLoading.value = true
  activityError.value = ''
  try {
    await loadFavorites()
    const response = await api.get('/inquiries', { token: accessToken.value })
    backendInquiries.value = Array.isArray(response) ? response : (response?.data || [])
  } catch (cause) {
    activityError.value = cause?.data?.message || cause?.message || 'Unable to load your account activity.'
  } finally {
    activityLoading.value = false
  }
}

onMounted(loadCustomerActivity)

const firstName = computed(() => user.value?.firstName || 'Customer')

const initials = computed(() => {
  const first = user.value?.firstName?.[0] || 'C'
  const last = user.value?.lastName?.[0] || ''
  return `${first}${last}`.toUpperCase()
})

function formatDate(date) {
  return new Date(date).toLocaleDateString('en-PH', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

function statusClass(status) {
  return (status || 'Pending').toLowerCase()
}
</script>

<template>
  <section class="dashboard-page">
    <div class="welcome-section">
      <div>
        <p class="eyebrow">CUSTOMER PORTAL</p>
        <h1>Welcome back, {{ firstName }}.</h1>
        <p class="welcome-description">
          Your property journey, all in one place.
        </p>
      </div>

      <NuxtLink to="/buy" class="explore-button">
        Explore Properties <span>↗</span>
      </NuxtLink>
    </div>

    <div class="account-card">
      <div class="account-avatar">{{ initials }}</div>

      <div class="account-info">
        <span class="account-label">SIGNED IN AS</span>
        <h2>{{ user?.firstName }} {{ user?.lastName }}</h2>
        <p>{{ user?.email }}</p>
      </div>

      <span class="role-label">CUSTOMER</span>
    </div>

    <div class="section-label">
      <span>YOUR ACTIVITY</span>
      <div></div>
    </div>

    <p v-if="activityLoading" role="status" class="activity-feedback">Loading your account activity...</p>
    <p v-if="activityError" role="alert" class="activity-feedback activity-error">{{ activityError }}</p>

    <div class="dashboard-stats">
      <NuxtLink to="/favorites" class="stat-card">
        <div class="stat-top">
          <span>Saved Properties</span>
          <span class="stat-icon">♡</span>
        </div>
        <strong>{{ favoriteCount }}</strong>
        <small>View your collection →</small>
      </NuxtLink>

      <NuxtLink to="/inquiries" class="stat-card">
        <div class="stat-top">
          <span>Property Inquiries</span>
          <span class="stat-icon">↗</span>
        </div>
        <strong>{{ inquiryCount }}</strong>
        <small>Track your requests →</small>
      </NuxtLink>
    </div>

    <div class="dashboard-section">
      <div class="section-heading">
        <div>
          <p class="eyebrow">STAY UPDATED</p>
          <h2>Recent Inquiries</h2>
        </div>

        <NuxtLink to="/inquiries" class="view-all">
          View all inquiries →
        </NuxtLink>
      </div>

      <div v-if="recentInquiries.length" class="inquiry-list">
        <article
          v-for="inquiry in recentInquiries"
          :key="inquiry.id"
          class="inquiry-row"
        >
          <div class="inquiry-info">
            <h3>{{ inquiry.propertyTitle }}</h3>
            <p>Submitted {{ formatDate(inquiry.date) }}</p>
          </div>

          <span
            class="status"
            :class="statusClass(inquiry.status)"
          >
            {{ inquiry.status || 'Pending' }}
          </span>
        </article>
      </div>

      <div v-else class="empty-state">
        <span class="empty-icon">⌂</span>
        <h3>Your property journey starts here.</h3>
        <p>You haven't submitted any property inquiries yet.</p>
        <NuxtLink to="/buy">Discover Properties →</NuxtLink>
      </div>
    </div>

    <div class="quick-links">
      <div>
        <p class="eyebrow">QUICK ACCESS</p>
        <h2>Manage Your Account</h2>
      </div>

      <div class="quick-link-list">
        <NuxtLink to="/favorites">
          <span>My Favorites</span>
          <span>→</span>
        </NuxtLink>

        <NuxtLink to="/inquiries">
          <span>Inquiry History</span>
          <span>→</span>
        </NuxtLink>

        <NuxtLink v-if="!backendEnabled" to="/sell">
          <span>Request a Property Valuation</span>
          <span>→</span>
        </NuxtLink>
      </div>
    </div>

    <div class="dashboard-footer">
      <p>Atelier Estate · Your trusted property partner.</p>
      <button @click="logout">Sign Out</button>
    </div>
  </section>
</template>

<style scoped>
.activity-feedback{margin:0 0 14px;padding:10px 12px;background:#F1F5F9;color:#475569;font-size:10px}.activity-error{background:#FEF2F2;color:#991B1B}
.dashboard-page{max-width:1180px;min-height:75vh;margin:auto;padding:64px 6%;color:#0F172A;background:#F8FAFC}
.welcome-section{display:flex;justify-content:space-between;align-items:end;gap:24px;margin-bottom:30px}
.eyebrow{color:#D97706;font-size:9px;font-weight:800;letter-spacing:2px}
.welcome-section h1{font:500 clamp(32px,4vw,46px)/1.15 'Playfair Display',serif;margin:12px 0}
.welcome-description{color:#64748B;font-size:13px}
.explore-button{display:inline-flex;gap:22px;align-items:center;padding:14px 18px;background:#F59E0B;color:#0F172A;font-size:11px;font-weight:800}
.explore-button span{font-size:16px}
.account-card{display:flex;align-items:center;gap:18px;padding:25px;background:#0F172A;color:white}
.account-avatar{width:56px;height:56px;display:grid;place-items:center;border-radius:50%;background:#F59E0B;color:#0F172A;font:600 19px 'Playfair Display',serif}
.account-info{flex:1}.account-label{color:#F59E0B;font-size:8px;font-weight:800;letter-spacing:1.7px}
.account-info h2{font:500 20px 'Playfair Display',serif;margin-top:5px}.account-info p{font-size:11px;color:#CBD5E1;margin-top:4px}
.role-label{border:1px solid #64748B;padding:7px 11px;color:#F59E0B;font-size:8px;font-weight:800;letter-spacing:1px}
.section-label{display:flex;align-items:center;gap:15px;margin:40px 0 17px;color:#D97706;font-size:9px;font-weight:800;letter-spacing:1.8px}
.section-label div{height:1px;flex:1;background:#E2E8F0}
.dashboard-stats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
.stat-card{padding:23px;background:white;border:1px solid #E2E8F0;transition:.2s}.stat-card:hover{border-color:#F59E0B;transform:translateY(-3px)}
.stat-top{display:flex;justify-content:space-between;color:#64748B;font-size:11px}.stat-icon{color:#D97706;font-size:21px}
.stat-card strong{display:block;margin:14px 0 8px;font:500 36px 'Playfair Display',serif}.stat-card small{color:#D97706;font-size:10px}
.dashboard-section{margin-top:48px}.section-heading{display:flex;justify-content:space-between;align-items:end;gap:15px;margin-bottom:17px}
.section-heading h2,.quick-links h2{font:500 26px 'Playfair Display',serif;margin-top:7px}.view-all{font-size:10px;font-weight:800;color:#B45309}
.inquiry-list{padding:5px 22px;background:white;border:1px solid #E2E8F0}.inquiry-row{display:flex;justify-content:space-between;align-items:center;gap:15px;padding:17px 0;border-bottom:1px solid #E2E8F0}.inquiry-row:last-child{border:0}
.inquiry-info h3{font-size:12px;font-weight:700}.inquiry-info p{margin-top:6px;color:#64748B;font-size:10px}
.status{padding:6px 10px;background:#FEF3C7;color:#92400E;font-size:9px;font-weight:800;white-space:nowrap}.status.reviewed{background:#DBEAFE;color:#1D4ED8}.status.contacted{background:#F3E8FF;color:#7E22CE}.status.resolved{background:#DCFCE7;color:#166534}
.empty-state{padding:40px 20px;text-align:center;background:white;border:1px solid #E2E8F0}.empty-icon{font-size:28px;color:#D97706}.empty-state h3{font:500 20px 'Playfair Display',serif;margin:10px 0}.empty-state p{font-size:11px;color:#64748B}.empty-state a{display:inline-block;margin-top:16px;color:#B45309;font-size:11px;font-weight:800}
.quick-links{display:grid;grid-template-columns:.8fr 1.2fr;gap:25px;margin-top:40px;padding:25px;background:white;border:1px solid #E2E8F0}.quick-link-list{display:grid;grid-template-columns:1fr 1fr;gap:0 20px}.quick-link-list a{display:flex;justify-content:space-between;padding:12px 0;border-bottom:1px solid #E2E8F0;color:#334155;font-size:10px}.quick-link-list a span:last-child{color:#D97706}
.dashboard-footer{display:flex;justify-content:space-between;align-items:center;margin-top:30px;color:#64748B;font-size:10px}.dashboard-footer button{background:transparent;border:1px solid #CBD5E1;padding:9px 13px;color:#334155;font-size:10px}
@media(max-width:650px){.dashboard-page{padding:42px 5%}.welcome-section{align-items:flex-start;flex-direction:column}.dashboard-stats,.quick-links{grid-template-columns:1fr}.quick-link-list{grid-template-columns:1fr}.account-card{flex-wrap:wrap}.role-label{margin-left:auto}.section-heading{align-items:flex-start;flex-direction:column}.inquiry-row{align-items:flex-start;flex-direction:column}.dashboard-footer{gap:15px;flex-wrap:wrap}}
</style>
