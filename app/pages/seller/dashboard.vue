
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
.seller-dashboard{min-height:80vh;padding:60px 6%;background:#F8FAFC;color:#0F172A}
.seller-dashboard .welcome-section{max-width:1200px;margin:0 auto 28px;display:flex;justify-content:space-between;align-items:end;gap:22px}
.seller-dashboard .eyebrow{color:#D97706;font-size:9px;font-weight:800;letter-spacing:2px}
.seller-dashboard h1{font:500 clamp(32px,4vw,46px)/1.15 'Playfair Display',serif;margin:12px 0}
.seller-dashboard .welcome-section p:last-child{color:#64748B;font-size:12px}
.submit-button{padding:14px 18px;background:#F59E0B;color:#0F172A;font-size:11px;font-weight:800;white-space:nowrap}
.seller-navigation{max-width:1200px;margin:0 auto 25px;display:flex;gap:8px;flex-wrap:wrap;border-bottom:1px solid #E2E8F0;padding-bottom:14px}
.seller-nav-link{padding:10px 14px;color:#475569;font-size:10px;font-weight:700;border:1px solid #E2E8F0;background:white}
.seller-nav-link.active,.seller-nav-link:hover{background:#0F172A;border-color:#0F172A;color:white}
.seller-dashboard .stats-grid{max-width:1200px;margin:0 auto 25px;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:13px}
.seller-dashboard .stat-card{padding:19px;background:white;border:1px solid #E2E8F0;display:flex;flex-direction:column;gap:8px}
.seller-dashboard .stat-label{font-size:10px;color:#64748B}.seller-dashboard .stat-card strong{font:500 31px 'Playfair Display',serif;color:#0F172A}.seller-dashboard .stat-description{font-size:9px;color:#94A3B8}
.content-card{max-width:1200px;margin:0 auto;padding:26px;background:white;border:1px solid #E2E8F0}
.seller-dashboard .section-heading{display:flex;justify-content:space-between;align-items:end;gap:15px;margin-bottom:20px}
.seller-dashboard .section-heading h2{font:500 25px 'Playfair Display',serif;margin:7px 0}
.seller-dashboard .section-heading p:last-child{font-size:11px;color:#64748B}
.view-link{color:#B45309;font-size:10px;font-weight:800}
.submission-list{display:flex;flex-direction:column}
.submission-item{display:flex;justify-content:space-between;align-items:center;gap:20px;padding:17px 0;border-top:1px solid #E2E8F0}
.property-info h3{font:500 17px 'Playfair Display',serif}.property-info p{font-size:10px;color:#64748B;margin-top:5px}
.property-tags{display:flex;align-items:center;gap:10px;margin-top:9px}.purpose-tag{padding:5px 8px;background:#FEF3C7;color:#92400E;font-size:8px;font-weight:800}.purpose-tag.rent{background:#DBEAFE;color:#1D4ED8}.property-date{font-size:9px;color:#94A3B8}
.status{padding:7px 10px;background:#FEF3C7;color:#92400E;font-size:9px;font-weight:800;white-space:nowrap}.status.published{background:#DCFCE7;color:#166534}.status.approved{background:#DBEAFE;color:#1D4ED8}.status.rejected,.status.needs-revision{background:#FEE2E2;color:#991B1B}
@media(max-width:850px){.seller-dashboard .stats-grid{grid-template-columns:repeat(2,1fr)}}@media(max-width:600px){.seller-dashboard{padding:40px 5%}.seller-dashboard .welcome-section{align-items:flex-start;flex-direction:column}.seller-dashboard .stats-grid{grid-template-columns:1fr 1fr}.content-card{padding:18px}.submission-item{align-items:flex-start;flex-direction:column}}
</style>
