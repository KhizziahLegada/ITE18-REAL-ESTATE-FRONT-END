
<script setup>
definePageMeta({
  middleware: ['auth', 'role'],
  role: 'Seller'
})

const { submissions } = usePropertySubmissions()
const { user } = useAuth()

const mySubmissions = computed(() =>
  submissions.value
    .filter(item => item.userId === user.value?.id)
    .sort((a, b) => new Date(b.date) - new Date(a.date))
)

function statusClass(status) {
  return (status || '').toLowerCase().replaceAll(' ', '-')
}

function listingPurpose(item) {
  return item.listingPurpose === 'Rent' ? 'Rent' : 'Sale'
}

const formatPrice = price =>
  new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    maximumFractionDigits: 0
  }).format(Number(price || 0))

function formatDate(date) {
  return date
    ? new Date(date).toLocaleDateString('en-PH', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    : '—'
}

function statusMessage(status) {
  const messages = {
    'Pending Review':
      'Your property has been received and is waiting for an administrator to review it.',
    'Under Review':
      'An administrator is currently reviewing your property submission.',
    'Approved':
      'Your property has been approved and is eligible for publication.',
    'Published':
      'Your property has been published on Atelier Estate and is now available to visitors.',
    'Rejected':
      'Your submission was not approved. Please check the administrator feedback below.',
    'Needs Revision':
      'Your submission requires changes. Please review the administrator feedback below.'
  }

  return messages[status] || 'Your submission is being processed.'
}
</script>

<template>
  <main class="submissions-page">
    <div class="page-heading">
      <NuxtLink to="/seller/dashboard" class="back-link">← Back to Dashboard</NuxtLink>
      <p class="eyebrow">MY ACCOUNT</p>
      <h1>My Property Submissions</h1>
      <p>Track your submitted properties and review their latest status.</p>
    </div>

    <div v-if="mySubmissions.length" class="submission-list">
      <article
        v-for="item in mySubmissions"
        :key="item.id"
        class="submission-card"
      >
        <div class="card-top">
          <div>
            <span class="property-type">{{ item.type }}</span>
            <h2>{{ item.title }}</h2>
            <p class="address">{{ item.address }}</p>

            <span
              class="purpose-tag"
              :class="listingPurpose(item).toLowerCase()"
            >
              For {{ listingPurpose(item) }}
            </span>
          </div>

          <span class="status" :class="statusClass(item.status)">
            {{ item.status || 'Pending Review' }}
          </span>
        </div>

        <div class="property-info">
          <div>
            <strong>{{ formatPrice(item.price) }}</strong>
            <small v-if="listingPurpose(item) === 'Rent'">Per month</small>
          </div>

          <span>{{ item.bedrooms || '—' }} Bedrooms</span>
          <span>{{ item.bathrooms || '—' }} Bathrooms</span>
          <span>{{ item.area || '—' }} sqm</span>
        </div>

        <div
          v-if="listingPurpose(item) === 'Rent'"
          class="lease-info"
        >
          <strong>Lease Duration:</strong>
          {{ item.leaseDuration || 'Not specified' }}
        </div>

        <div class="submission-details">
          <p>
            <strong>Submitted:</strong>
            {{ formatDate(item.date) }}
          </p>

          <p v-if="item.reviewedAt">
            <strong>Last Reviewed:</strong>
            {{ formatDate(item.reviewedAt) }}
          </p>

          <p v-if="item.publishedAt">
            <strong>Published:</strong>
            {{ formatDate(item.publishedAt) }}
          </p>

          <p>
            <strong>Contact:</strong>
            {{ item.contactEmail || '—' }}
          </p>

          <p>
            <strong>Photos:</strong>
            {{ item.photoNames?.length || 0 }} uploaded
          </p>
        </div>

        <div class="status-note">
          <strong>Submission Update</strong>
          <p>{{ statusMessage(item.status) }}</p>
        </div>

        <div v-if="item.adminFeedback" class="feedback-note">
          <strong>Administrator Feedback</strong>
          <p>{{ item.adminFeedback }}</p>
        </div>
      </article>
    </div>

    <div v-else class="empty-state">
      <h2>No property submissions yet</h2>
      <p>Properties you submit for listing will appear here.</p>
      <NuxtLink to="/sell">Submit a Property →</NuxtLink>
    </div>
  </main>
</template>

<style scoped>
.submissions-page{min-height:80vh;padding:60px 6%;background:#F8FAFC;color:#0F172A}
.back-link{display:inline-block;margin-bottom:18px;color:#B45309;font-size:10px;font-weight:800}.back-link:hover{color:#92400E}
.page-heading{max-width:1100px;margin:0 auto 28px;padding-bottom:24px;border-bottom:1px solid #E2E8F0}.eyebrow{color:#D97706;font-size:9px;font-weight:800;letter-spacing:2px}
.page-heading h1{font:500 clamp(32px,4vw,44px) 'Playfair Display',serif;margin:12px 0}.page-heading>p:last-child{font-size:12px;color:#64748B}
.submission-list{max-width:1100px;margin:auto;display:grid;gap:16px}.submission-card{padding:24px;background:white;border:1px solid #E2E8F0}
.card-top{display:flex;justify-content:space-between;align-items:flex-start;gap:20px}.property-type{font-size:8px;font-weight:800;letter-spacing:1px;color:#D97706}.card-top h2{font:500 22px 'Playfair Display',serif;margin:8px 0}.address{font-size:10px;color:#64748B}
.purpose-tag{display:inline-block;margin-top:10px;padding:5px 8px;background:#FEF3C7;color:#92400E;font-size:8px;font-weight:800}.purpose-tag.rent{background:#DBEAFE;color:#1D4ED8}
.status{padding:7px 10px;background:#FEF3C7;color:#92400E;font-size:8px;font-weight:800;white-space:nowrap}.status.published{background:#DCFCE7;color:#166534}.status.approved{background:#DBEAFE;color:#1D4ED8}.status.rejected,.status.needs-revision{background:#FEE2E2;color:#991B1B}
.property-info{display:flex;gap:22px;align-items:center;flex-wrap:wrap;margin-top:19px;padding:16px 0;border-top:1px solid #E2E8F0;border-bottom:1px solid #E2E8F0;color:#64748B;font-size:10px}.property-info strong{display:block;color:#0F172A;font-size:13px}.property-info small{display:block;margin-top:3px;color:#94A3B8;font-size:8px}
.lease-info{padding:12px 0;color:#64748B;font-size:10px}.lease-info strong{color:#334155}
.submission-details{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px 20px;padding:15px 0}.submission-details p{font-size:10px;color:#64748B}.submission-details strong{color:#334155}
.status-note,.feedback-note{padding:14px 16px;background:#F8FAFC;border-left:3px solid #F59E0B;margin-top:10px}.status-note strong,.feedback-note strong{font-size:10px}.status-note p,.feedback-note p{font-size:10px;color:#64748B;line-height:1.7;margin-top:5px}.feedback-note{background:#FFFBEB;border-left-color:#D97706}
.empty-state{max-width:1100px;margin:auto;padding:55px 20px;background:white;border:1px solid #E2E8F0;text-align:center}.empty-state h2{font:500 24px 'Playfair Display',serif}.empty-state p{margin:9px;color:#64748B;font-size:11px}.empty-state a{display:inline-block;margin-top:14px;color:#B45309;font-size:10px;font-weight:800}
@media(max-width:600px){.submissions-page{padding:40px 5%}.submission-card{padding:18px}.card-top{flex-direction:column}.submission-details{grid-template-columns:1fr}.property-info{gap:12px}}
</style>
