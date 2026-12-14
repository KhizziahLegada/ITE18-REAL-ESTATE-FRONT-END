<script setup>
definePageMeta({ middleware: ['auth', 'role'], role: 'Agent' })

const { accessToken, backendEnabled } = useAuth()
const api = useAtelierApi()
const { refresh: refreshProperties } = usePropertyCatalog()
const propertyTypes = ref([])
const propertyStatuses = ref([])
const loading = ref(false)
const saving = ref(false)
const error = ref('')
const success = ref('')

const form = reactive({
  title: '',
  description: '',
  price: '',
  address: '',
  property_type_id: '',
  status_id: '',
  bedrooms: '',
  bathrooms: '',
  floor_area_sqm: '',
  lot_area_sqm: '',
  floors: '',
  parking_spaces: '',
  year_built: '',
  is_furnished: false,
  amenities: '',
  image_url: ''
})

async function loadLookups() {
  loading.value = true
  error.value = ''
  try {
    const [types, statuses] = await Promise.all([
      api.get('/lookups/property-types'),
      api.get('/lookups/property-statuses')
    ])
    propertyTypes.value = Array.isArray(types) ? types : (types?.data || [])
    propertyStatuses.value = Array.isArray(statuses) ? statuses : (statuses?.data || [])
  } catch (cause) {
    error.value = cause?.data?.message || cause?.message || 'Unable to load property categories and statuses.'
  } finally {
    loading.value = false
  }
}

async function createListing() {
  error.value = ''
  success.value = ''
  if (!backendEnabled.value || !accessToken.value) {
    error.value = 'Backend mode and an authenticated Agent account are required.'
    return
  }
  if (!form.title.trim() || !form.description.trim() || !form.address.trim() ||
      !form.price || !form.property_type_id || !form.status_id) {
    error.value = 'Complete all required property fields.'
    return
  }

  saving.value = true
  const details = {}
  for (const key of ['bedrooms', 'bathrooms', 'floor_area_sqm', 'lot_area_sqm', 'floors', 'parking_spaces', 'year_built']) {
    if (form[key] !== '') details[key] = Number(form[key])
  }
  details.is_furnished = form.is_furnished
  if (form.amenities.trim()) details.amenities = form.amenities.trim()

  try {
    const response = await api.post('/properties', {
      title: form.title.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      address: form.address.trim(),
      property_type_id: Number(form.property_type_id),
      status_id: Number(form.status_id),
      details
    }, { token: accessToken.value })

    const created = response?.data || response
    const propertyId = created?.id || created?.property_id
    let imageWarning = ''
    if (form.image_url.trim() && propertyId) {
      try {
        await api.post('/properties/' + propertyId + '/images', {
          url: form.image_url.trim(),
          is_primary: true
        }, { token: accessToken.value })
      } catch (imageError) {
        imageWarning = ' The listing was created, but its image could not be saved: ' + (imageError?.data?.message || imageError?.message || 'Please check the image URL.')
      }
    }
    success.value = 'Property listing created successfully.' + imageWarning
    await refreshProperties()
    if (propertyId) await navigateTo('/property/' + propertyId)
  } catch (cause) {
    error.value = cause?.data?.message || cause?.message || 'Unable to create this property listing.'
  } finally {
    saving.value = false
  }
}

onMounted(loadLookups)
</script>

<template>
  <main class="agent-create-page">
    <NuxtLink to="/agent" class="back-link">← Back to Agent Dashboard</NuxtLink>
    <header>
      <p>AGENT PORTAL / PROPERTY MANAGEMENT</p>
      <h1>Create a Property Listing</h1>
      <span>New listings are submitted directly to the connected property service.</span>
    </header>

    <p v-if="loading" role="status">Loading property options...</p>
    <p v-if="error" class="message error" role="alert">{{ error }}</p>
    <p v-if="success" class="message success" role="status">{{ success }}</p>

    <form class="listing-form" @submit.prevent="createListing">
      <section>
        <h2>Property information</h2>
        <label>Listing title <input v-model.trim="form.title" required maxlength="150"></label>
        <label>Full address <input v-model.trim="form.address" required maxlength="255"></label>
        <label>Primary image URL (optional) <input v-model.trim="form.image_url" type="url" placeholder="https://example.com/property-photo.jpg"></label>
        <label>Description <textarea v-model.trim="form.description" required rows="5"></textarea></label>
        <div class="form-grid">
          <label>Price (PHP) <input v-model.number="form.price" type="number" min="0" step="0.01" required></label>
          <label>Property category
            <select v-model="form.property_type_id" required>
              <option value="" disabled>Select category</option>
              <option v-for="type in propertyTypes" :key="type.ptype_id" :value="String(type.ptype_id)">{{ type.name }}</option>
            </select>
          </label>
          <label>Listing status
            <select v-model="form.status_id" required>
              <option value="" disabled>Select status</option>
              <option v-for="status in propertyStatuses" :key="status.pstat_id" :value="String(status.pstat_id)">{{ status.name }}</option>
            </select>
          </label>
        </div>
      </section>

      <section>
        <h2>Property details</h2>
        <div class="form-grid">
          <label>Bedrooms <input v-model.number="form.bedrooms" type="number" min="0"></label>
          <label>Bathrooms <input v-model.number="form.bathrooms" type="number" min="0" step="0.5"></label>
          <label>Floor area (sqm) <input v-model.number="form.floor_area_sqm" type="number" min="0" step="0.01"></label>
          <label>Lot area (sqm) <input v-model.number="form.lot_area_sqm" type="number" min="0" step="0.01"></label>
          <label>Floors <input v-model.number="form.floors" type="number" min="0"></label>
          <label>Parking spaces <input v-model.number="form.parking_spaces" type="number" min="0"></label>
          <label>Year built <input v-model.number="form.year_built" type="number" min="1800" max="2100"></label>
        </div>
        <label class="check"><input v-model="form.is_furnished" type="checkbox"> Furnished</label>
        <label>Amenities <textarea v-model.trim="form.amenities" rows="3" placeholder="List amenities separated by commas"></textarea></label>
      </section>

      <button type="submit" :disabled="saving || loading">{{ saving ? 'Creating listing...' : 'Create Listing' }}</button>
    </form>
  </main>
</template>

<style scoped>
.agent-create-page{max-width:1000px;min-height:80vh;margin:auto;padding:55px 6%;color:#0f172a;background:#f8fafc}
.back-link{font-size:11px;color:#92400e;font-weight:800}
.agent-create-page header{margin:28px 0}.agent-create-page header p{color:#d97706;font-size:9px;font-weight:800;letter-spacing:2px}
.agent-create-page h1{font:500 clamp(32px,4vw,44px) 'Playfair Display',serif;margin:12px 0}
.agent-create-page header span{color:#64748b;font-size:12px}
.listing-form{display:grid;gap:18px}.listing-form section{padding:25px;background:white;border:1px solid #e2e8f0}
.listing-form h2{font:500 22px 'Playfair Display',serif;margin-bottom:20px}
.listing-form label{display:flex;flex-direction:column;gap:7px;margin-bottom:15px;color:#475569;font-size:11px;font-weight:700}
.listing-form input,.listing-form textarea,.listing-form select{width:100%;padding:12px;border:1px solid #cbd5e1;background:white;color:#0f172a;font:400 12px Arial}
.form-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 16px}
.listing-form .check{display:flex;flex-direction:row;align-items:center;gap:9px}.listing-form .check input{width:auto}
.listing-form button{padding:15px;background:#0f172a;color:white;border:0;font-size:11px;font-weight:800;cursor:pointer}
.listing-form button:disabled{opacity:.55;cursor:not-allowed}
.message{padding:12px;margin:12px 0;font-size:12px}.error{background:#fee2e2;color:#991b1b}.success{background:#dcfce7;color:#166534}
@media(max-width:600px){.agent-create-page{padding:38px 5%}.form-grid{grid-template-columns:1fr}.listing-form section{padding:18px}}
</style>
