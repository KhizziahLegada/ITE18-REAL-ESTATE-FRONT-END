
<script setup>
const { login, homeRoute } = useAuth()
const route = useRoute()

const email = ref('')
const password = ref('')
const error = ref('')
const showPassword = ref(false)

function submitLogin() {
  error.value = ''

  if (!email.value.trim() || !password.value) {
    error.value = 'Please enter your email and password.'
    return
  }

  if (password.value.length < 8) {
    error.value = 'Password must contain at least 8 characters.'
    return
  }

  // Sign in using the temporary frontend authentication
  login(email.value.trim())

  // Return to the page that requested sign-in, or the role dashboard.
  const requestedPath = typeof route.query.redirect === 'string'
    ? route.query.redirect
    : ''
  const safeRedirect = requestedPath.startsWith('/') && !requestedPath.startsWith('//')
    ? requestedPath
    : homeRoute.value

  navigateTo(safeRedirect)
}
</script>

<template>
  <div class="auth-page">
    <section class="auth-card">
      <div class="auth-heading">
        <p class="eyebrow">WELCOME BACK</p>
        <h1>Welcome to Prima Estate.</h1>
        <p>Sign in to continue exploring your property journey.</p>
      </div>

      <form @submit.prevent="submitLogin">
        <div class="form-group">
          <label>Email Address</label>
          <input
            v-model="email"
            type="email"
            placeholder="Enter your email"
            required
          />
        </div>

        <div class="form-group">
          <label>Password</label>
          <div class="password-field">
            <input
              v-model="password"
              :type="showPassword ? 'text' : 'password'"
              placeholder="Enter your password"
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

        <p v-if="error" class="error-message">
          {{ error }}
        </p>

        <button class="auth-button" type="submit">
          Sign In
        </button>
      </form>

      <p class="auth-switch">
        Don't have an account?
        <NuxtLink to="/register">Create an account</NuxtLink>
      </p>

      <p class="demo-note">
        Frontend demonstration only. Passwords are not verified.
      </p>
    </section>
  </div>
</template>

<style scoped>
.auth-page {
  min-height: 75vh;
  background: var(--cream);
  padding: 65px 20px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.auth-card {
  width: 100%;
  max-width: 470px;
  padding: 45px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 15px 45px rgba(20, 34, 56, 0.08);
}

.eyebrow {
  color: var(--gold);
  font-size: 11px;
  letter-spacing: 2px;
  font-weight: 700;
  margin-bottom: 12px;
}

.auth-heading h1 {
  color: var(--navy);
  font-family: 'Playfair Display', serif;
  font-size: 34px;
  margin-bottom: 12px;
}

.auth-heading > p:last-child {
  color: var(--muted);
  font-size: 13px;
  line-height: 1.7;
  margin-bottom: 30px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  color: var(--text);
  font-size: 12px;
  font-weight: 600;
  margin-bottom: 8px;
}

.form-group input {
  width: 100%;
  padding: 14px;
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
  align-items: center;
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
  cursor: pointer;
  padding: 10px;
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
  margin-top: 5px;
}

.auth-button:hover {
  background: var(--navy-light);
}

.auth-switch {
  text-align: center;
  font-size: 12px;
  color: var(--muted);
  margin-top: 25px;
}

.auth-switch a {
  color: #b78631;
  font-weight: 700;
}

.demo-note {
  text-align: center;
  color: var(--muted);
  font-size: 10px;
  margin-top: 22px;
}

.error-message {
  color: #b42318;
  font-size: 12px;
  margin-bottom: 12px;
}

@media (max-width: 500px) {
  .auth-card {
    padding: 30px 22px;
  }
}
</style>
