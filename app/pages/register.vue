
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
        <p class="eyebrow">JOIN PRIMA ESTATE</p>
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
.auth-page {
  min-height: 75vh;
  background: var(--cream);
  padding: 55px 20px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.auth-card {
  width: 100%;
  max-width: 520px;
  padding: 42px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 15px 45px rgba(20, 34, 56, 0.08);
}

.eyebrow {
  color: var(--gold);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 2px;
  margin-bottom: 12px;
}

.auth-heading h1 {
  color: var(--navy);
  font-family: 'Playfair Display', serif;
  font-size: 34px;
  margin-bottom: 10px;
}

.auth-heading p:last-child {
  color: var(--muted);
  font-size: 13px;
  margin-bottom: 28px;
}

.account-type-section {
  margin-bottom: 23px;
}

.section-label {
  display: block;
  font-size: 12px;
  font-weight: 600;
  color: var(--text);
  margin-bottom: 10px;
}

.account-type-options {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.account-type {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  text-align: left;
  gap: 8px;
  padding: 17px 14px;
  background: #fff;
  border: 1px solid #e1e5e9;
  border-radius: 7px;
  cursor: pointer;
  color: var(--navy);
  transition: 0.2s ease;
}

.account-type:hover {
  border-color: var(--gold);
}

.account-type.selected {
  border: 2px solid var(--gold);
  background: #fcfaf5;
}

.account-icon {
  font-size: 27px;
  color: var(--gold);
}

.account-type strong {
  font-size: 14px;
}

.account-type small {
  font-size: 11px;
  line-height: 1.5;
  color: var(--muted);
}

.selected-label {
  color: #a77a2d;
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 1px;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

.form-group {
  margin-bottom: 17px;
}

.form-group label {
  display: block;
  font-size: 12px;
  font-weight: 600;
  color: var(--text);
  margin-bottom: 8px;
}

.form-group input {
  width: 100%;
  padding: 13px;
  border: 1px solid #e1e5e9;
  border-radius: 5px;
  outline: none;
  font: inherit;
  font-size: 13px;
}

.form-group input:focus {
  border-color: var(--gold);
}

.password-field {
  display: flex;
  border: 1px solid #e1e5e9;
  border-radius: 5px;
}

.password-field input {
  border: none;
}

.show-password {
  border: none;
  background: none;
  color: var(--navy);
  padding: 8px;
  cursor: pointer;
  font-size: 12px;
}

.auth-button {
  width: 100%;
  padding: 15px;
  background: var(--navy);
  color: white;
  border: none;
  border-radius: 5px;
  font-weight: 600;
  cursor: pointer;
}

.auth-button:hover {
  background: var(--navy-light);
}

.auth-switch {
  text-align: center;
  font-size: 12px;
  color: var(--muted);
  margin-top: 24px;
}

.auth-switch a {
  color: #b78631;
  font-weight: 700;
}

.demo-note {
  text-align: center;
  font-size: 10px;
  color: var(--muted);
  margin-top: 20px;
}

.error-message {
  color: #b42318;
  font-size: 12px;
  margin-bottom: 12px;
}

@media (max-width: 500px) {
  .auth-card {
    padding: 28px 20px;
  }

  .form-row {
    grid-template-columns: 1fr;
    gap: 0;
  }

  .account-type-options {
    grid-template-columns: 1fr;
  }
}
</style>
