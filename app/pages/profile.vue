<script setup>
definePageMeta({ middleware: ['auth', 'role'], role: ['Customer', 'Seller', 'Agent', 'Admin'] })
const { user, updateProfile, homeRoute, backendEnabled } = useAuth()

const extra = {
  Seller: { businessName: 'Business name', businessDescription: 'Business description' },
  Agent: { specializations: 'Specializations', experience: 'Experience', credentials: 'Credentials', serviceAreas: 'Service areas' }
}
const fields = computed(() => ({
  firstName: 'First name', lastName: 'Last name', phone: 'Phone', bio: 'Bio',
  ...extra[user.value?.roleName]
}))
const long = ['bio', 'businessDescription', 'credentials']
const form = reactive({})
const message = ref('')
const error = ref('')

function reset() {
  for (const key of [...Object.keys(fields.value), 'photo']) form[key] = user.value?.[key] || ''
  error.value = ''
}
onMounted(reset)

// Shrinks the photo so it fits in LocalStorage
async function pickPhoto(event) {
  const file = event.target.files[0]
  if (!file) return
  error.value = ''
  try {
    if (!file.type.startsWith('image/') || file.size > 5e6) throw new Error()
    const image = await createImageBitmap(file)
    const canvas = document.createElement('canvas')
    const side = Math.min(image.width, image.height)
    canvas.width = canvas.height = 256
    canvas.getContext('2d').drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, 256, 256)
    form.photo = canvas.toDataURL('image/jpeg', .8)
  } catch {
    error.value = 'Choose an image under 5 MB.'
  }
}

async function submit() {
  message.value = error.value = ''
  if (!form.firstName.trim()) return (error.value = 'First name is required.')
  if (form.phone && !/^[0-9+\-\s()]{7,20}$/.test(form.phone)) return (error.value = 'Enter a valid phone number.')
  try {
    await updateProfile({ ...form })
    message.value = backendEnabled.value
      ? 'Your name and phone number were saved to your account.'
      : 'Profile saved.'
  } catch {
    error.value = 'Could not save. Browser storage may be full.'
  }
}
</script>

<template>
  <section class="profile">
    <header class="profile-heading">
      <div>
        <p class="eyebrow">ACCOUNT SETTINGS / {{ user?.roleName?.toUpperCase() }}</p>
        <h1>Manage your profile.</h1>
        <p>Keep your contact and account information up to date.</p>
      </div>
      <NuxtLink :to="homeRoute" class="dashboard-link">Back to dashboard ↗</NuxtLink>
    </header>

    <div class="profile-summary">
      <div class="summary-avatar">
        <img v-if="form.photo" :src="form.photo" alt="Profile photo preview">
        <span v-else>{{ (user?.firstName?.[0] || 'U') + (user?.lastName?.[0] || '') }}</span>
      </div>
      <div>
        <span class="summary-label">SIGNED-IN ACCOUNT</span>
        <h2>{{ user?.firstName }} {{ user?.lastName }}</h2>
        <p>{{ user?.email }}</p>
      </div>
      <span class="role-pill">{{ user?.roleName }}</span>
    </div>

    <form @submit.prevent="submit">
      <div class="form-section-heading">
        <p class="eyebrow">PROFILE INFORMATION</p>
        <h2>Personal details</h2>
      </div>

      <label v-if="!backendEnabled" class="photo-field">{{ user?.roleName === 'Seller' ? 'Profile photo or business logo' : 'Profile photo' }}
        <input type="file" accept="image/*" @change="pickPhoto">
        <small>Choose an image up to 5 MB. This preview is saved in this browser only.</small>
      </label>

      <label class="email-field">Email address
        <input :value="user?.email" type="email" readonly>
        <small>Email changes require account verification and are unavailable in this demo.</small>
      </label>

      <label v-for="(label, key) in (backendEnabled ? { firstName: fields.firstName, lastName: fields.lastName, phone: fields.phone } : fields)" :key="key">{{ label }}
        <textarea v-if="long.includes(key)" v-model="form[key]" rows="3" />
        <input v-else v-model="form[key]">
      </label>

      <p v-if="error" class="form-message error-message" role="alert">{{ error }}</p>
      <p v-if="message" class="form-message success-message" role="status">{{ message }}</p>

      <div class="form-actions">
        <button type="submit">Save profile changes</button>
        <button type="button" class="cancel-button" @click="reset(); message = ''">Discard changes</button>
      </div>
    </form>

    <aside class="profile-notice">
      <strong>{{ backendEnabled ? 'Connected account' : 'Demo account notice' }}</strong>
      <p v-if="backendEnabled">Name and phone updates are saved through the account API. Profile photos and additional role-specific fields are not supported by the current backend.</p>
      <p v-else>Profile edits are stored in this browser for demonstration. Password changes, email verification, secure photo storage, and permanent account updates will be handled by the NestJS backend.</p>
    </aside>
  </section>
</template>

<style scoped>
.profile{max-width:1040px;min-height:75vh;margin:0 auto;padding:62px 6%;color:#0F172A}
.profile-heading{display:flex;justify-content:space-between;align-items:end;gap:24px;padding-bottom:28px;border-bottom:1px solid #E2E8F0}
.eyebrow{color:#B66B00;font-size:9px;font-weight:800;letter-spacing:2px;margin-bottom:11px}
.profile-heading h1{font:500 clamp(34px,4vw,45px)/1.15 'Playfair Display',serif;margin-bottom:9px}
.profile-heading>div>p:last-child{color:#64748B;font-size:12px}
.dashboard-link{color:#92400E;font-size:10px;font-weight:800;white-space:nowrap;padding-bottom:5px;border-bottom:1px solid #F59E0B}
.profile-summary{display:flex;align-items:center;gap:17px;margin:25px 0;padding:20px 22px;background:#0F172A;color:white}
.summary-avatar{width:58px;height:58px;flex:0 0 auto;display:grid;place-items:center;overflow:hidden;border-radius:50%;background:#F59E0B;color:#0F172A;font:600 20px 'Playfair Display',serif}
.summary-avatar img{width:100%;height:100%;object-fit:cover}
.summary-label{color:#F59E0B;font-size:8px;font-weight:800;letter-spacing:1.5px}
.profile-summary h2{font:500 20px 'Playfair Display',serif;margin:5px 0}
.profile-summary p{color:#CBD5E1;font-size:10px}
.role-pill{margin-left:auto;padding:7px 10px;border:1px solid #64748B;color:#FCD34D;font-size:8px;font-weight:800;letter-spacing:1px;text-transform:uppercase}
.profile form{display:grid;grid-template-columns:1fr 1fr;gap:17px 20px;padding:28px;background:white;border:1px solid #E2E8F0}
.form-section-heading{grid-column:1/-1;padding-bottom:5px}
.form-section-heading h2{font:500 25px 'Playfair Display',serif}
.profile label{display:flex;flex-direction:column;gap:8px;color:#334155;font-size:10px;font-weight:800}
.profile label input,.profile label textarea{width:100%;box-sizing:border-box;padding:12px 13px;border:1px solid #CBD5E1;background:#F8FAFC;color:#0F172A;font:inherit;font-size:11px;outline:none}
.profile label input:focus,.profile label textarea:focus{border-color:#F59E0B;box-shadow:0 0 0 3px #F59E0B20}
.profile label input[readonly]{background:#F1F5F9;color:#64748B;cursor:not-allowed}
.profile label small{font-size:9px;font-weight:400;color:#94A3B8;line-height:1.5}
.photo-field,.email-field{grid-column:1/-1}
.form-message{grid-column:1/-1;padding:11px 13px;font-size:10px}
.error-message{background:#FEF2F2;color:#991B1B}.success-message{background:#F0FDF4;color:#166534}
.form-actions{grid-column:1/-1;display:flex;gap:10px;flex-wrap:wrap;padding-top:5px}
.profile button{padding:12px 18px;background:#F59E0B;border:1px solid #F59E0B;color:#0F172A;font-size:10px;font-weight:800;cursor:pointer}
.profile button:hover{background:#FBBF24}
.profile button.cancel-button{background:white;border-color:#CBD5E1;color:#334155}
.profile-notice{margin-top:20px;padding:17px 19px;background:#FFFBEB;border-left:3px solid #F59E0B}
.profile-notice strong{font-size:10px;color:#92400E}.profile-notice p{margin-top:6px;color:#78350F;font-size:10px;line-height:1.7}
@media(max-width:650px){.profile{padding:40px 5%}.profile-heading{align-items:flex-start;flex-direction:column}.profile-summary{align-items:flex-start;flex-wrap:wrap;padding:17px}.role-pill{margin-left:0}.profile form{grid-template-columns:1fr;padding:20px}.profile form>*{grid-column:1/-1}.profile-heading h1{font-size:33px}}
</style>
