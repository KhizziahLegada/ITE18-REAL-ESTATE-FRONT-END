
<script setup>
definePageMeta({
  middleware: ['auth', 'role'],
  role: 'Admin'
})

const { user, logout } = useAuth()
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
        <p class="eyebrow">PRIMA ESTATE / ADMINISTRATION</p>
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

    <section class="stats-grid">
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

    <section class="submissions-section">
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

    <section v-if="selectedSubmission" class="review-panel">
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
    <ReviewModeration />
  </main>
</template>

<style scoped>
.admin-page {
  min-height: 100vh;
  padding: 55px 7%;
  background: #f7f5f0;
  color: #172b40;
}

.admin-header,
.section-heading,
.review-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
}

.eyebrow {
  color: #aa8951;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 2px;
}

h1 {
  font-family: Georgia, serif;
  font-size: clamp(34px, 5vw, 48px);
  margin: 10px 0;
}

h2 {
  font-family: Georgia, serif;
  font-size: 28px;
  margin: 8px 0;
}

.admin-header p:last-child {
  color: #737b83;
}

.logout-button,
.close-button {
  padding: 11px 20px;
  border: 1px solid #172b40;
  background: transparent;
  color: #172b40;
  cursor: pointer;
}

.admin-navigation {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin: 30px 0 10px;
  padding: 18px;
  background: white;
  border: 1px solid #e9e5dc;
}

.nav-link {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 18px;
  border: 1px solid #e9e5dc;
  color: #172b40;
  font-size: 12px;
  text-decoration: none;
  transition: 0.2s;
}

.nav-link:hover,
.nav-link.active {
  background: #172b40;
  border-color: #172b40;
  color: white;
}

.nav-link span {
  color: #c29a5b;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 18px;
  margin: 40px 0;
}

.stat-card {
  padding: 25px;
  background: white;
  border: 1px solid #e9e5dc;
}

.stat-card span {
  display: block;
  color: #777;
  font-size: 13px;
}

.stat-card strong {
  display: block;
  margin-top: 12px;
  font-family: Georgia, serif;
  font-size: 34px;
}

.submissions-section,
.review-panel {
  padding: 30px;
  margin-bottom: 30px;
  background: white;
  border: 1px solid #e9e5dc;
}

.section-heading {
  margin-bottom: 25px;
}

.section-heading > span {
  color: #777;
  font-size: 13px;
}

.table-wrapper {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
  min-width: 850px;
}

th {
  padding: 15px 12px;
  background: #f7f5f0;
  color: #737b83;
  font-size: 11px;
  letter-spacing: 1px;
  text-transform: uppercase;
}

td {
  padding: 18px 12px;
  border-bottom: 1px solid #eee;
  font-size: 13px;
}

td strong,
td small {
  display: block;
}

td small {
  margin-top: 5px;
  color: #858585;
}

.status {
  display: inline-block;
  padding: 7px 10px;
  background: #f1eee7;
  color: #74613f;
  font-size: 11px;
}

.status.approved {
  background: #e8f1e8;
  color: #37633d;
}

.status.published {
  background: #e5edf5;
  color: #315776;
}

.status.rejected {
  background: #f8e9e7;
  color: #994b43;
}

.status.needs-revision {
  background: #fff1dc;
  color: #966421;
}

.purpose-tag {
  display: inline-block;
  padding: 7px 10px;
  background: #f1eee7;
  color: #74613f;
  font-size: 11px;
  font-weight: 600;
}

.purpose-tag.rent {
  background: #e5edf5;
  color: #315776;
}

.purpose-tag.sale {
  background: #f1eee7;
  color: #74613f;
}

.table-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.review-button,
.publish-button {
  padding: 8px 15px;
  border: none;
  color: white;
  cursor: pointer;
}

.review-button {
  background: #172b40;
}

.publish-button {
  background: #a87932;
}

.empty-state {
  padding: 45px 15px;
  text-align: center;
}

.empty-state p {
  color: #777;
}

.review-panel {
  border-top: 3px solid #b3945b;
}

.property-details {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px 25px;
  margin: 25px 0;
}

.property-details p {
  font-size: 14px;
  line-height: 1.6;
}

.property-details .full-detail {
  grid-column: 1 / -1;
}

.review-panel label {
  display: block;
  margin-bottom: 10px;
  font-weight: 600;
}

.review-panel textarea {
  width: 100%;
  padding: 13px;
  border: 1px solid #ddd;
  font: inherit;
  resize: vertical;
}

.review-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 20px;
}

.review-actions button {
  padding: 12px 20px;
  border: none;
  color: white;
  cursor: pointer;
}

.approve-button {
  background: #37633d;
}

.revision-button {
  background: #a87932;
}

.reject-button {
  background: #994b43;
}

.review-note {
  margin-top: 18px;
  color: #777;
  font-size: 12px;
}

@media (max-width: 1000px) {
  .stats-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 800px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .property-details {
    grid-template-columns: 1fr;
  }

  .admin-page {
    padding: 35px 5%;
  }
}

@media (max-width: 500px) {
  .admin-header {
    align-items: flex-start;
  }

  .submissions-section,
  .review-panel {
    padding: 18px;
  }

  .admin-navigation {
    flex-direction: column;
  }

  .nav-link {
    justify-content: space-between;
  }
}
</style>
