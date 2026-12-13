<script setup>
definePageMeta({ middleware: ['auth', 'role'], role: ['Customer', 'Seller', 'Agent', 'Admin'] })
const { user, updateProfile, homeRoute } = useAuth()

const extra = {
  Seller: { businessName: 'Business name', businessDescription: 'Business description' },
  Agent: { specializations: 'Specializations', experience: 'Experience', credentials: 'Credentials' }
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

function submit() {
  message.value = error.value = ''
  if (!form.firstName.trim()) return (error.value = 'First name is required.')
  if (form.phone && !/^[0-9+\-\s()]{7,20}$/.test(form.phone)) return (error.value = 'Enter a valid phone number.')
  try {
    updateProfile({ ...form })
    message.value = 'Profile saved.'
  } catch {
    error.value = 'Could not save. Browser storage may be full.'
  }
}
</script>

<template>
  <section class="profile">
    <h1>Your profile</h1>
    <p>{{ user?.roleName }} account, {{ user?.email }}. <NuxtLink :to="homeRoute">Back to dashboard</NuxtLink></p>
    <form @submit.prevent="submit">
      <img v-if="form.photo" :src="form.photo" alt="Profile photo preview" width="128" height="128">
      <label>{{ user?.roleName === 'Seller' ? 'Photo or business logo' : 'Profile photo' }}
        <input type="file" accept="image/*" @change="pickPhoto">
      </label>
      <label v-for="(label, key) in fields" :key="key">{{ label }}
        <textarea v-if="long.includes(key)" v-model="form[key]" rows="3" />
        <input v-else v-model="form[key]">
      </label>
      <p v-if="error" role="alert">{{ error }}</p>
      <p v-if="message" role="status">{{ message }}</p>
      <button type="submit">Save changes</button>
      <button type="button" @click="reset(); message = ''">Cancel</button>
    </form>
    <p>Changing your password or email needs the backend and isn't available in this demo.</p>
  </section>
</template>

<style scoped>
.profile{max-width:880px;min-height:75vh;margin:55px auto;padding:38px;background:white;border:1px solid #E2E8F0;box-shadow:0 16px 45px #0F172A0A;color:#0F172A}
.profile h1{font:500 38px 'Playfair Display',serif;margin-bottom:8px}.profile>p:first-of-type{color:#64748B;font-size:12px;margin-bottom:25px}.profile>p:first-of-type a{color:#B45309;font-weight:800;margin-left:8px}
.profile form{display:grid;grid-template-columns:1fr 1fr;gap:16px 20px}
.profile form>img{grid-column:1/-1;width:104px;height:104px;border-radius:50%;object-fit:cover;border:4px solid #FEF3C7}
.profile label{display:flex;flex-direction:column;gap:8px;color:#334155;font-size:11px;font-weight:700}
.profile label:first-of-type{grid-column:1/-1}
.profile input,.profile textarea{width:100%;box-sizing:border-box;padding:12px 13px;border:1px solid #CBD5E1;background:#F8FAFC;color:#0F172A;font:inherit;font-size:12px;outline:none}
.profile input:focus,.profile textarea:focus{border-color:#F59E0B;box-shadow:0 0 0 3px #F59E0B20}
.profile form>p{grid-column:1/-1;padding:11px 13px;font-size:11px;background:#FEF2F2;color:#991B1B}.profile form>p[role=status]{background:#F0FDF4;color:#166534}
.profile button{padding:12px 18px;background:#F59E0B;border:1px solid #F59E0B;color:#0F172A;font-size:10px;font-weight:800;cursor:pointer}
.profile button[type=button]{background:white;border-color:#CBD5E1;color:#334155}
.profile>p:last-child{margin-top:25px;padding-top:18px;border-top:1px solid #E2E8F0;color:#64748B;font-size:10px;line-height:1.7}
@media(max-width:600px){.profile{margin:30px 5%;padding:23px}.profile form{grid-template-columns:1fr}.profile form>*{grid-column:1/-1}.profile h1{font-size:32px}}
</style>
