<script setup>
const menuOpen = ref(false)
const accountOpen = ref(false)
const { user, isLoggedIn, logout } = useAuth()

const accountLinks = computed(() => {
  switch (user.value?.roleName) {
    case 'Admin':
      return [
        { label: 'Admin Dashboard', to: '/admin' },
        { label: 'Inquiry Management', to: '/admin/inquiries' }
      ]
    case 'Seller':
      return [
        { label: 'Sell a Property', to: '/sell' },
        { label: 'My Property Submissions', to: '/submissions' }
      ]
    case 'Agent':
      return [{ label: 'Agent Dashboard', to: '/agent' }]
    default:
      return [
        { label: 'Customer Dashboard', to: '/dashboard' },
        { label: 'Saved Properties', to: '/favorites' },
        { label: 'My Inquiries', to: '/inquiries' },
        { label: 'Property Valuation', to: '/sell' }
      ]
  }
})

function closeMenus() {
  menuOpen.value = false
  accountOpen.value = false
}
function handleLogout() {
  closeMenus()
  logout()
}
</script>

<template>
  <header class="navbar">
    <NuxtLink to="/" class="brand" aria-label="Prima Estate home" @click="closeMenus">
      <span class="brand-name">PRIMA<span>.</span></span>
      <span class="brand-subtitle">ESTATE & PROPERTY</span>
    </NuxtLink>

    <button
      class="menu-toggle"
      @click="menuOpen = !menuOpen"
      :aria-expanded="menuOpen"
      aria-label="Toggle navigation"
    >
      <span>{{ menuOpen ? 'CLOSE' : 'MENU' }}</span>
      <span class="menu-icon"><i></i><i></i></span>
    </button>

    <nav class="nav-links" :class="{ 'nav-open': menuOpen }" aria-label="Main navigation">
      <NuxtLink to="/" @click="closeMenus">Home</NuxtLink>
      <NuxtLink to="/buy" @click="closeMenus">Buy</NuxtLink>
      <NuxtLink to="/rent" @click="closeMenus">Rent</NuxtLink>
      <NuxtLink to="/sell" @click="closeMenus">Sell</NuxtLink>
      <NuxtLink to="/agents" @click="closeMenus">Our Agents</NuxtLink>
    </nav>

    <div class="nav-right" :class="{ 'nav-right-open': menuOpen }">
      <div v-if="!isLoggedIn" class="guest-actions">
        <NuxtLink to="/login" class="sign-in" @click="closeMenus">Sign In</NuxtLink>
        <NuxtLink to="/register" class="get-started" @click="closeMenus">Get Started <span>↗</span></NuxtLink>
      </div>

      <div v-else class="account-wrapper">
        <button class="account-button" @click="accountOpen = !accountOpen" :aria-expanded="accountOpen">
          <span class="account-avatar">{{ user?.firstName?.charAt(0)?.toUpperCase() || 'U' }}</span>
          <span class="account-label">
            <small>{{ user?.roleName || 'MY ACCOUNT' }}</small>
            <strong>{{ user?.firstName || 'Account' }}</strong>
          </span>
          <span class="arrow">{{ accountOpen ? '−' : '⌄' }}</span>
        </button>

        <div v-if="accountOpen" class="account-dropdown">
          <div class="dropdown-heading">
            <small>YOUR ACCOUNT</small>
            <strong>{{ user?.firstName }} {{ user?.lastName }}</strong>
          </div>
          <NuxtLink v-if="user?.roleName === 'Seller'" to="/seller/dashboard" @click="closeMenus">Seller Dashboard</NuxtLink>
          <NuxtLink v-for="link in accountLinks" :key="link.to" :to="link.to" @click="closeMenus">{{ link.label }}</NuxtLink>
          <NuxtLink to="/profile" @click="closeMenus">My Profile</NuxtLink>
          <div class="dropdown-divider"></div>
          <button class="logout-button" @click="handleLogout">Sign Out</button>
        </div>
      </div>
    </div>
  </header>
</template>

<style scoped>
.navbar {
  min-height: 82px; width: 100%; padding: 0 6.5%;
  display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 28px;
  position: sticky; top: 0; z-index: 100;
  background: rgba(255,255,255,.97); backdrop-filter: blur(14px);
  border-bottom: 1px solid #E8EDF3; box-shadow: 0 4px 22px rgba(15,23,42,.045);
}
.brand { justify-self: start; display: flex; flex-direction: column; gap: 5px; line-height: 1; }
.brand-name { color: #0F172A; font-family: 'Playfair Display',serif; font-size: 28px; font-weight: 700; letter-spacing: 1px; }
.brand-name span { color: #F59E0B; }
.brand-subtitle { color: #64748B; font-size: 8px; font-weight: 700; letter-spacing: 3px; }
.nav-links { display: flex; align-items: center; justify-content: center; gap: clamp(18px,2.4vw,34px); }
.nav-links a { position: relative; padding: 12px 0; color: #475569; font-size: 12px; font-weight: 600; white-space: nowrap; transition: color .2s; }
.nav-links a::after { content:''; position:absolute; left:0; bottom:5px; width:0; height:2px; background:#F59E0B; transition:width .2s; }
.nav-links a:hover, .nav-links a.router-link-active { color:#0F172A; }
.nav-links a:hover::after, .nav-links a.router-link-active::after { width:100%; }
.nav-right { justify-self:end; }
.guest-actions { display:flex; align-items:center; gap:21px; }
.sign-in { color:#0F172A; font-size:12px; font-weight:700; }
.get-started { display:inline-flex; align-items:center; gap:12px; padding:13px 18px; border-radius:4px; background:#F59E0B; color:#0F172A; font-size:11px; font-weight:800; transition:background .2s,transform .2s; }
.get-started:hover { background:#FBBF24; transform:translateY(-1px); }
.get-started span { font-size:15px; }
.account-wrapper { position:relative; }
.account-button { display:flex; align-items:center; gap:10px; padding:7px 11px; background:#F8FAFC; border:1px solid #E2E8F0; border-radius:5px; text-align:left; }
.account-avatar { width:35px; height:35px; display:grid; place-items:center; flex-shrink:0; border-radius:50%; background:#0F172A; color:white; font-family:'Playfair Display',serif; font-size:15px; }
.account-label { display:flex; flex-direction:column; gap:3px; }
.account-label small { color:#64748B; font-size:8px; font-weight:700; letter-spacing:1px; text-transform:uppercase; }
.account-label strong { color:#0F172A; font-size:12px; }
.arrow { color:#B66B00; font-size:17px; margin-left:4px; }
.account-dropdown { position:absolute; top:calc(100% + 13px); right:0; width:250px; padding:10px 0; background:white; border:1px solid #E2E8F0; border-radius:6px; box-shadow:0 18px 45px rgba(15,23,42,.15); }
.dropdown-heading { display:flex; flex-direction:column; gap:6px; padding:13px 19px 17px; }
.dropdown-heading small { color:#B66B00; font-size:9px; font-weight:800; letter-spacing:1.4px; }
.dropdown-heading strong { color:#0F172A; font-family:'Playfair Display',serif; font-size:17px; }
.account-dropdown a { display:block; padding:11px 19px; color:#475569; font-size:12px; transition:background .2s,color .2s; }
.account-dropdown a:hover { background:#F8FAFC; color:#0F172A; }
.dropdown-divider { height:1px; background:#E2E8F0; margin:8px 0; }
.logout-button { width:100%; padding:11px 19px; border:0; background:transparent; color:#B45309; text-align:left; font-size:12px; font-weight:700; }
.logout-button:hover { background:#FFF7ED; }
.menu-toggle { display:none; }
@media(max-width:1050px) {
  .navbar { padding:0 4%; gap:18px; }
  .nav-links { gap:17px; }
  .nav-links a { font-size:11px; }
  .guest-actions { gap:13px; }
}
@media(max-width:820px) {
  .navbar { min-height:74px; display:flex; justify-content:space-between; flex-wrap:wrap; padding:0 5%; }
  .menu-toggle { display:flex; align-items:center; gap:10px; border:0; background:transparent; color:#0F172A; font-size:10px; font-weight:800; letter-spacing:1.3px; }
  .menu-icon { display:flex; flex-direction:column; gap:5px; }
  .menu-icon i { width:20px; height:2px; background:#F59E0B; }
  .nav-links { display:none; position:absolute; top:100%; left:0; right:0; padding:12px 6% 18px; background:white; border-top:1px solid #E2E8F0; box-shadow:0 16px 25px rgba(15,23,42,.08); flex-direction:column; align-items:stretch; gap:0; }
  .nav-links.nav-open { display:flex; }
  .nav-links a { padding:14px 0; border-bottom:1px solid #F1F5F9; font-size:13px; }
  .nav-links a::after { display:none; }
  .nav-right { display:none; position:absolute; top:calc(100% + 265px); left:0; right:0; padding:16px 6% 22px; background:white; border-top:1px solid #E2E8F0; }
  .nav-right.nav-right-open { display:block; }
  .guest-actions { align-items:stretch; flex-direction:column; gap:12px; }
  .sign-in,.get-started { justify-content:center; text-align:center; padding:13px; }
  .account-button { width:100%; }
  .account-dropdown { position:static; width:100%; margin-top:9px; box-shadow:none; }
}
</style>