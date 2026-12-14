
<script setup>
definePageMeta({ middleware: ['auth', 'role'], role: 'Customer' })
import { properties as demoProperties } from '~/data/properties'
const { user, accessToken, backendEnabled } = useAuth()
const { account } = useDemoAccount()
const { submissions } = usePropertySubmissions()
const { properties: catalogProperties } = usePropertyCatalog()
const api = useAtelierApi()
const backendInquiries = ref([])
const inquiryStatuses = ref([])
const loading = ref(false)
const error = ref('')

async function loadInquiries() {
  if (!backendEnabled.value || !accessToken.value) return
  loading.value = true
  error.value = ''
  try {
    const [response, statusResponse] = await Promise.all([
      api.get('/inquiries', { token: accessToken.value }),
      api.get('/lookups/inquiry-statuses')
    ])
    backendInquiries.value = Array.isArray(response) ? response : (response?.data || [])
    inquiryStatuses.value = Array.isArray(statusResponse) ? statusResponse : (statusResponse?.data || [])
  } catch (cause) {
    error.value = cause?.data?.message || cause?.message || 'Unable to load inquiry history.'
  } finally {
    loading.value = false
  }
}

const inquiryHistory = computed(() => {
  if (backendEnabled.value) return backendInquiries.value.map(item => ({
    id: item.inq_id, propertyId: item.property_id,
    propertyTitle: item.property?.title || ('Property #' + item.property_id),
    message: item.message,
    status: item.status?.status_name || inquiryStatuses.value.find(status => Number(status.istat_id) === Number(item.status_id))?.status_name || 'Pending',
    date: item.created_at,
    property: catalogProperties.value.find(property => Number(property.id) === Number(item.property_id))
  })).sort((a, b) => new Date(b.date) - new Date(a.date))

  return account.value.inquiries.filter(inquiry => inquiry.userId === user.value?.id)
    .slice().sort((a, b) => new Date(b.date) - new Date(a.date))
    .map(inquiry => ({
      ...inquiry,
      property: demoProperties.find(property => String(property.id) === String(inquiry.propertyId)) ||
        submissions.value.find(item => 'seller-' + item.id === String(inquiry.propertyId) && item.status?.trim() === 'Published')
    }))
})

if (import.meta.client && backendEnabled.value) onMounted(loadInquiries)
function formatDate(date) {
  return new Date(date).toLocaleString('en-PH', { year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
}
function statusClass(status) { return (status || 'Pending').toLowerCase().replace(/\s+/g, '-') }
</script>

<template>
  <section class="inquiries-page">
    <div class="page-heading">
      <p class="eyebrow">ACCOUNT ACTIVITY</p>
      <h1>Inquiry History</h1>
      <p>Review the property inquiries you have submitted.</p>
    </div>

    <p v-if="error" role="alert">{{ error }}</p><p v-if="loading" role="status">Loading your inquiries...</p><div v-if="inquiryHistory.length" class="history-list">
      <article
        v-for="inquiry in inquiryHistory"
        :key="inquiry.id"
        class="history-card"
      >
        <div class="history-top">
          <div>
            <p class="inquiry-label">PROPERTY INQUIRY</p>
            <h2>{{ inquiry.propertyTitle }}</h2>
          </div>

          <span
            class="status"
            :class="statusClass(inquiry.status)"
          >
            {{ inquiry.status || 'Pending' }}
          </span>
        </div>

        <p class="inquiry-message">{{ inquiry.message }}</p>

        <div class="history-bottom">
          <span>{{ formatDate(inquiry.date) }}</span>

          <NuxtLink
            v-if="inquiry.property"
            :to="`/property/${inquiry.propertyId}`"
          >
            View Property →
          </NuxtLink>
        </div>
      </article>
    </div>

    <div v-else-if="!loading" class="empty-state">
      <h2>No inquiry records yet</h2>
      <p>Your submitted inquiries will appear here.</p>
      <NuxtLink to="/buy">Browse Properties</NuxtLink>
    </div>
  </section>
</template>

<style scoped>
.inquiries-page {
  max-width: 1000px;
  min-height: 75vh;
  margin: auto;
  padding: 65px 6%;
}

.page-heading {
  margin-bottom: 35px;
}

.eyebrow,
.inquiry-label {
  color: #F59E0B;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 2px;
}

.page-heading h1 {
  margin: 12px 0;
  color: #0F172A;
  font: 36px 'Playfair Display', serif;
}

.page-heading > p:last-child {
  color: #64748B;
  font-size: 14px;
}

.history-list {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.history-card {
  padding: 25px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 5px 25px #0F172A10;
}

.history-top,
.history-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
}

.history-top h2 {
  margin-top: 8px;
  color: #0F172A;
  font-size: 19px;
}

.status {
  padding: 7px 12px;
  border-radius: 20px;
  background: #fff5df;
  color: #95691e;
  font-size: 11px;
}

.status.reviewed {
  background: #e8f1ff;
  color: #285b9a;
}

.status.contacted {
  background: #e8f5ed;
  color: #287447;
}

.status.resolved {
  background: #edf0f2;
  color: #536170;
}

.inquiry-message {
  margin: 20px 0;
  color: #596575;
  font-size: 13px;
  line-height: 1.7;
}

.history-bottom {
  padding-top: 15px;
  border-top: 1px solid #edf0f2;
}

.history-bottom span {
  color: #64748B;
  font-size: 11px;
}

.history-bottom a {
  color: #F59E0B;
  font-size: 12px;
}

.empty-state {
  padding: 65px 20px;
  background: white;
  border-radius: 8px;
  text-align: center;
}

.empty-state h2 {
  color: #0F172A;
  font: 25px 'Playfair Display', serif;
}

.empty-state p {
  margin: 12px 0 20px;
  color: #64748B;
  font-size: 13px;
}

.empty-state a {
  color: #F59E0B;
  font-size: 13px;
}

@media (max-width: 550px) {
  .history-top,
  .history-bottom {
    align-items: flex-start;
    flex-direction: column;
  }

  .page-heading h1 {
    font-size: 30px;
  }
}
</style>
