
<script setup>
const { register, homeRoute } = useAuth()

const firstName = ref('')
const lastName = ref('')
const email = ref('')
const phone = ref('')
const password = ref('')
const confirmPassword = ref('')
const accountType = ref('Customer')
const error = ref('')
const showPassword = ref(false)

function submitRegistration() {
  error.value = ''

  if (
    !firstName.value.trim() ||
    !lastName.value.trim() ||
    !email.value.trim() ||
    !phone.value.trim() ||
    !password.value ||
    !confirmPassword.value
  ) {
    error.value = 'Please complete all fields.'
    return
  }

  if (password.value.length < 8) {
    error.value = 'Password must contain at least 8 characters.'
    return
  }

  if (password.value !== confirmPassword.value) {
    error.value = 'Passwords do not match.'
    return
  }

  const newUser = register({
    firstName: firstName.value.trim(),
    lastName: lastName.value.trim(),
    email: email.value.trim(),
    phone: phone.value.trim(),
    roleName: accountType.value
  })

  navigateTo(
    newUser.roleName === 'Seller'
      ? '/seller/dashboard'
      : '/dashboard'
  )
}
</script>

<template>
  <div class="auth-page">
    <section class="auth-card">
      <div class="auth-heading">
        <p class="eyebrow">JOIN ATELIER ESTATE</p>
        <h1>Create your account.</h1>
        <p>Start your next property journey with us.</p>
      </div>

      <form @submit.prevent="submitRegistration">

        <div class="account-type-section">
          <label class="section-label">I want to register as:</label>

          <div class="account-type-options">
            <button
              type="button"
              class="account-type"
              :class="{ selected: accountType === 'Customer' }"
              @click="accountType = 'Customer'"
            >
              <span class="account-icon">♙</span>
              <strong>Customer</strong>
              <small>I'm looking to buy or rent a property.</small>
              <span v-if="accountType === 'Customer'" class="selected-label">
                SELECTED
              </span>
            </button>

            <button
              type="button"
              class="account-type"
              :class="{ selected: accountType === 'Seller' }"
              @click="accountType = 'Seller'"
            >
              <span class="account-icon">⌂</span>
              <strong>Seller</strong>
              <small>I want to submit my property for listing.</small>
              <span v-if="accountType === 'Seller'" class="selected-label">
                SELECTED
              </span>
            </button>
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label>First Name</label>
            <input v-model="firstName" type="text" required />
          </div>

          <div class="form-group">
            <label>Last Name</label>
            <input v-model="lastName" type="text" required />
          </div>
        </div>

        <div class="form-group">
          <label>Email Address</label>
          <input
            v-model="email"
            type="email"
            placeholder="you@example.com"
            required
          />
        </div>

        <div class="form-group">
          <label>Phone Number</label>
          <input v-model="phone" type="tel" required />
        </div>

        <div class="form-group">
          <label>Password</label>
          <div class="password-field">
            <input
              v-model="password"
              :type="showPassword ? 'text' : 'password'"
              required
            />
            <button
              type="button"
              class="show-password"
              @click="showPassword = !showPassword"
            >
              {{ showPassword ? 'Hide' : 'Show' }}
            </button>
          </div>
        </div>

        <div class="form-group">
          <label>Confirm Password</label>
          <input
            v-model="confirmPassword"
            type="password"
            required
          />
        </div>

        <p v-if="error" class="error-message">{{ error }}</p>

        <button class="auth-button" type="submit">
          Create {{ accountType }} Account
        </button>
      </form>

      <p class="auth-switch">
        Already have an account?
        <NuxtLink to="/login">Sign In</NuxtLink>
      </p>

      <p class="demo-note">
        Frontend demonstration only. Account details are stored locally.
      </p>
    </section>
  </div>
</template>

<style scoped>
.auth-page{min-height:78vh;padding:45px 20px;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#F8FAFC 0%,#EEF2F7 100%)}
.auth-card{width:100%;max-width:570px;padding:38px;background:white;border:1px solid #E2E8F0;box-shadow:0 22px 65px #0F172A12}
.eyebrow{color:#D97706;font-size:9px;letter-spacing:2px;font-weight:900;margin-bottom:12px}
.auth-heading h1{color:#0F172A;font:500 33px/1.15 'Playfair Display',serif;margin-bottom:9px}.auth-heading p:last-child{color:#64748B;font-size:11px;margin-bottom:22px}
.account-type-section{margin-bottom:20px}.section-label{display:block;color:#334155;font-size:10px;font-weight:800;margin-bottom:9px}
.account-type-options{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.account-type{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:6px;padding:14px;background:white;border:1px solid #CBD5E1;color:#0F172A;text-align:left;cursor:pointer}.account-type:hover,.account-type.selected{border-color:#F59E0B;background:#FFFBEB}.account-icon{font-size:22px;color:#B45309}.account-type strong{font-size:11px}.account-type small{font-size:9px;line-height:1.5;color:#64748B}.selected-label{color:#B45309;font-size:8px;font-weight:900;letter-spacing:1px}
.form-row{display:grid;grid-template-columns:1fr 1fr;gap:12px}.form-group{margin-bottom:13px}.form-group label{display:block;color:#334155;font-size:10px;font-weight:800;margin-bottom:7px}
.form-group input{width:100%;padding:12px;border:1px solid #CBD5E1;background:#F8FAFC;color:#0F172A;font:inherit;font-size:11px;outline:none}.form-group input:focus{border-color:#F59E0B;box-shadow:0 0 0 3px #F59E0B20}
.password-field{display:flex;border:1px solid #CBD5E1;background:#F8FAFC}.password-field input{border:0;background:transparent}.show-password{padding:9px;border:0;background:transparent;color:#B45309;font-size:10px;font-weight:800}
.auth-button{width:100%;padding:14px;background:#F59E0B;color:#0F172A;border:0;font-size:10px;font-weight:900;cursor:pointer}.auth-button:hover{background:#FBBF24}
.auth-switch{text-align:center;color:#64748B;font-size:10px;margin-top:19px}.auth-switch a{color:#B45309;font-weight:900}.demo-note{text-align:center;color:#94A3B8;font-size:9px;margin-top:15px}.error-message{padding:10px;background:#FEF2F2;color:#991B1B;font-size:10px;margin-bottom:12px}
@media(max-width:520px){.auth-card{padding:27px 20px}.form-row,.account-type-options{grid-template-columns:1fr}.auth-heading h1{font-size:28px}}
</style>
