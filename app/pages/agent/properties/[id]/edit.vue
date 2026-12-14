<script setup>
definePageMeta({ middleware: ['auth', 'role'], role: 'Agent' })

const route = useRoute()
const { user, accessToken, backendEnabled } = useAuth()
const api = useAtelierApi()
const { properties, refresh, error: catalogError } = usePropertyCatalog()
const propertyTypes = ref([])
const propertyStatuses = ref([])
const loading = ref(true)
const saving = ref(false)
const error = ref('')
const form = reactive({ title: '', description: '', price: '', address: '', property_type_id: '', status_id: '' })

const property = computed(() => properties.value.find(item => Number(item.id) === Number(route.params.id)))

async function load() {
  if (!backendEnabled.value || !accessToken.value) {
    error.value = 'This page requires a connected Agent account.'
    loading.value = false
    return
  }
  loading.value = true
  error.value = ''
  try {
    await refresh()
    if (catalogError.value) throw new Error(catalogError.value)
    const [types, statuses] = await Promise.all([
      api.get('/lookups/property-types'),
      api.get('/lookups/property-statuses')
    ])
    propertyTypes.value = Array.isArray(types) ? types : (types?.data || [])
    propertyStatuses.value = Array.isArray(statuses) ? statuses : (statuses?.data || [])
    if (!property.value) throw new Error('This listing was not found in your property catalogue.')
    if (Number(property.value.agentId) !== Number(user.value?.id)) throw new Error('You can only edit your own listings.')
    const item = property.value
    form.title = item.title
    form.description = item.description
    form.price = item.price
    form.address = item.location
    form.property_type_id = String(propertyTypes.value.find(type => type.name === item.propertyCategory)?.ptype_id || '')
    form.status_id = String(propertyStatuses.value.find(status => status.name === item.status)?.pstat_id || '')
  } catch (cause) {
    error.value = cause?.data?.message || cause?.message || 'Unable to load this listing.'
  } finally {
    loading.value = false
  }
}

async function save() {
  error.value = ''
  if (!form.title.trim() || !form.description.trim() || !form.address.trim() || !form.price || !form.property_type_id || !form.status_id) {
    error.value = 'Complete all required fields.'
    return
  }
  saving.value = true
  try {
    await api.put('/properties/' + route.params.id, {
      title: form.title.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      address: form.address.trim(),
      property_type_id: Number(form.property_type_id),
      status_id: Number(form.status_id)
    }, { token: accessToken.value })
    await refresh()
    await navigateTo('/agent')
  } catch (cause) {
    error.value = cause?.data?.message || cause?.message || 'Unable to save listing changes.'
  } finally {
    saving.value = false
  }
}

onMounted(load)
</script>

<template>
  <main class="agent-edit-page">
    <NuxtLink to="/agent">← Back to Agent Dashboard</NuxtLink>
    <h1>Edit property listing</h1>
    <p v-if="loading" role="status">Loading listing...</p>
    <p v-if="error" class="error" role="alert">{{ error }}</p>
    <form v-if="!loading && property && !error" @submit.prevent="save">
      <label>Listing title <input v-model.trim="form.title" required maxlength="150"></label>
      <label>Full address <input v-model.trim="form.address" required maxlength="255"></label>
      <label>Description <textarea v-model.trim="form.description" required rows="5"></textarea></label>
      <label>Price (PHP) <input v-model.number="form.price" type="number" min="0" step="0.01" required></label>
      <label>Property category
        <select v-model="form.property_type_id" required><option value="" disabled>Select category</option><option v-for="type in propertyTypes" :key="type.ptype_id" :value="String(type.ptype_id)">{{ type.name }}</option></select>
      </label>
      <label>Listing status
        <select v-model="form.status_id" required><option value="" disabled>Select status</option><option v-for="status in propertyStatuses" :key="status.pstat_id" :value="String(status.pstat_id)">{{ status.name }}</option></select>
      </label>
      <button type="submit" :disabled="saving">{{ saving ? 'Saving...' : 'Save changes' }}</button>
    </form>
  </main>
</template>

<style scoped>
.agent-edit-page{max-width:850px;min-height:75vh;margin:auto;padding:55px 6%;color:#0f172a;background:#f8fafc}
.agent-edit-page>a{font-size:11px;color:#92400e;font-weight:800}
h1{font:500 clamp(32px,4vw,44px) 'Playfair Display',serif;margin:25px 0}
form{display:grid;gap:16px;padding:25px;background:white;border:1px solid #e2e8f0}
label{display:grid;gap:7px;color:#475569;font-size:11px;font-weight:700}
input,textarea,select{width:100%;padding:12px;border:1px solid #cbd5e1;background:white;color:#0f172a;font:12px Arial}
button{padding:14px;background:#0f172a;color:white;border:0;font-weight:800;cursor:pointer}
button:disabled{opacity:.5}.error{padding:12px;background:#fee2e2;color:#991b1b;font-size:12px}
</style>
