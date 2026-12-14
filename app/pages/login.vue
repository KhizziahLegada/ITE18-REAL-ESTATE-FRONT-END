<script setup>
const { login, homeRoute, backendEnabled } = useAuth()
const route = useRoute()

const email = ref('')
const password = ref('')
const error = ref('')
const showPassword = ref(false)
const submitting = ref(false)

async function submitLogin() {
  error.value = ''
  if (!email.value.trim() || !password.value) {
    error.value = 'Please enter your email and password.'
    return
  }
  if (password.value.length < 8) {
    error.value = 'Password must contain at least 8 characters.'
    return
  }

  submitting.value = true
  try {
    await login(email.value.trim(), password.value)
    const requestedPath = typeof route.query.redirect === 'string' ? route.query.redirect : ''
    const safeRedirect = requestedPath.startsWith('/') && !requestedPath.startsWith('//')
      ? requestedPath
      : homeRoute.value
    await navigateTo(safeRedirect)
  } catch (err) {
    error.value = err?.data?.message || err?.data?.error || err?.message || 'Unable to sign in. Please try again.'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="auth-page">
    <section class="auth-card">
      <div class="auth-heading">
        <p class="eyebrow">WELCOME BACK</p>
        <h1>Welcome to Atelier Estate.</h1>
        <p>Sign in to continue exploring your property journey.</p>
      </div>

      <form @submit.prevent="submitLogin">
        <div class="form-group">
          <label>Email Address</label>
          <input v-model="email" type="email" placeholder="Enter your email" autocomplete="email" required />
        </div>
        <div class="form-group">
          <label>Password</label>
          <div class="password-field">
            <input v-model="password" :type="showPassword ? 'text' : 'password'" placeholder="Enter your password" autocomplete="current-password" required />
            <button type="button" class="show-password" @click="showPassword = !showPassword">
              {{ showPassword ? 'Hide' : 'Show' }}
            </button>
          </div>
        </div>
        <p v-if="error" class="error-message" role="alert">{{ error }}</p>
        <button class="auth-button" type="submit" :disabled="submitting">
          {{ submitting ? 'Signing In…' : 'Sign In' }}
        </button>
      </form>

      <p class="auth-switch">
        Don't have an account?
        <NuxtLink to="/register">Create an account</NuxtLink>
      </p>
      <p v-if="!backendEnabled" class="demo-note">
        Frontend demonstration only. Passwords are not verified.
      </p>
      <p v-else class="demo-note">
        Connected sign-in is enabled. Your session ends when this browser tab is closed.
      </p>
    </section>
  </div>
</template>

<style scoped>
.auth-page{min-height:78vh;padding:55px 20px;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#F8FAFC 0%,#EEF2F7 100%)}
.auth-card{width:100%;max-width:470px;padding:42px;background:white;border:1px solid #E2E8F0;box-shadow:0 22px 65px #0F172A12}
.eyebrow{color:#D97706;font-size:9px;letter-spacing:2px;font-weight:900;margin-bottom:13px}
.auth-heading h1{color:#0F172A;font:500 34px/1.15 'Playfair Display',serif;margin-bottom:11px}.auth-heading>p:last-child{color:#64748B;font-size:11px;line-height:1.7;margin-bottom:27px}
.form-group{margin-bottom:17px}.form-group label{display:block;color:#334155;font-size:10px;font-weight:800;margin-bottom:7px}
.form-group input{width:100%;padding:13px;border:1px solid #CBD5E1;background:#F8FAFC;color:#0F172A;font:inherit;font-size:11px;outline:none}.form-group input:focus{border-color:#F59E0B;box-shadow:0 0 0 3px #F59E0B20}
.password-field{display:flex;align-items:center;border:1px solid #CBD5E1;background:#F8FAFC}.password-field input{border:0;background:transparent}.show-password{padding:10px;border:0;background:transparent;color:#B45309;font-size:10px;font-weight:800;cursor:pointer}
.auth-button{width:100%;padding:14px;background:#F59E0B;color:#0F172A;border:0;font-size:10px;font-weight:900;cursor:pointer;transition:.2s}.auth-button:hover{background:#FBBF24}.auth-button:disabled{opacity:.65;cursor:wait}
.auth-switch{text-align:center;color:#64748B;font-size:10px;margin-top:22px}.auth-switch a{color:#B45309;font-weight:900}.demo-note{text-align:center;color:#94A3B8;font-size:9px;line-height:1.6;margin-top:17px}
.error-message{padding:10px;background:#FEF2F2;color:#991B1B;font-size:10px;margin-bottom:12px}
@media(max-width:500px){.auth-card{padding:28px 21px}.auth-heading h1{font-size:29px}}
</style>
