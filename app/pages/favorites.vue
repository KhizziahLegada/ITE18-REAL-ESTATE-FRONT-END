
<script setup>
import { properties as demoProperties } from '~/data/properties'
const { account, toggleFavorite: toggleDemoFavorite } = useDemoAccount()
const { submissions } = usePropertySubmissions()
const { accessToken, backendEnabled } = useAuth()
const api = useAtelierApi()
const { properties: catalogProperties } = usePropertyCatalog()
const backendFavoriteIds = ref([])
const backendError = ref('')
const backendLoading = ref(false)

async function loadFavorites() {
  if (!backendEnabled.value || !accessToken.value) return
  backendLoading.value = true
  backendError.value = ''
  try {
    const response = await api.get('/favorites/me', { token: accessToken.value })
    const rows = Array.isArray(response) ? response : (response?.data || [])
    backendFavoriteIds.value = rows.map(row => Number(row.property_id)).filter(Number.isFinite)
  } catch (cause) {
    backendError.value = cause?.data?.message || cause?.message || 'Unable to load saved properties.'
  } finally {
    backendLoading.value = false
  }
}

async function toggleFavorite(propertyId) {
  if (!backendEnabled.value) return toggleDemoFavorite(propertyId)
  backendError.value = ''
  const id = Number(propertyId)
  try {
    if (backendFavoriteIds.value.includes(id)) {
      await api.delete('/favorites/' + id, { token: accessToken.value })
      backendFavoriteIds.value = backendFavoriteIds.value.filter(value => value !== id)
    } else {
      await api.post('/favorites', { property_id: id }, { token: accessToken.value })
      backendFavoriteIds.value = [...backendFavoriteIds.value, id]
    }
  } catch (cause) {
    backendError.value = cause?.data?.message || cause?.message || 'Unable to update saved properties.'
  }
}

const favoriteProperties = computed(() => {
  if (backendEnabled.value) return catalogProperties.value.filter(property => backendFavoriteIds.value.includes(Number(property.id)))
  const savedIds = new Set(account.value.favorites.map(String))
  const savedStatic = demoProperties.filter(property => savedIds.has(String(property.id)))
  const savedSellerListings = submissions.value.filter(item =>
    item.status?.trim() === 'Published' && savedIds.has('seller-' + item.id)
  ).map(item => ({
    id: 'seller-' + item.id, title: item.title,
    type: item.listingPurpose === 'Rent' ? 'For Rent' : 'For Sale',
    price: Number(item.price), location: item.address,
    bedrooms: item.bedrooms, bathrooms: item.bathrooms, area: item.area,
    images: [demoProperties[0]?.images?.[0]]
  }))
  return [...savedStatic, ...savedSellerListings]
})

if (import.meta.client && backendEnabled.value) onMounted(loadFavorites)

function formatPrice(price, type) {
  const formatted = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 0 }).format(price)
  return type === 'For Rent' ? formatted + ' / month' : formatted
}
</script>

<template>
  <section class="favorites-page">
    <div class="page-heading">
      <p class="eyebrow">YOUR PERSONAL COLLECTION</p>
      <h1>Saved Properties</h1>
      <p>
        A collection of homes and properties you've kept an eye on.
      </p>
    </div>

    <div v-if="favoriteProperties.length" class="results-heading">
      <span>{{ favoriteProperties.length }} Saved Properties</span>
      <span>YOUR SHORTLIST</span>
    </div>

    <div v-if="favoriteProperties.length" class="property-grid">
      <article
        v-for="property in favoriteProperties"
        :key="property.id"
        class="property-card"
      >
        <div class="property-image">
          <img
            :src="property.images?.[0]"
            :alt="property.title"
          >

          <span class="property-type">
            {{ property.type }}
          </span>

          <button
            class="favorite-button"
            type="button"
            aria-label="Remove from favorites"
            title="Remove from favorites"
            @click="toggleFavorite(property.id)"
          >
            ♥
          </button>
        </div>

        <div class="property-content">
          <p class="price">
            {{ formatPrice(property.price, property.type) }}
          </p>

          <h2>{{ property.title }}</h2>

          <p class="location">
            {{ property.location }}
          </p>

          <div class="property-details">
            <span>{{ property.bedrooms }} Beds</span>
            <span>{{ property.bathrooms }} Baths</span>
            <span>{{ property.area }} sqm</span>
          </div>

          <NuxtLink
            :to="`/property/${property.id}`"
            class="view-button"
          >
            View Property
            <span>→</span>
          </NuxtLink>
        </div>
      </article>
    </div>

    <div v-else class="empty-state">
      <div class="empty-icon">♡</div>
      <p class="eyebrow">YOUR COLLECTION IS WAITING</p>
      <h2>No saved properties yet.</h2>
      <p>
        Explore our available properties and tap the heart
        on any property you'd like to keep.
      </p>

      <div class="empty-actions">
        <NuxtLink to="/buy">Explore Properties</NuxtLink>
        <NuxtLink to="/rent">Explore Rentals</NuxtLink>
      </div>
    </div>
  </section>
</template>

<style scoped>
.favorites-page{max-width:1240px;min-height:75vh;margin:auto;padding:65px 6%;background:#F8FAFC;color:#0F172A}
.page-heading{padding:0 0 30px;border-bottom:1px solid #E2E8F0;margin-bottom:28px}.eyebrow{color:#D97706;font-size:9px;font-weight:800;letter-spacing:2px}
.page-heading h1{font:500 clamp(34px,4vw,46px) 'Playfair Display',serif;margin:12px 0}.page-heading>p:last-child{font-size:12px;color:#64748B}
.results-heading{display:flex;justify-content:space-between;margin-bottom:17px;color:#334155;font-size:10px;font-weight:800}.results-heading span:last-child{color:#94A3B8;letter-spacing:1.5px}
.property-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:19px}
.property-card{background:white;border:1px solid #E2E8F0;transition:.25s}.property-card:hover{transform:translateY(-4px);box-shadow:0 18px 40px #0F172A12}
.property-image{height:220px;position:relative;overflow:hidden;background:#E2E8F0}.property-image img{width:100%;height:100%;object-fit:cover}
.property-type{position:absolute;top:14px;left:14px;padding:7px 9px;background:#F59E0B;color:#0F172A;font-size:8px;font-weight:900}
.favorite-button{position:absolute;right:13px;top:13px;width:34px;height:34px;border:0;border-radius:50%;background:white;color:#D97706;cursor:pointer}
.property-content{padding:19px}.price{color:#B45309;font-size:13px;font-weight:800}.property-content h2{font:500 19px 'Playfair Display',serif;margin:9px 0}.location{font-size:10px;color:#64748B}
.property-details{display:flex;gap:11px;flex-wrap:wrap;padding:14px 0;margin-top:14px;border-top:1px solid #E2E8F0;color:#64748B;font-size:9px}
.view-button{display:flex;justify-content:space-between;padding:12px 13px;background:#0F172A;color:white;font-size:10px;font-weight:800}.view-button span{color:#F59E0B}
.empty-state{padding:65px 20px;background:white;border:1px solid #E2E8F0;text-align:center}.empty-icon{font-size:34px;color:#D97706}.empty-state h2{font:500 27px 'Playfair Display',serif;margin:12px}.empty-state>p:not(.eyebrow){max-width:420px;margin:0 auto;color:#64748B;font-size:11px;line-height:1.8}
.empty-actions{display:flex;justify-content:center;gap:10px;flex-wrap:wrap;margin-top:22px}.empty-actions a{padding:12px 16px;background:#0F172A;color:white;font-size:10px;font-weight:800}.empty-actions a:last-child{background:#F59E0B;color:#0F172A}
@media(max-width:850px){.property-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:600px){.favorites-page{padding:42px 5%}.property-grid{grid-template-columns:1fr}.property-image{height:240px}}
</style>
