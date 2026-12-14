
<script setup>
definePageMeta({
  middleware: ['auth', 'role'],
  role: 'Admin'
})

const { account, updateInquiryStatus } = useDemoAccount()
const { backendEnabled, accessToken } = useAuth()
const api = useAtelierApi()
const backendInquiries = ref([])
const backendStatusOptions = ref([])
const loading = ref(false)
const error = ref('')

async function loadAdminInquiries() {
  if (!backendEnabled.value || !accessToken.value) return
  loading.value = true
  error.value = ''
  try {
    const [response, statusResponse] = await Promise.all([
      api.get('/inquiries', { token: accessToken.value }),
      api.get('/lookups/inquiry-statuses')
    ])
    backendInquiries.value = Array.isArray(response) ? response : (response?.data || [])
    backendStatusOptions.value = Array.isArray(statusResponse) ? statusResponse : (statusResponse?.data || [])
  } catch (cause) {
    error.value = cause?.data?.message || cause?.message || 'Unable to load customer inquiries.'
  } finally {
    loading.value = false
  }
}

const inquiries = computed(() => backendEnabled.value
  ? [...backendInquiries.value].map(item => ({
      id: item.inq_id,
      userId: item.user_id,
      customerName: item.user ? [item.user.first_name, item.user.last_name].filter(Boolean).join(' ') : 'Customer',
      customerEmail: item.contact_email || item.user?.email || '',
      propertyTitle: item.property?.title || ('Property #' + item.property_id),
      message: item.message,
      date: item.created_at,
      statusId: item.status_id,
      status: item.status?.status_name || backendStatusOptions.value.find(option => Number(option.istat_id) === Number(item.status_id))?.status_name || 'Pending'
    })).sort((a, b) => new Date(b.date) - new Date(a.date))
  : [...account.value.inquiries].sort((a, b) => new Date(b.date) - new Date(a.date))
)

const selectedInquiry = ref(null)
const statusOptions = ['Pending', 'Reviewed', 'Contacted', 'Resolved']

const pendingCount = computed(() => inquiries.value.filter(item => item.status === 'Pending').length)
const reviewedCount = computed(() => inquiries.value.filter(item => item.status === 'Reviewed').length)
const contactedCount = computed(() => inquiries.value.filter(item => item.status === 'Contacted').length)
const resolvedCount = computed(() => inquiries.value.filter(item => item.status === 'Resolved').length)

async function changeStatus(inquiry, status) {
  if (backendEnabled.value) {
    const selected = backendStatusOptions.value.find(option => option.status_name === status)
    if (!selected) {
      error.value = 'The selected inquiry status is unavailable.'
      return
    }
    error.value = ''
    try {
      await api.patch('/inquiries/' + inquiry.id + '/status', {
        status_id: Number(selected.istat_id)
      }, { token: accessToken.value })
      backendInquiries.value = backendInquiries.value.map(item =>
        Number(item.inq_id) === Number(inquiry.id)
          ? { ...item, status_id: Number(selected.istat_id), status: selected }
          : item
      )
      selectedInquiry.value = { ...inquiry, statusId: Number(selected.istat_id), status }
    } catch (cause) {
      error.value = cause?.data?.message || cause?.message || 'Unable to update inquiry status.'
    }
    return
  }

  updateInquiryStatus(inquiry.id, status)
  selectedInquiry.value = { ...inquiry, status }
}

function formatDate(date) {
  return date
    ? new Date(date).toLocaleString('en-PH', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    : '—'
}

function statusClass(status) {
  return (status || 'pending').toLowerCase()
}

onMounted(loadAdminInquiries)
</script>

<template>
  <main class="inquiries-page">
    <div class="page-heading">
      <div>
        <p class="eyebrow">ADMINISTRATION</p>
        <h1>Customer Inquiries</h1>
        <p>Review customer messages and manage their inquiry status.</p>
      </div>
    </div>

    <nav class="admin-navigation">
      <NuxtLink to="/admin" class="admin-nav-link">
        ← Admin Dashboard
      </NuxtLink>

      <NuxtLink to="/admin/inquiries" class="admin-nav-link active">
        Customer Inquiries
      </NuxtLink>
    </nav>

    <p v-if="loading" role="status" class="admin-feedback">Loading inquiries...</p>
    <p v-if="error" role="alert" class="admin-feedback admin-error">{{ error }}</p>

    <section class="stats-grid">
      <article class="stat-card">
        <span>Total Inquiries</span>
        <strong>{{ inquiries.length }}</strong>
      </article>

      <article class="stat-card">
        <span>Pending</span>
        <strong>{{ pendingCount }}</strong>
      </article>

      <article class="stat-card">
        <span>Reviewed</span>
        <strong>{{ reviewedCount }}</strong>
      </article>

      <article class="stat-card">
        <span>Contacted</span>
        <strong>{{ contactedCount }}</strong>
      </article>

      <article class="stat-card">
        <span>Resolved</span>
        <strong>{{ resolvedCount }}</strong>
      </article>
    </section>

    <section class="inquiries-section">
      <div class="section-heading">
        <h2>All Inquiries</h2>
        <span>{{ inquiries.length }} records</span>
      </div>

      <div v-if="inquiries.length" class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Customer</th>
              <th>Property</th>
              <th>Date Submitted</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="inquiry in inquiries" :key="inquiry.id">
              <td>
                <strong>
                  {{ inquiry.customerName || 'Previous Customer' }}
                </strong>
                <small>
                  {{ inquiry.customerEmail || 'Customer details unavailable' }}
                </small>
              </td>

              <td>{{ inquiry.propertyTitle }}</td>
              <td>{{ formatDate(inquiry.date) }}</td>

              <td>
                <span class="status" :class="statusClass(inquiry.status)">
                  {{ inquiry.status || 'Pending' }}
                </span>
              </td>

              <td>
                <button
                  class="view-button"
                  @click="selectedInquiry = inquiry"
                >
                  Review
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-else class="empty-state">
        <h3>No inquiries yet</h3>
        <p>Customer inquiries will appear here when submitted.</p>
      </div>
    </section>

    <div
      v-if="selectedInquiry"
      class="modal-overlay"
      @click.self="selectedInquiry = null"
    >
      <section class="review-modal">
        <button
          class="close-button"
          aria-label="Close inquiry details"
          @click="selectedInquiry = null"
        >
          ×
        </button>

        <p class="eyebrow">INQUIRY DETAILS</p>
        <h2>{{ selectedInquiry.propertyTitle }}</h2>

        <div class="detail-list">
          <div>
            <span>Customer</span>
            <strong>
              {{ selectedInquiry.customerName || 'Previous Customer' }}
            </strong>
          </div>

          <div>
            <span>Email</span>
            <strong>
              {{ selectedInquiry.customerEmail || 'Not available' }}
            </strong>
          </div>

          <div>
            <span>Submitted</span>
            <strong>{{ formatDate(selectedInquiry.date) }}</strong>
          </div>

          <div>
            <span>Current Status</span>
            <strong>{{ selectedInquiry.status || 'Pending' }}</strong>
          </div>
        </div>

        <div class="message-box">
          <strong>Customer Message</strong>
          <p>{{ selectedInquiry.message }}</p>
        </div>

        <div class="status-control">
          <label for="inquiry-status">Update Inquiry Status</label>

          <select
            id="inquiry-status"
            :value="selectedInquiry.status || 'Pending'"
            @change="changeStatus(selectedInquiry, $event.target.value)"
          >
            <option
              v-for="status in (backendEnabled ? backendStatusOptions.map(option => option.status_name) : statusOptions)"
              :key="status"
              :value="status"
            >
              {{ status }}
            </option>
          </select>
        </div>

        <button
          class="done-button"
          @click="selectedInquiry = null"
        >
          Done
        </button>
      </section>
    </div>
  </main>
</template>

<style scoped>
.admin-feedback{max-width:1220px;margin:15px auto;padding:11px 13px;background:#F1F5F9;color:#475569;font-size:10px}.admin-error{background:#FEF2F2;color:#991B1B}
.inquiries-page{min-height:85vh;background:#F8FAFC;padding:58px 6%;color:#0F172A}
.page-heading,.admin-navigation,.stats-grid,.inquiries-section{max-width:1220px;margin-left:auto;margin-right:auto}
.eyebrow{color:#D97706;font-size:9px;font-weight:800;letter-spacing:2px}.page-heading h1{font:500 clamp(32px,4vw,44px) 'Playfair Display',serif;margin:12px 0}.page-heading p:last-child{font-size:12px;color:#64748B}
.admin-navigation{display:flex;gap:8px;margin-top:24px;flex-wrap:wrap}.admin-nav-link{padding:10px 14px;background:white;border:1px solid #E2E8F0;color:#475569;font-size:10px;font-weight:700}.admin-nav-link.active,.admin-nav-link:hover{background:#0F172A;color:white}
.stats-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px;margin-top:25px}.stat-card{padding:17px;background:white;border:1px solid #E2E8F0}.stat-card span{font-size:9px;color:#64748B}.stat-card strong{display:block;margin-top:9px;font:500 28px 'Playfair Display',serif}
.inquiries-section{margin-top:22px;padding:25px;background:white;border:1px solid #E2E8F0}.section-heading{display:flex;justify-content:space-between;align-items:end;margin-bottom:18px}.section-heading h2{font:500 24px 'Playfair Display',serif}.section-heading span{font-size:9px;color:#64748B}
.table-wrapper{overflow-x:auto}table{width:100%;min-width:700px;border-collapse:collapse;text-align:left}th{padding:12px;background:#F8FAFC;color:#64748B;font-size:8px;letter-spacing:1px;text-transform:uppercase}td{padding:13px 12px;border-bottom:1px solid #E2E8F0;font-size:10px;color:#475569}td strong{display:block;color:#0F172A}td small{display:block;color:#94A3B8;margin-top:5px;font-size:9px}
.status{display:inline-block;padding:6px 9px;background:#FEF3C7;color:#92400E;font-size:8px;font-weight:800}.status.reviewed{background:#DBEAFE;color:#1D4ED8}.status.contacted{background:#F3E8FF;color:#7E22CE}.status.resolved{background:#DCFCE7;color:#166534}
.view-button{padding:7px 10px;border:1px solid #CBD5E1;background:white;color:#334155;font-size:9px;font-weight:800}.view-button:hover{background:#0F172A;color:white}
.empty-state{padding:40px;text-align:center;background:#F8FAFC}.empty-state h3{font:500 21px 'Playfair Display',serif}.empty-state p{font-size:10px;color:#64748B;margin-top:8px}
.modal-overlay{position:fixed;inset:0;z-index:50;display:grid;place-items:center;padding:20px;background:#0F172AB8}.review-modal{position:relative;width:min(560px,100%);max-height:90vh;overflow:auto;padding:28px;background:white;box-shadow:0 25px 80px #0003}.review-modal .eyebrow{margin-bottom:8px}.review-modal h2{font:500 25px 'Playfair Display',serif;margin-bottom:18px}.close-button{position:absolute;right:15px;top:12px;border:0;background:transparent;font-size:24px;color:#64748B}
.detail-list{display:grid;grid-template-columns:1fr 1fr;gap:12px;padding:15px 0;border-top:1px solid #E2E8F0;border-bottom:1px solid #E2E8F0}.detail-list div{display:flex;flex-direction:column;gap:5px}.detail-list span{font-size:8px;color:#64748B;text-transform:uppercase;letter-spacing:1px}.detail-list strong{font-size:10px;overflow-wrap:anywhere}
.message-box{padding:15px;background:#F8FAFC;margin:15px 0}.message-box strong,.status-control label{font-size:10px;font-weight:800}.message-box p{margin-top:7px;color:#475569;font-size:11px;line-height:1.7}
.status-control{display:flex;flex-direction:column;gap:8px}.status-control select{padding:11px;border:1px solid #CBD5E1;background:white}.done-button{width:100%;margin-top:16px;padding:12px;background:#F59E0B;border:0;color:#0F172A;font-size:10px;font-weight:900}
@media(max-width:850px){.stats-grid{grid-template-columns:repeat(3,1fr)}}@media(max-width:600px){.inquiries-page{padding:40px 5%}.stats-grid{grid-template-columns:repeat(2,1fr)}.inquiries-section{padding:17px}.detail-list{grid-template-columns:1fr}}
</style>
