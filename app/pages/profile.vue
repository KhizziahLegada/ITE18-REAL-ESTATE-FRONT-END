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
.profile { max-width: 40rem; margin: 0 auto; padding: 7rem 1.25rem 4rem; }
label { display: block; margin: 1rem 0; }
input, textarea { display: block; width: 100%; box-sizing: border-box; padding: .7rem; margin-top: .3rem; font: inherit; border: 1px solid #bbb; }
button { padding: .7rem 1.4rem; margin-right: .5rem; border: 1px solid #14213d; background: #14213d; color: #fff; cursor: pointer; }
button[type=button] { background: transparent; color: inherit; }
</style>
