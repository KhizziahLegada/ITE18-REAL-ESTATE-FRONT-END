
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
      return [
        { label: 'Agent Dashboard', to: '/agent' }
      ]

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
    <NuxtLink to="/" class="brand" @click="closeMenus">
      <span class="brand-name">PRIMA<span>.</span></span>
      <span class="brand-subtitle">ESTATE & PROPERTY</span>
    </NuxtLink>

    <button
      class="menu-toggle"
      @click="menuOpen = !menuOpen"
      :aria-expanded="menuOpen"
      aria-label="Toggle navigation"
    >
      {{ menuOpen ? 'CLOSE' : 'MENU' }}
      <span class="menu-icon">
        <i></i>
        <i></i>
      </span>
    </button>

    <nav class="nav-links" :class="{ 'nav-open': menuOpen }">
      <NuxtLink to="/" @click="closeMenus">Home</NuxtLink>
      <NuxtLink to="/buy" @click="closeMenus">Buy</NuxtLink>
      <NuxtLink to="/rent" @click="closeMenus">Rent</NuxtLink>
      <NuxtLink to="/sell" @click="closeMenus">Sell</NuxtLink>
      <NuxtLink to="/agents" @click="closeMenus">Our Agents</NuxtLink>
    </nav>

    <div class="nav-right">
      <div v-if="!isLoggedIn" class="guest-actions">
        <NuxtLink to="/login" class="sign-in" @click="closeMenus">
          Sign In
        </NuxtLink>

        <NuxtLink to="/register" class="get-started" @click="closeMenus">
          Get Started
        </NuxtLink>
      </div>

      <div v-else class="account-wrapper">
        <button
          class="account-button"
          @click="accountOpen = !accountOpen"
          :aria-expanded="accountOpen"
        >
          <span class="account-avatar">
            {{ user?.firstName?.charAt(0)?.toUpperCase() || 'U' }}
          </span>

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

          <NuxtLink
            v-if="user?.roleName === 'Seller'"
            to="/seller/dashboard"
            @click="closeMenus"
          >
            Seller Dashboard
          </NuxtLink>

          <NuxtLink
            v-for="link in accountLinks"
            :key="link.to"
            :to="link.to"
            @click="closeMenus"
          >
            {{ link.label }}
          </NuxtLink>

          <NuxtLink to="/profile" @click="closeMenus">My Profile</NuxtLink>

          <div class="dropdown-divider"></div>

          <button class="logout-button" @click="handleLogout">
            Sign Out
          </button>
        </div>
      </div>
    </div>
  </header>
</template>

<style scoped>
.navbar {
  width: 100%;
  min-height: 88px;
  padding: 0 6%;
  background: #ffffff;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  position: relative;
  z-index: 100;
  border-bottom: 1px solid #eeeae2;
  box-shadow: 0 5px 25px rgba(20, 34, 56, 0.035);
}

.brand {
  justify-self: start;
  display: flex;
  flex-direction: column;
  gap: 6px;
  text-decoration: none;
  line-height: 1;
}

.brand-name {
  color: var(--navy);
  font-family: 'Playfair Display', serif;
  font-size: 27px;
  font-weight: 700;
  letter-spacing: 1px;
}

.brand-name span {
  color: var(--gold);
}

.brand-subtitle {
  color: #92949a;
  font-size: 8px;
  font-weight: 600;
  letter-spacing: 3px;
}

.nav-links {
  grid-column: 2;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 34px;
}

.nav-links a {
  position: relative;
  padding: 10px 0;
  color: #495365;
  text-decoration: none;
  font-size: 12px;
  font-weight: 500;
  transition: color 0.2s ease;
  white-space: nowrap;
}

.nav-links a::after {
  content: '';
  position: absolute;
  bottom: 3px;
  left: 0;
  width: 0;
  height: 1px;
  background: var(--gold);
  transition: width 0.25s ease;
}

.nav-links a:hover,
.nav-links a.router-link-active {
  color: var(--navy);
}

.nav-links a:hover::after,
.nav-links a.router-link-active::after {
  width: 100%;
}

.nav-right {
  grid-column: 3;
  justify-self: end;
}

.guest-actions {
  display: flex;
  align-items: center;
  gap: 22px;
}

.sign-in {
  color: var(--navy);
  text-decoration: none;
  font-size: 12px;
  font-weight: 600;
}

.get-started {
  padding: 14px 22px;
  background: var(--navy);
  color: #ffffff;
  text-decoration: none;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.5px;
  transition: 0.2s ease;
}

.get-started:hover {
  background: var(--gold);
  color: var(--navy);
}

.account-wrapper {
  position: relative;
}

.account-button {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  background: #f8f7f3;
  border: 1px solid #eeeae2;
  cursor: pointer;
  text-align: left;
}

.account-avatar {
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: #f1e8d7;
  border: 1px solid var(--gold);
  color: var(--navy);
  font-family: 'Playfair Display', serif;
  font-size: 16px;
}

.account-label {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.account-label small {
  color: #92949a;
  font-size: 8px;
  letter-spacing: 1.2px;
}

.account-label strong {
  color: var(--navy);
  font-size: 12px;
}

.arrow {
  color: var(--gold);
  font-size: 17px;
  margin-left: 5px;
}

.account-dropdown {
  position: absolute;
  top: calc(100% + 14px);
  right: 0;
  width: 245px;
  padding: 12px 0;
  background: white;
  border: 1px solid #eeeae2;
  box-shadow: 0 15px 40px rgba(20, 34, 56, 0.13);
}

.dropdown-heading {
  display: flex;
  flex-direction: column;
  gap: 7px;
  padding: 14px 20px 18px;
}

.dropdown-heading small {
  color: var(--gold);
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 1.5px;
}

.dropdown-heading strong {
  color: var(--navy);
  font-family: 'Playfair Display', serif;
  font-size: 17px;
}

.account-dropdown a {
  display: block;
  padding: 12px 20px;
  color: #4e5968;
  text-decoration: none;
  font-size: 12px;
  transition: 0.2s ease;
}

.account-dropdown a:hover {
  padding-left: 25px;
  background: #f8f7f3;
  color: var(--navy);
}

.dropdown-divider {
  height: 1px;
  background: #eeeae2;
  margin: 10px 0;
}

.logout-button {
  width: 100%;
  padding: 12px 20px;
  border: none;
  background: transparent;
  color: #a54d43;
  text-align: left;
  font-size: 12px;
  cursor: pointer;
}

.logout-button:hover {
  background: #fff5f3;
}

.menu-toggle {
  display: none;
  border: none;
  background: transparent;
  color: var(--navy);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1.5px;
  cursor: pointer;
}

.menu-icon {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.menu-icon i {
  width: 19px;
  height: 1px;
  background: var(--gold);
}

@media (max-width: 1050px) {
  .navbar {
    padding: 0 4%;
  }

  .nav-links {
    gap: 22px;
  }
}

@media (max-width: 800px) {
  .navbar {
    min-height: 78px;
    display: flex;
    justify-content: space-between;
    flex-wrap: wrap;
    padding: 0 5%;
  }

  .menu-toggle {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .nav-links {
    display: none;
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    padding: 20px 6%;
    background: white;
    flex-direction: column;
    align-items: stretch;
    gap: 0;
    box-shadow: 0 15px 25px rgba(20, 34, 56, 0.08);
  }

  .nav-links.nav-open {
    display: flex;
  }

  .nav-links a {
    padding: 15px 0;
    border-bottom: 1px solid #f0eee9;
  }

  .nav-right {
    display: none;
    position: absolute;
    top: auto;
    left: 0;
    right: 0;
    padding: 15px 6% 25px;
    background: white;
    border-top: 1px solid #f0eee9;
  }

  .nav-links.nav-open ~ .nav-right {
    display: block;
    top: calc(100% + 225px);
  }

  .guest-actions {
    flex-direction: column;
    align-items: stretch;
    gap: 14px;
  }

  .sign-in,
  .get-started {
    display: block;
    text-align: center;
    padding: 13px;
  }

  .account-wrapper {
    width: 100%;
  }

  .account-button {
    width: 100%;
  }

  .account-dropdown {
    position: static;
    width: 100%;
    margin-top: 10px;
    box-shadow: none;
  }
}
</style>
