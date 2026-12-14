<script setup>
import { properties as demoProperties } from '~/data/properties'
definePageMeta({ middleware: ['auth', 'role'], role: 'Agent' })
const { user, accessToken, backendEnabled } = useAuth()
const { account } = useDemoAccount()
const { properties: catalogProperties, refresh: refreshProperties } = usePropertyCatalog()
const api = useAtelierApi()
const backendInquiries = ref([])
const inquiryStatuses = ref([])
const loading = ref(false)
const error = ref('')

async function loadAgentData() {
  if (!backendEnabled.value || !accessToken.value) return
  loading.value = true
  error.value = ''
  try {
    const [inquiryResponse, statusResponse] = await Promise.all([
      api.get('/inquiries', { token: accessToken.value }),
      api.get('/lookups/inquiry-statuses')
    ])
    backendInquiries.value = Array.isArray(inquiryResponse) ? inquiryResponse : (inquiryResponse?.data || [])
    inquiryStatuses.value = Array.isArray(statusResponse) ? statusResponse : (statusResponse?.data || [])
  } catch (cause) {
    error.value = cause?.data?.message || cause?.message || 'Unable to load agent activity.'
  } finally {
    loading.value = false
  }
}
const listings = computed(() => backendEnabled.value
  ? catalogProperties.value.filter(property => Number(property.agent?.id ?? property.agentId) === Number(user.value?.id))
  : demoProperties.filter(property => Number(property.agent?.id) === Number(user.value?.id)))
const listingIds = computed(() => listings.value.map(property => Number(property.id)))
const inquiries = computed(() => backendEnabled.value
  ? backendInquiries.value.map(item => ({
      id: item.inq_id, propertyId: item.property_id,
      propertyTitle: item.property?.title || ('Property #' + item.property_id),
      statusId: item.status_id,
      customerName: item.user ? [item.user.first_name, item.user.last_name].filter(Boolean).join(' ') : 'Customer',
      message: item.message, status: item.status?.status_name || 'Pending'
    }))
  : account.value.inquiries.filter(item => listingIds.value.includes(Number(item.propertyId))))
async function deleteListing(property) {
  if (!backendEnabled.value || !accessToken.value) return
  if (!import.meta.client || !window.confirm('Delete "' + property.title + '"? This cannot be undone.')) return
  error.value = ''
  try {
    await api.delete('/properties/' + property.id, { token: accessToken.value })
    await refreshProperties()
  } catch (cause) {
    error.value = cause?.data?.message || cause?.message || 'Unable to delete this listing.'
  }
}
async function updateInquiryStatus(inquiry, statusId) {
  if (!backendEnabled.value || !statusId) return
  error.value = ''
  try {
    const nextStatusId = Number(statusId)
    await api.patch('/inquiries/' + inquiry.id + '/status', { status_id: nextStatusId }, { token: accessToken.value })
    const selectedStatus = inquiryStatuses.value.find(status => Number(status.istat_id) === nextStatusId)
    backendInquiries.value = backendInquiries.value.map(item =>
      Number(item.inq_id) === Number(inquiry.id)
        ? { ...item, status_id: nextStatusId, status: selectedStatus || item.status }
        : item
    )
  } catch (cause) {
    error.value = cause?.data?.message || cause?.message || 'Unable to update inquiry status.'
  }
}
const pendingInquiries = computed(() => inquiries.value.filter(item => (item.status || 'Pending') === 'Pending').length)
if (import.meta.client && backendEnabled.value) onMounted(loadAgentData)
</script>

<template>
  <main class="agent-dashboard">
    <header class="agent-welcome">
      <div>
        <p class="agent-kicker">ATELIER ESTATE / PROFESSIONAL PORTAL</p>
        <h1>Good day, {{ user?.firstName || 'Agent' }}.</h1>
        <p>Your assigned property activity and customer inquiries at a glance.</p>
      </div>
      <div class="agent-header-actions"><NuxtLink to="/agent/properties/new" class="agent-profile-link">Create listing <span>＋</span></NuxtLink><NuxtLink to="/profile" class="agent-profile-link">Edit profile <span>↗</span></NuxtLink></div>
    </header>

    <p v-if="error" class="agent-error" role="alert">{{ error }}</p>
    <p v-if="loading" role="status">Loading your assigned activity...</p>
    <section class="agent-stats">
      <article><span>Assigned listings</span><strong>{{ listings.length }}</strong><small>Assigned properties</small></article>
      <article><span>Customer inquiries</span><strong>{{ inquiries.length }}</strong><small>Across assigned properties</small></article>
      <article><span>Awaiting review</span><strong>{{ pendingInquiries }}</strong><small>Pending customer messages</small></article>
    </section>

    <section class="agent-panel">
      <div class="agent-section-head"><div><p class="agent-kicker">YOUR PORTFOLIO</p><h2>Assigned listings</h2></div><span>{{ listings.length }} properties</span></div>
      <div class="agent-listings">
        <article v-for="property in listings" :key="property.id" class="agent-listing">
          <img :src="property.images?.[0]" :alt="property.title">
          <div class="agent-listing-copy"><span>{{ property.type }}</span><h3>{{ property.title }}</h3><p>{{ property.location }}</p><NuxtLink :to="`/property/${property.id}`">Open property <b>↗</b></NuxtLink><div v-if="backendEnabled" class="listing-actions"><NuxtLink :to="`/agent/properties/${property.id}/edit`">Edit</NuxtLink><button type="button" @click="deleteListing(property)">Delete</button></div></div>
        </article>
      </div>
    </section>

    <section class="agent-panel">
      <div class="agent-section-head"><div><p class="agent-kicker">CUSTOMER RELATIONSHIPS</p><h2>Recent inquiries</h2></div><span>{{ inquiries.length }} records</span></div>
      <div v-if="inquiries.length" class="agent-inquiry-list">
        <article v-for="item in inquiries" :key="item.id">
          <div><strong>{{ item.customerName || 'Customer' }}</strong><span>{{ item.propertyTitle }}</span><p>{{ item.message }}</p></div>
          <div class="agent-inquiry-actions">
            <span class="agent-status">{{ item.status || 'Pending' }}</span>
            <select v-if="backendEnabled" :value="item.statusId" aria-label="Update inquiry status" @change="updateInquiryStatus(item, $event.target.value)">
              <option v-for="status in inquiryStatuses" :key="status.istat_id" :value="status.istat_id">{{ status.status_name }}</option>
            </select>
          </div>
        </article>
      </div>
      <div v-else class="agent-empty"><strong>No inquiries yet</strong><p>Customer messages about your assigned listings will appear here.</p></div>
    </section>

    <section v-if="!backendEnabled" class="agent-panel agent-reviews">
      <div class="agent-section-head"><div><p class="agent-kicker">CLIENT FEEDBACK</p><h2>Agent reviews</h2></div></div>
      <ReviewSection target="agent:Maria Santos" own />
    </section>
  </main>
</template>

<style scoped>
.agent-dashboard{min-height:80vh;background:#F8FAFC;padding:64px 7% 85px;color:#0F172A}
.agent-welcome{display:flex;justify-content:space-between;align-items:end;gap:25px;margin:0 auto 32px;max-width:1200px}
.agent-kicker{color:#D97706;font-size:9px;font-weight:800;letter-spacing:2px}
.agent-welcome h1{font:500 clamp(34px,4vw,48px)/1.15 'Playfair Display',serif;margin:13px 0 8px}
.agent-welcome>div>p:last-child{color:#64748B;font-size:13px}
.agent-header-actions{display:flex;gap:10px;flex-wrap:wrap}.agent-profile-link{background:#F59E0B;color:#0F172A;padding:13px 17px;font-size:11px;font-weight:800;white-space:nowrap}
.agent-profile-link span{margin-left:12px}
.agent-stats{max-width:1200px;margin:0 auto 28px;display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
.agent-stats article{padding:22px;background:#fff;border:1px solid #E2E8F0;display:flex;flex-direction:column;gap:8px}
.agent-stats article>span{font-size:11px;color:#64748B}
.agent-stats strong{font:500 34px 'Playfair Display',serif}
.agent-stats small{font-size:10px;color:#94A3B8}
.agent-panel{max-width:1200px;margin:0 auto 22px;padding:27px;background:#fff;border:1px solid #E2E8F0}
.agent-section-head{display:flex;justify-content:space-between;align-items:end;gap:15px;margin-bottom:22px}
.agent-section-head h2{font:500 26px 'Playfair Display',serif;margin-top:7px}
.agent-section-head>span{color:#64748B;font-size:10px}
.agent-listings{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:17px}
.agent-listing{display:grid;grid-template-columns:130px 1fr;gap:16px;border:1px solid #E2E8F0;padding:12px}
.agent-listing img{width:130px;height:125px;object-fit:cover}
.agent-listing-copy{display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:6px;min-width:0}
.agent-listing-copy>span{font-size:8px;font-weight:800;letter-spacing:1px;color:#D97706}
.agent-listing-copy h3{font:500 17px 'Playfair Display',serif}
.agent-listing-copy p{font-size:10px;color:#64748B}
.agent-listing-copy a{font-size:10px;font-weight:800;color:#0F172A;margin-top:5px}
.agent-listing-copy a b{color:#D97706;margin-left:5px}.listing-actions{display:flex;gap:12px;margin-top:7px}.listing-actions a,.listing-actions button{font-size:10px;font-weight:800;color:#92400E;background:none;border:0;padding:0;cursor:pointer}
.agent-inquiry-list{display:flex;flex-direction:column}
.agent-inquiry-list article{display:flex;justify-content:space-between;gap:18px;padding:16px 0;border-top:1px solid #E2E8F0}
.agent-inquiry-list article>div{display:flex;flex-direction:column;gap:6px}
.agent-inquiry-list strong{font-size:12px}
.agent-inquiry-list article>div>span{font-size:10px;color:#D97706;font-weight:700}
.agent-inquiry-list p{font-size:12px;color:#64748B;line-height:1.6}
.agent-inquiry-actions{display:flex;align-items:flex-start;gap:8px;flex-wrap:wrap}.agent-inquiry-actions select{max-width:150px;padding:6px;border:1px solid #CBD5E1;background:white;color:#334155;font-size:9px}.agent-error{max-width:1200px;margin:0 auto 15px;padding:12px;background:#FEE2E2;color:#991B1B;font-size:12px}.agent-status{align-self:flex-start;padding:6px 9px;background:#FEF3C7;color:#92400E;font-size:9px;font-weight:800}
.agent-empty{padding:25px;background:#F8FAFC;text-align:center}
.agent-empty p{font-size:11px;color:#64748B;margin-top:7px}
.agent-reviews{overflow:hidden}
@media(max-width:700px){.agent-dashboard{padding:45px 5%}.agent-welcome{align-items:flex-start;flex-direction:column}.agent-stats{grid-template-columns:1fr}.agent-panel{padding:19px}.agent-listings{grid-template-columns:1fr}.agent-listing{grid-template-columns:105px 1fr}.agent-listing img{width:105px;height:110px}.agent-inquiry-list article{flex-direction:column}}
</style>