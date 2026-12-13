
<script setup>
definePageMeta({
  middleware: ['auth', 'role'],
  role: 'Admin'
})

const { account, updateInquiryStatus } = useDemoAccount()

const inquiries = computed(() =>
  [...account.value.inquiries].sort(
    (a, b) => new Date(b.date) - new Date(a.date)
  )
)

const selectedInquiry = ref(null)

const statusOptions = [
  'Pending',
  'Reviewed',
  'Contacted',
  'Resolved'
]

const pendingCount = computed(() =>
  inquiries.value.filter(item => item.status === 'Pending').length
)

const reviewedCount = computed(() =>
  inquiries.value.filter(item => item.status === 'Reviewed').length
)

const contactedCount = computed(() =>
  inquiries.value.filter(item => item.status === 'Contacted').length
)

const resolvedCount = computed(() =>
  inquiries.value.filter(item => item.status === 'Resolved').length
)

function changeStatus(inquiry, status) {
  updateInquiryStatus(inquiry.id, status)

  selectedInquiry.value = {
    ...inquiry,
    status
  }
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
              v-for="status in statusOptions"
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
.inquiries-page {
  min-height: 80vh;
  background: var(--cream);
  padding: 60px 6%;
}

.page-heading,
.stats-grid,
.inquiries-section {
  max-width: 1200px;
  margin-left: auto;
  margin-right: auto;
}

.eyebrow {
  color: #F59E0B;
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

.admin-navigation {
  max-width: 1200px;
  margin: 28px auto 0;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.admin-nav-link {
  text-decoration: none;
  color: var(--navy);
  background: white;
  border: 1px solid #E2E8F0;
  border-radius: 5px;
  padding: 11px 16px;
  font-size: 12px;
  transition: 0.2s ease;
}

.admin-nav-link:hover,
.admin-nav-link.active {
  background: var(--navy);
  color: white;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 15px;
  margin-top: 35px;
}

.stat-card {
  background: white;
  border: 1px solid #E2E8F0;
  border-radius: 8px;
  padding: 22px;
}

.stat-card span {
  display: block;
  color: var(--muted);
  font-size: 12px;
}

.stat-card strong {
  display: block;
  color: var(--navy);
  font: 30px 'Playfair Display', serif;
  margin-top: 10px;
}

.inquiries-section {
  background: white;
  border: 1px solid #E2E8F0;
  border-radius: 9px;
  margin-top: 30px;
  overflow: hidden;
}

.section-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px;
  border-bottom: 1px solid #eee;
}

.section-heading h2 {
  color: var(--navy);
  font: 24px 'Playfair Display', serif;
}

.section-heading span {
  color: var(--muted);
  font-size: 12px;
}

.table-wrapper {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
  min-width: 750px;
}

th {
  background: #f8f6f1;
  color: var(--muted);
  font-size: 10px;
  letter-spacing: 1px;
  text-transform: uppercase;
}

th,
td {
  padding: 17px 20px;
  border-bottom: 1px solid #eee;
  font-size: 12px;
}

td {
  color: var(--muted);
}

td strong,
td small {
  display: block;
}

td strong {
  color: var(--navy);
  margin-bottom: 5px;
}

td small {
  font-size: 10px;
  overflow-wrap: anywhere;
}

.status {
  display: inline-block;
  padding: 7px 11px;
  border-radius: 20px;
  font-size: 10px;
  font-weight: 700;
  background: #fff3d9;
  color: #946200;
}

.reviewed {
  background: #e8f1ff;
  color: #245a9b;
}

.contacted {
  background: #f2eaff;
  color: #7040a5;
}

.resolved {
  background: #e7f5e9;
  color: #26713b;
}

.view-button,
.done-button {
  border: none;
  cursor: pointer;
  background: var(--navy);
  color: white;
  padding: 9px 15px;
  border-radius: 4px;
  font-size: 11px;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
}

.empty-state h3 {
  color: var(--navy);
  font: 24px 'Playfair Display', serif;
}

.empty-state p {
  color: var(--muted);
  font-size: 13px;
  margin-top: 10px;
}

.modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 1000;
  background: rgba(10, 20, 35, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.review-modal {
  position: relative;
  background: white;
  width: 100%;
  max-width: 550px;
  padding: 35px;
  border-radius: 9px;
  max-height: 90vh;
  overflow-y: auto;
}

.review-modal h2 {
  color: var(--navy);
  font: 28px 'Playfair Display', serif;
  margin: 12px 0 25px;
}

.close-button {
  position: absolute;
  right: 20px;
  top: 15px;
  background: none;
  border: none;
  font-size: 27px;
  color: var(--muted);
  cursor: pointer;
}

.detail-list {
  display: grid;
  gap: 15px;
}

.detail-list div {
  display: grid;
  gap: 5px;
}

.detail-list span {
  color: var(--muted);
  font-size: 11px;
}

.detail-list strong {
  color: var(--navy);
  font-size: 13px;
  overflow-wrap: anywhere;
}

.message-box {
  background: #f8f6f1;
  padding: 18px;
  margin-top: 25px;
  border-left: 3px solid var(--gold);
}

.message-box strong {
  color: var(--navy);
  font-size: 12px;
}

.message-box p {
  color: var(--muted);
  font-size: 13px;
  line-height: 1.7;
  margin-top: 10px;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.status-control {
  margin-top: 25px;
}

.status-control label {
  display: block;
  color: var(--navy);
  font-size: 12px;
  font-weight: 700;
  margin-bottom: 9px;
}

.status-control select {
  width: 100%;
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 5px;
  background: white;
  color: var(--navy);
}

.done-button {
  width: 100%;
  margin-top: 20px;
  padding: 13px;
}

@media (max-width: 900px) {
  .stats-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 600px) {
  .inquiries-page {
    padding: 40px 16px;
  }

  .page-heading h1 {
    font-size: 32px;
  }

  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .admin-navigation {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .admin-nav-link {
    text-align: center;
    padding: 12px 8px;
  }

  .review-modal {
    padding: 25px 20px;
  }
}
</style>
