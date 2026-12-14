
<script setup>
definePageMeta({
  middleware: ['auth', 'role'],
  role: 'Admin'
})

const { user, logout, backendEnabled } = useAuth()
const { submissions } = usePropertySubmissions()

const selectedSubmission = ref(null)
const adminFeedback = ref('')

const pendingSubmissions = computed(() =>
  submissions.value.filter(item =>
    ['Pending Review', 'Under Review'].includes(item.status)
  )
)

const approvedCount = computed(() =>
  submissions.value.filter(item => item.status === 'Approved').length
)

const publishedCount = computed(() =>
  submissions.value.filter(item => item.status === 'Published').length
)

const rejectedCount = computed(() =>
  submissions.value.filter(item =>
    ['Rejected', 'Needs Revision'].includes(item.status)
  ).length
)

const saleCount = computed(() =>
  submissions.value.filter(item =>
    !item.listingPurpose || item.listingPurpose === 'Sale'
  ).length
)

const rentCount = computed(() =>
  submissions.value.filter(item =>
    item.listingPurpose === 'Rent'
  ).length
)

function reviewSubmission(item) {
  selectedSubmission.value = item
  adminFeedback.value = item.adminFeedback || ''
}

function updateStatus(status) {
  if (!selectedSubmission.value) return

  const submission = submissions.value.find(
    item => item.id === selectedSubmission.value.id
  )

  if (!submission) return

  submission.status = status
  submission.adminFeedback = adminFeedback.value.trim()
  submission.reviewedAt = new Date().toISOString()

  selectedSubmission.value = null
  adminFeedback.value = ''
}

function publishSubmission(item) {
  const submission = submissions.value.find(
    entry => entry.id === item.id
  )

  if (!submission || submission.status !== 'Approved') return

  submission.status = 'Published'
  submission.publishedAt = new Date().toISOString()
}

function formatPrice(price) {
  return Number(price || 0).toLocaleString('en-PH', {
    style: 'currency',
    currency: 'PHP',
    maximumFractionDigits: 0
  })
}

function formatDate(date) {
  return date
    ? new Date(date).toLocaleDateString('en-PH')
    : '—'
}

function listingPurpose(item) {
  return item.listingPurpose === 'Rent' ? 'Rent' : 'Sale'
}
</script>

<template>
  <main class="admin-page">
    <header class="admin-header">
      <div>
        <p class="eyebrow">ATELIER ESTATE / ADMINISTRATION</p>
        <h1>Admin Dashboard</h1>
        <p>Welcome, {{ user?.firstName || 'Administrator' }}.</p>
      </div>

      <button class="logout-button" @click="logout">
        Log Out
      </button>
    </header>

    <nav class="admin-navigation">
      <NuxtLink to="/admin" class="nav-link active">
        Dashboard
      </NuxtLink>

      <NuxtLink to="/admin/inquiries" class="nav-link">
        Inquiry Management
        <span>→</span>
      </NuxtLink>
    </nav>

    <p v-if="backendEnabled" class="backend-notice" role="status">The connected API currently supports account and inquiry operations, but does not provide seller submission review, publishing, or review-moderation endpoints. Those demo-only controls are hidden in backend mode.</p>

    <section v-if="!backendEnabled" class="stats-grid">
      <article class="stat-card">
        <span>Total Submissions</span>
        <strong>{{ submissions.length }}</strong>
      </article>

      <article class="stat-card">
        <span>Awaiting Review</span>
        <strong>{{ pendingSubmissions.length }}</strong>
      </article>

      <article class="stat-card">
        <span>Approved</span>
        <strong>{{ approvedCount }}</strong>
      </article>

      <article class="stat-card">
        <span>Published</span>
        <strong>{{ publishedCount }}</strong>
      </article>

      <article class="stat-card">
        <span>Rejected / Revision</span>
        <strong>{{ rejectedCount }}</strong>
      </article>

      <article class="stat-card">
        <span>For Sale</span>
        <strong>{{ saleCount }}</strong>
      </article>

      <article class="stat-card">
        <span>For Rent</span>
        <strong>{{ rentCount }}</strong>
      </article>
    </section>

    <section v-if="!backendEnabled" class="submissions-section">
      <div class="section-heading">
        <div>
          <p class="eyebrow">PROPERTY MANAGEMENT</p>
          <h2>Seller Submissions</h2>
        </div>

        <span>{{ submissions.length }} total</span>
      </div>

      <div v-if="submissions.length" class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Property</th>
              <th>Listing Purpose</th>
              <th>Price</th>
              <th>Submitted</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="item in submissions" :key="item.id">
              <td>
                <strong>{{ item.title }}</strong>
                <small>{{ item.address }}</small>
              </td>

              <td>
                <span
                  class="purpose-tag"
                  :class="listingPurpose(item).toLowerCase()"
                >
                  {{ listingPurpose(item) }}
                </span>
              </td>

              <td>
                {{ formatPrice(item.price) }}
                <small v-if="listingPurpose(item) === 'Rent'">
                  Per month
                </small>
              </td>

              <td>{{ formatDate(item.date) }}</td>

              <td>
                <span
                  class="status"
                  :class="item.status?.toLowerCase().replaceAll(' ', '-')"
                >
                  {{ item.status }}
                </span>
              </td>

              <td>
                <div class="table-actions">
                  <button
                    class="review-button"
                    @click="reviewSubmission(item)"
                  >
                    Review
                  </button>

                  <button
                    v-if="item.status === 'Approved'"
                    class="publish-button"
                    @click="publishSubmission(item)"
                  >
                    Publish
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-else class="empty-state">
        <h3>No property submissions yet</h3>
        <p>Seller submissions will appear here when they submit a property.</p>
      </div>
    </section>

    <section v-if="!backendEnabled && selectedSubmission" class="review-panel">
      <div class="review-heading">
        <div>
          <p class="eyebrow">SUBMISSION REVIEW</p>
          <h2>{{ selectedSubmission.title }}</h2>
        </div>

        <button class="close-button" @click="selectedSubmission = null">
          Close
        </button>
      </div>

      <div class="property-details">
        <p><strong>Address:</strong> {{ selectedSubmission.address }}</p>
        <p><strong>Property Type:</strong> {{ selectedSubmission.type }}</p>
        <p><strong>Listing Purpose:</strong> {{ listingPurpose(selectedSubmission) }}</p>
        <p>
          <strong>Price:</strong>
          {{ formatPrice(selectedSubmission.price) }}
          <span v-if="listingPurpose(selectedSubmission) === 'Rent'">/ month</span>
        </p>

        <p v-if="listingPurpose(selectedSubmission) === 'Rent'">
          <strong>Lease Duration:</strong>
          {{ selectedSubmission.leaseDuration || 'Not specified' }}
        </p>

        <p><strong>Bedrooms:</strong> {{ selectedSubmission.bedrooms }}</p>
        <p><strong>Bathrooms:</strong> {{ selectedSubmission.bathrooms }}</p>
        <p><strong>Floor Area:</strong> {{ selectedSubmission.area }} sqm</p>
        <p><strong>Contact:</strong> {{ selectedSubmission.contactEmail }}</p>

        <p class="full-detail">
          <strong>Description:</strong>
          {{ selectedSubmission.description }}
        </p>

        <p class="full-detail">
          <strong>Photo files:</strong>
          {{ selectedSubmission.photoNames?.join(', ') || 'No photo names available' }}
        </p>
      </div>

      <label for="feedback">Admin feedback / reason</label>

      <textarea
        id="feedback"
        v-model="adminFeedback"
        rows="4"
        placeholder="Write feedback for the seller..."
      />

      <div class="review-actions">
        <button
          v-if="selectedSubmission.status === 'Pending Review'"
          class="review-button"
          @click="updateStatus('Under Review')"
        >
          Mark Under Review
        </button>

        <button class="approve-button" @click="updateStatus('Approved')">
          Approve
        </button>

        <button class="revision-button" @click="updateStatus('Needs Revision')">
          Request Revision
        </button>

        <button class="reject-button" @click="updateStatus('Rejected')">
          Reject
        </button>
      </div>

      <p class="review-note">
        Approved properties must be published separately before becoming public listings.
      </p>
    </section>
    <ReviewModeration v-if="!backendEnabled" />
  </main>
</template>

<style scoped>
.backend-notice{max-width:1220px;margin:0 auto 22px;padding:15px;background:#FFFBEB;border-left:3px solid #F59E0B;color:#78350F;font-size:11px;line-height:1.7}
.admin-page{min-height:85vh;padding:58px 6%;background:#F8FAFC;color:#0F172A}
.admin-header,.admin-navigation,.stats-grid,.submissions-section{max-width:1220px;margin-left:auto;margin-right:auto}
.admin-header{display:flex;justify-content:space-between;align-items:end;gap:20px;margin-bottom:25px}
.eyebrow{color:#D97706;font-size:9px;font-weight:800;letter-spacing:2px}
.admin-page h1{font:500 clamp(34px,4vw,48px)/1.15 'Playfair Display',serif;margin:12px 0 7px}
.admin-header p:last-child{font-size:12px;color:#64748B}
.logout-button{padding:11px 15px;border:1px solid #CBD5E1;background:white;color:#334155;font-size:10px;font-weight:700}
.admin-navigation{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:24px}
.nav-link{padding:11px 15px;background:white;border:1px solid #E2E8F0;color:#475569;font-size:10px;font-weight:700}
.nav-link.active,.nav-link:hover{background:#0F172A;color:white;border-color:#0F172A}
.admin-page .stats-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:13px;margin-bottom:25px}
.stat-card{padding:19px;background:white;border:1px solid #E2E8F0;display:flex;flex-direction:column;gap:10px}
.stat-card span{font-size:10px;color:#64748B}.stat-card strong{font:500 32px 'Playfair Display',serif;color:#0F172A}
.submissions-section{padding:26px;background:white;border:1px solid #E2E8F0}
.section-heading{display:flex;justify-content:space-between;align-items:end;gap:15px;margin-bottom:20px}
.section-heading h2{font:500 25px 'Playfair Display',serif;margin-top:7px}.section-heading>span{font-size:10px;color:#64748B}
.table-wrapper{width:100%;overflow-x:auto}table{width:100%;border-collapse:collapse;text-align:left;min-width:750px}
th{padding:12px;background:#F8FAFC;color:#64748B;font-size:8px;letter-spacing:1px;text-transform:uppercase}
td{padding:14px 12px;border-bottom:1px solid #E2E8F0;color:#334155;font-size:10px;vertical-align:middle}
td strong{display:block;color:#0F172A;font-size:11px}td small{display:block;margin-top:5px;color:#94A3B8;font-size:9px}
.purpose-tag{display:inline-block;padding:5px 8px;background:#FEF3C7;color:#92400E;font-size:8px;font-weight:800}.purpose-tag.rent{background:#DBEAFE;color:#1D4ED8}
.status{display:inline-block;padding:6px 9px;background:#FEF3C7;color:#92400E;font-size:8px;font-weight:800}.status.published{background:#DCFCE7;color:#166534}.status.approved{background:#DBEAFE;color:#1D4ED8}.status.rejected,.status.needs-revision{background:#FEE2E2;color:#991B1B}
.table-actions{display:flex;gap:6px;flex-wrap:wrap}.table-actions button,.review-button{padding:7px 9px;border:1px solid #CBD5E1;background:white;color:#334155;font-size:9px;font-weight:700}.table-actions button:hover,.review-button:hover{background:#0F172A;color:white}
@media(max-width:850px){.admin-page .stats-grid{grid-template-columns:repeat(2,1fr)}}@media(max-width:600px){.admin-page{padding:40px 5%}.admin-header{align-items:flex-start;flex-direction:column}.admin-page .stats-grid{grid-template-columns:1fr 1fr}.submissions-section{padding:17px}.section-heading{align-items:flex-start;flex-direction:column}}
</style>
