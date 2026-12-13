
<script setup>
definePageMeta({
  middleware: ['auth', 'role'],
  role: 'Customer'
})

const { user, logout } = useAuth()
const { account } = useDemoAccount()

const myInquiries = computed(() =>
  account.value.inquiries.filter(
    inquiry => inquiry.userId === user.value?.id
  )
)

const favoriteCount = computed(() => account.value.favorites.length)
const inquiryCount = computed(() => myInquiries.value.length)

const recentInquiries = computed(() =>
  [...myInquiries.value]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 3)
)

const firstName = computed(() => user.value?.firstName || 'Customer')

const initials = computed(() => {
  const first = user.value?.firstName?.[0] || 'C'
  const last = user.value?.lastName?.[0] || ''
  return `${first}${last}`.toUpperCase()
})

function formatDate(date) {
  return new Date(date).toLocaleDateString('en-PH', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

function statusClass(status) {
  return (status || 'Pending').toLowerCase()
}
</script>

<template>
  <section class="dashboard-page">
    <div class="welcome-section">
      <div>
        <p class="eyebrow">CUSTOMER PORTAL</p>
        <h1>Welcome back, {{ firstName }}.</h1>
        <p class="welcome-description">
          Your property journey, all in one place.
        </p>
      </div>

      <NuxtLink to="/buy" class="explore-button">
        Explore Properties <span>↗</span>
      </NuxtLink>
    </div>

    <div class="account-card">
      <div class="account-avatar">{{ initials }}</div>

      <div class="account-info">
        <span class="account-label">SIGNED IN AS</span>
        <h2>{{ user?.firstName }} {{ user?.lastName }}</h2>
        <p>{{ user?.email }}</p>
      </div>

      <span class="role-label">CUSTOMER</span>
    </div>

    <div class="section-label">
      <span>YOUR ACTIVITY</span>
      <div></div>
    </div>

    <div class="dashboard-stats">
      <NuxtLink to="/favorites" class="stat-card">
        <div class="stat-top">
          <span>Saved Properties</span>
          <span class="stat-icon">♡</span>
        </div>
        <strong>{{ favoriteCount }}</strong>
        <small>View your collection →</small>
      </NuxtLink>

      <NuxtLink to="/inquiries" class="stat-card">
        <div class="stat-top">
          <span>Property Inquiries</span>
          <span class="stat-icon">↗</span>
        </div>
        <strong>{{ inquiryCount }}</strong>
        <small>Track your requests →</small>
      </NuxtLink>
    </div>

    <div class="dashboard-section">
      <div class="section-heading">
        <div>
          <p class="eyebrow">STAY UPDATED</p>
          <h2>Recent Inquiries</h2>
        </div>

        <NuxtLink to="/inquiries" class="view-all">
          View all inquiries →
        </NuxtLink>
      </div>

      <div v-if="recentInquiries.length" class="inquiry-list">
        <article
          v-for="inquiry in recentInquiries"
          :key="inquiry.id"
          class="inquiry-row"
        >
          <div class="inquiry-info">
            <h3>{{ inquiry.propertyTitle }}</h3>
            <p>Submitted {{ formatDate(inquiry.date) }}</p>
          </div>

          <span
            class="status"
            :class="statusClass(inquiry.status)"
          >
            {{ inquiry.status || 'Pending' }}
          </span>
        </article>
      </div>

      <div v-else class="empty-state">
        <span class="empty-icon">⌂</span>
        <h3>Your property journey starts here.</h3>
        <p>You haven't submitted any property inquiries yet.</p>
        <NuxtLink to="/buy">Discover Properties →</NuxtLink>
      </div>
    </div>

    <div class="quick-links">
      <div>
        <p class="eyebrow">QUICK ACCESS</p>
        <h2>Manage Your Account</h2>
      </div>

      <div class="quick-link-list">
        <NuxtLink to="/favorites">
          <span>My Favorites</span>
          <span>→</span>
        </NuxtLink>

        <NuxtLink to="/inquiries">
          <span>Inquiry History</span>
          <span>→</span>
        </NuxtLink>

        <NuxtLink to="/sell">
          <span>Request a Property Valuation</span>
          <span>→</span>
        </NuxtLink>
      </div>
    </div>

    <div class="dashboard-footer">
      <p>Prima Estate · Your trusted property partner.</p>
      <button @click="logout">Sign Out</button>
    </div>
  </section>
</template>

<style scoped>
.dashboard-page {
  max-width: 1150px;
  min-height: 75vh;
  margin: auto;
  padding: 70px 6%;
  color: #0F172A;
}

.welcome-section {
  display: flex;
  justify-content: space-between;
  align-items: end;
  gap: 25px;
  margin-bottom: 35px;
}

.eyebrow {
  color: #F59E0B;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 2.5px;
}

.welcome-section h1 {
  margin: 12px 0;
  font: 38px 'Playfair Display', serif;
}

.welcome-description {
  color: #64748B;
  font-size: 14px;
}

.explore-button {
  padding: 14px 20px;
  background: #0F172A;
  color: white;
  font-size: 12px;
  white-space: nowrap;
}

.explore-button span {
  margin-left: 12px;
  color: #d7aa61;
}

.account-card {
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 27px;
  background: #f5f1e9;
  border: 1px solid #e9e1d4;
}

.account-avatar {
  width: 58px;
  height: 58px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: #0F172A;
  color: #e1b66e;
  font: 21px 'Playfair Display', serif;
}

.account-info {
  flex: 1;
}

.account-label {
  color: #F59E0B;
  font-size: 9px;
  letter-spacing: 2px;
  font-weight: 700;
}

.account-info h2 {
  margin-top: 5px;
  font: 21px 'Playfair Display', serif;
}

.account-info p {
  margin-top: 4px;
  color: #64748B;
  font-size: 12px;
}

.role-label {
  padding: 7px 12px;
  border: 1px solid #d5c6ad;
  color: #8d6a35;
  font-size: 9px;
  letter-spacing: 1.5px;
}

.section-label {
  display: flex;
  align-items: center;
  gap: 18px;
  margin: 45px 0 18px;
  color: #F59E0B;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 2px;
}

.section-label div {
  height: 1px;
  flex: 1;
  background: #e8e5df;
}

.dashboard-stats {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
}

.stat-card {
  padding: 25px;
  background: white;
  border: 1px solid #eae8e2;
  transition: border-color 0.2s, transform 0.2s;
}

.stat-card:hover {
  border-color: #F59E0B;
  transform: translateY(-3px);
}

.stat-top {
  display: flex;
  justify-content: space-between;
  color: #64748B;
  font-size: 13px;
}

.stat-icon {
  color: #F59E0B;
  font-size: 22px;
}

.stat-card strong {
  display: block;
  margin: 17px 0 10px;
  font: 36px 'Playfair Display', serif;
}

.stat-card small {
  color: #F59E0B;
  font-size: 11px;
}

.dashboard-section {
  margin-top: 55px;
}

.section-heading {
  display: flex;
  justify-content: space-between;
  align-items: end;
  gap: 15px;
  margin-bottom: 20px;
}

.section-heading h2,
.quick-links h2 {
  margin-top: 8px;
  font: 27px 'Playfair Display', serif;
}

.view-all {
  color: #F59E0B;
  font-size: 12px;
}

.inquiry-list {
  padding: 8px 25px;
  background: white;
  border: 1px solid #eae8e2;
}

.inquiry-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
  padding: 20px 0;
  border-bottom: 1px solid #eeeae3;
}

.inquiry-row:last-child {
  border-bottom: 0;
}

.inquiry-info h3 {
  font-size: 14px;
  font-weight: 600;
}

.inquiry-info p {
  margin-top: 7px;
  color: #8a929d;
  font-size: 11px;
}

.status {
  padding: 7px 12px;
  border-radius: 2px;
  background: #fff4df;
  color: #95691e;
  font-size: 10px;
  white-space: nowrap;
}

.status.reviewed {
  background: #e8f1ff;
  color: #245a9b;
}

.status.contacted {
  background: #f2eaff;
  color: #7040a5;
}

.status.resolved {
  background: #e7f5e9;
  color: #26713b;
}

.empty-state {
  padding: 45px 20px;
  text-align: center;
  border: 1px solid #eae8e2;
}

.empty-icon {
  color: #F59E0B;
  font-size: 30px;
}

.empty-state h3 {
  margin: 12px 0;
  font: 21px 'Playfair Display', serif;
}

.empty-state p {
  margin-bottom: 15px;
  color: #64748B;
  font-size: 12px;
}

.empty-state a {
  color: #F59E0B;
  font-size: 12px;
}

.quick-links {
  display: grid;
  grid-template-columns: 1fr 1.3fr;
  gap: 35px;
  margin-top: 55px;
  padding: 30px;
  background: #f5f1e9;
}

.quick-link-list a {
  display: flex;
  justify-content: space-between;
  padding: 14px 0;
  border-bottom: 1px solid #e4ddd1;
  color: #0F172A;
  font-size: 12px;
}

.quick-link-list a span:last-child {
  color: #F59E0B;
}

.dashboard-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
  margin-top: 45px;
  padding-top: 20px;
  border-top: 1px solid #eae8e2;
}

.dashboard-footer p {
  color: #8a929d;
  font-size: 11px;
}

.dashboard-footer button {
  color: #F59E0B;
  font-size: 12px;
}

@media (max-width: 650px) {
  .dashboard-page {
    padding: 45px 5%;
  }

  .welcome-section {
    align-items: start;
    flex-direction: column;
  }

  .welcome-section h1 {
    font-size: 30px;
  }

  .dashboard-stats {
    grid-template-columns: 1fr;
  }

  .quick-links {
    grid-template-columns: 1fr;
    gap: 20px;
  }

  .role-label {
    display: none;
  }

  .section-heading {
    align-items: start;
    flex-direction: column;
  }
}
</style>
