
<script setup>
definePageMeta({
  middleware: ['auth', 'role'],
  role: 'Seller'
})

const { user, logout } = useAuth()
const { submissions } = usePropertySubmissions()

const mySubmissions = computed(() =>
  submissions.value
    .filter(item => item.userId === user.value?.id)
    .sort((a, b) => new Date(b.date) - new Date(a.date))
)

const pendingCount = computed(() =>
  mySubmissions.value.filter(item =>
    ['Pending Review', 'Under Review'].includes(item.status)
  ).length
)

const approvedCount = computed(() =>
  mySubmissions.value.filter(item => item.status === 'Approved').length
)

const publishedCount = computed(() =>
  mySubmissions.value.filter(item => item.status === 'Published').length
)

const rejectedCount = computed(() =>
  mySubmissions.value.filter(item =>
    ['Rejected', 'Needs Revision'].includes(item.status)
  ).length
)

const saleCount = computed(() =>
  mySubmissions.value.filter(item =>
    !item.listingPurpose || item.listingPurpose === 'Sale'
  ).length
)

const rentCount = computed(() =>
  mySubmissions.value.filter(item =>
    item.listingPurpose === 'Rent'
  ).length
)

const recentSubmissions = computed(() =>
  mySubmissions.value.slice(0, 5)
)

function listingPurpose(item) {
  return item.listingPurpose === 'Rent' ? 'Rent' : 'Sale'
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
    ? new Date(date).toLocaleDateString('en-PH', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      })
    : '—'
}
</script>

<template>
  <div class="seller-dashboard">
    <section class="welcome-section">
      <div>
        <p class="eyebrow">SELLER PORTAL</p>
        <h1>Welcome back, {{ user?.firstName || 'Seller' }}.</h1>
        <p>
          Manage your property submissions and keep track of your listings.
        </p>
      </div>

      <NuxtLink to="/sell" class="submit-button">
        + Submit a Property
      </NuxtLink>
    </section>

    <nav class="seller-navigation">
      <NuxtLink to="/seller/dashboard" class="seller-nav-link active">
        Dashboard
      </NuxtLink>

      <NuxtLink to="/sell" class="seller-nav-link">
        Submit a Property
      </NuxtLink>

      <NuxtLink to="/submissions" class="seller-nav-link">
        My Submissions
      </NuxtLink>

      <NuxtLink to="/" class="seller-nav-link">
        View Website
      </NuxtLink>
    </nav>

    <section class="stats-grid">
      <div class="stat-card">
        <span class="stat-label">Total Submissions</span>
        <strong>{{ mySubmissions.length }}</strong>
        <span class="stat-description">Properties submitted</span>
      </div>

      <div class="stat-card">
        <span class="stat-label">Pending Review</span>
        <strong>{{ pendingCount }}</strong>
        <span class="stat-description">Awaiting review</span>
      </div>

      <div class="stat-card">
        <span class="stat-label">Approved</span>
        <strong>{{ approvedCount }}</strong>
        <span class="stat-description">Approved properties</span>
      </div>

      <div class="stat-card">
        <span class="stat-label">Published</span>
        <strong>{{ publishedCount }}</strong>
        <span class="stat-description">Live property listings</span>
      </div>

      <div class="stat-card">
        <span class="stat-label">Rejected / Revision</span>
        <strong>{{ rejectedCount }}</strong>
        <span class="stat-description">Requires attention</span>
      </div>

      <div class="stat-card">
        <span class="stat-label">For Sale</span>
        <strong>{{ saleCount }}</strong>
        <span class="stat-description">Sale submissions</span>
      </div>

      <div class="stat-card">
        <span class="stat-label">For Rent</span>
        <strong>{{ rentCount }}</strong>
        <span class="stat-description">Rental submissions</span>
      </div>
    </section>

    <section class="content-card">
      <div class="section-heading">
        <div>
          <p class="eyebrow">PROPERTY MANAGEMENT</p>
          <h2>My Property Submissions</h2>
          <p>Monitor the progress of your submitted properties.</p>
        </div>

        <NuxtLink to="/submissions" class="view-link">
          View All
        </NuxtLink>
      </div>

      <div v-if="recentSubmissions.length" class="submission-list">
        <article
          v-for="item in recentSubmissions"
          :key="item.id"
          class="submission-item"
        >
          <div class="property-info">
            <h3>{{ item.title }}</h3>
            <p>{{ item.address }}</p>

            <div class="property-tags">
              <span
                class="purpose-tag"
                :class="listingPurpose(item).toLowerCase()"
              >
                For {{ listingPurpose(item) }}
              </span>

              <span class="property-date">
                {{ formatDate(item.date) }}
              </span>
            </div>

            <p class="property-price">
              {{ formatPrice(item.price) }}
              <span v-if="listingPurpose(item) === 'Rent'">
                / month
              </span>
            </p>

            <p
              v-if="listingPurpose(item) === 'Rent' && item.leaseDuration"
              class="lease-duration"
            >
              Lease: {{ item.leaseDuration }}
            </p>

            <p v-if="item.adminFeedback" class="admin-feedback">
              <strong>Admin Feedback:</strong>
              {{ item.adminFeedback }}
            </p>
          </div>

          <div class="submission-status">
            <span
              class="status"
              :class="item.status?.toLowerCase().replaceAll(' ', '-')"
            >
              {{ item.status }}
            </span>
          </div>
        </article>
      </div>

      <div v-else class="empty-state">
        <div class="empty-icon">⌂</div>
        <h3>No property submissions yet</h3>
        <p>
          Once you submit a property, you can track its review status here.
        </p>

        <NuxtLink to="/sell" class="submit-button">
          Submit Your First Property
        </NuxtLink>
      </div>
    </section>

    <section class="content-card account-card">
      <div>
        <p class="eyebrow">ACCOUNT OVERVIEW</p>
        <h2>Your Seller Account</h2>
        <p>{{ user?.email }}</p>
        <p class="account-role">Registered as a Seller</p>
      </div>

      <button class="logout-button" @click="logout">
        Log Out
      </button>
    </section>
  </div>
</template>

<style scoped>
.seller-dashboard {
  min-height: 80vh;
  padding: 65px 7%;
  background: var(--cream);
  color: var(--navy);
}

.welcome-section {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 25px;
  margin-bottom: 30px;
}

.eyebrow {
  color: var(--gold);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 2px;
  margin-bottom: 12px;
}

.welcome-section h1 {
  font-family: 'Playfair Display', serif;
  font-size: clamp(30px, 4vw, 43px);
  margin-bottom: 10px;
}

.welcome-section p:not(.eyebrow) {
  color: var(--muted);
  font-size: 13px;
  line-height: 1.7;
}

.submit-button {
  display: inline-block;
  padding: 14px 22px;
  background: var(--navy);
  color: white;
  text-decoration: none;
  font-size: 12px;
  font-weight: 600;
  border-radius: 4px;
  white-space: nowrap;
}

.submit-button:hover {
  background: var(--navy-light);
}

.seller-navigation {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 30px;
}

.seller-nav-link {
  display: inline-block;
  padding: 11px 17px;
  background: white;
  border: 1px solid #e9e5dc;
  border-radius: 4px;
  color: var(--navy);
  text-decoration: none;
  font-size: 12px;
  transition: 0.2s ease;
}

.seller-nav-link:hover,
.seller-nav-link.active {
  background: var(--navy);
  color: white;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 17px;
  margin-bottom: 30px;
}

.stat-card {
  background: white;
  border: 1px solid #e9e5dc;
  padding: 24px;
}

.stat-label,
.stat-description {
  display: block;
  color: var(--muted);
  font-size: 11px;
}

.stat-card strong {
  display: block;
  font-family: 'Playfair Display', serif;
  font-size: 34px;
  margin: 12px 0 5px;
}

.content-card {
  background: white;
  border: 1px solid #e9e5dc;
  padding: 30px;
  margin-bottom: 22px;
}

.section-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
  margin-bottom: 25px;
}

.section-heading h2,
.account-card h2 {
  font-family: 'Playfair Display', serif;
  font-size: 25px;
  margin-bottom: 8px;
}

.section-heading p:not(.eyebrow),
.account-card p {
  color: var(--muted);
  font-size: 12px;
}

.view-link {
  color: #a77a2d;
  font-size: 12px;
  font-weight: 700;
  text-decoration: none;
}

.submission-item {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20px;
  padding: 22px 0;
  border-top: 1px solid #eeeae3;
}

.property-info {
  min-width: 0;
}

.property-info h3 {
  font-size: 15px;
  margin-bottom: 6px;
}

.property-info > p {
  color: var(--muted);
  font-size: 11px;
  margin-bottom: 8px;
  line-height: 1.6;
}

.property-tags {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  margin: 10px 0;
}

.purpose-tag {
  display: inline-block;
  padding: 6px 10px;
  border-radius: 20px;
  font-size: 10px;
  font-weight: 700;
  background: #f1eee7;
  color: #74613f;
}

.purpose-tag.rent {
  background: #e5edf5;
  color: #315776;
}

.purpose-tag.sale {
  background: #f1eee7;
  color: #74613f;
}

.property-date {
  color: var(--muted);
  font-size: 10px;
}

.property-info .property-price {
  color: var(--navy);
  font-size: 13px;
  font-weight: 700;
}

.property-info .lease-duration {
  color: var(--muted);
  font-size: 11px;
}

.property-info .admin-feedback {
  margin-top: 12px;
  padding: 10px 12px;
  background: #fff8eb;
  border-left: 3px solid var(--gold);
  color: #795d30;
  font-size: 11px;
}

.status {
  display: inline-block;
  padding: 7px 11px;
  border-radius: 20px;
  font-size: 10px;
  font-weight: 700;
  background: #f0f0f0;
  color: #555;
  white-space: nowrap;
}

.status.pending-review,
.status.under-review {
  background: #fff3d9;
  color: #946714;
}

.status.approved,
.status.published {
  background: #e5f4e9;
  color: #287542;
}

.status.rejected,
.status.needs-revision {
  background: #fce8e6;
  color: #a33a32;
}

.empty-state {
  text-align: center;
  padding: 45px 15px;
}

.empty-icon {
  font-size: 40px;
  color: var(--gold);
}

.empty-state h3 {
  margin: 12px 0;
  font-family: 'Playfair Display', serif;
  font-size: 22px;
}

.empty-state p {
  color: var(--muted);
  font-size: 12px;
  margin-bottom: 22px;
}

.account-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}

.account-role {
  margin-top: 8px;
  color: #a77a2d !important;
  font-weight: 700;
}

.logout-button {
  padding: 11px 20px;
  background: white;
  border: 1px solid #d9dce0;
  color: var(--navy);
  cursor: pointer;
  border-radius: 4px;
}

@media (max-width: 1000px) {
  .stats-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 850px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 600px) {
  .welcome-section,
  .account-card {
    align-items: flex-start;
    flex-direction: column;
  }

  .stats-grid {
    grid-template-columns: 1fr 1fr;
  }

  .content-card {
    padding: 20px;
  }

  .submission-item {
    align-items: flex-start;
    flex-direction: column;
  }

  .seller-navigation {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .seller-nav-link {
    text-align: center;
    padding: 12px 8px;
  }
}
</style>
