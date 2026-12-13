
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
      'Your property has been published on Prima Estate and is now available to visitors.',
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
.submissions-page {
  min-height: 75vh;
  background: var(--cream);
  padding: 65px 6%;
}

.page-heading {
  max-width: 1100px;
  margin: 0 auto 35px;
}

.eyebrow {
  color: #b78631;
  font-size: 11px;
  letter-spacing: 2px;
  font-weight: 700;
}

.page-heading h1 {
  font: 42px 'Playfair Display', serif;
  color: var(--navy);
  margin: 12px 0;
}

.page-heading p:last-child {
  color: var(--muted);
  font-size: 14px;
}

.submission-list {
  max-width: 1100px;
  margin: auto;
  display: grid;
  gap: 20px;
}

.submission-card {
  background: white;
  padding: 28px;
  border: 1px solid #e9e5dd;
  border-radius: 9px;
}

.card-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 20px;
}

.property-type {
  color: #b78631;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1.5px;
  text-transform: uppercase;
}

.card-top h2 {
  color: var(--navy);
  font: 25px 'Playfair Display', serif;
  margin: 8px 0;
}

.address {
  color: var(--muted);
  font-size: 12px;
  margin-bottom: 12px;
}

.purpose-tag {
  display: inline-block;
  padding: 6px 11px;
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

.status {
  padding: 8px 12px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 700;
  white-space: nowrap;
}

.pending-review {
  background: #fff3d9;
  color: #946200;
}

.under-review {
  background: #e8f1ff;
  color: #245a9b;
}

.approved,
.published {
  background: #e7f5e9;
  color: #26713b;
}

.rejected {
  background: #ffebeb;
  color: #a12a2a;
}

.needs-revision {
  background: #f2eaff;
  color: #7040a5;
}

.property-info {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 22px;
  padding: 20px 0;
  margin-top: 18px;
  border-top: 1px solid #eee;
  border-bottom: 1px solid #eee;
  color: var(--muted);
  font-size: 12px;
}

.property-info strong {
  display: block;
  color: var(--navy);
  font-size: 16px;
}

.property-info small {
  display: block;
  margin-top: 4px;
  color: var(--muted);
  font-size: 10px;
}

.lease-info {
  margin-top: 15px;
  color: var(--muted);
  font-size: 12px;
}

.lease-info strong {
  color: var(--navy);
}

.submission-details {
  display: grid;
  gap: 8px;
  margin-top: 18px;
  color: var(--muted);
  font-size: 12px;
}

.submission-details strong {
  color: var(--navy);
}

.status-note,
.feedback-note {
  padding: 15px;
  margin-top: 20px;
}

.status-note {
  background: #f8f6f1;
  border-left: 3px solid var(--gold);
}

.feedback-note {
  background: #fff8eb;
  border-left: 3px solid #b78631;
}

.status-note strong,
.feedback-note strong {
  color: var(--navy);
  font-size: 12px;
}

.status-note p,
.feedback-note p {
  color: var(--muted);
  font-size: 12px;
  line-height: 1.6;
  margin-top: 6px;
}

.empty-state {
  max-width: 600px;
  margin: 70px auto;
  padding: 45px 25px;
  text-align: center;
  background: white;
  border-radius: 9px;
}

.empty-state h2 {
  font: 27px 'Playfair Display', serif;
  color: var(--navy);
}

.empty-state p {
  color: var(--muted);
  font-size: 13px;
  margin: 12px 0 20px;
}

.empty-state a {
  color: #a7792c;
  font-weight: 700;
  font-size: 13px;
}

@media (max-width: 600px) {
  .submissions-page {
    padding: 40px 16px;
  }

  .page-heading h1 {
    font-size: 32px;
  }

  .card-top {
    flex-direction: column;
  }

  .submission-card {
    padding: 20px;
  }

  .property-info {
    gap: 14px;
  }
}
</style>
