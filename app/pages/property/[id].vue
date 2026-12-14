
<script setup>
import { properties as demoProperties } from '~/data/properties'

const route = useRoute()
const { properties: catalogProperties, loading: catalogLoading, error: catalogError, isBackendMode, refresh: refreshProperties } = usePropertyCatalog()
const { submissions } = usePropertySubmissions()
const { isFavorite, toggleFavorite } = useFavoriteProperties()
const { isLoggedIn, user } = useAuth()
const ownListing = computed(() => submissions.value.some(item =>
  `seller-${item.id}` === String(route.params.id) && item.userId === user.value?.id))

const property = computed(() => {
  const id = String(route.params.id)
  if (isBackendMode.value) return catalogProperties.value.find(item => String(item.id) === id) || null

  const staticProperty = demoProperties.find(item => String(item.id) === id)
  if (staticProperty) return staticProperty
  if (!id.startsWith('seller-')) return null

  const submissionId = Number(id.replace('seller-', ''))
  const submission = submissions.value.find(item =>
    Number(item.id) === submissionId && item.status?.trim() === 'Published')
  if (!submission) return null

  return {
    id: `seller-${submission.id}`,
    title: submission.title,
    type: submission.listingPurpose === 'Rent' ? 'For Rent' : 'For Sale',
    price: Number(submission.price),
    location: submission.address,
    bedrooms: submission.bedrooms,
    bathrooms: submission.bathrooms,
    area: submission.area,
    description: submission.description,
    images: [demoProperties[0]?.images?.[0]],
    agent: {
      name: 'Atelier Estate Seller',
      role: 'Property Owner',
      email: submission.contactEmail,
      phone: ''
    }
  }
})

const selectedImage = ref(0)
const propertyImages = computed(() => property.value?.images || [])
const formatPrice = price => new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
  maximumFractionDigits: 0
}).format(price)
const displayPrice = computed(() => {
  if (!property.value) return ''
  const price = formatPrice(property.value.price)
  return property.value.type === 'For Rent' ? `${price} / month` : price
})

function handleFavorite() {
  if (!property.value) return
  if (!isLoggedIn.value) return navigateTo(`/login?redirect=${encodeURIComponent(route.fullPath)}`)
  toggleFavorite(property.value.id)
}

function handleInquiry() {
  if (!property.value) return
  if (!isLoggedIn.value) {
    return navigateTo(`/login?redirect=${encodeURIComponent(`/inquiry?property=${property.value.id}`)}`)
  }
  navigateTo(`/inquiry?property=${property.value.id}`)
}

watch(() => route.params.id, () => { selectedImage.value = 0 })
</script>

<template>
  <section v-if="isBackendMode && catalogLoading" class="not-found">
    <h1>Loading property...</h1>
    <p>Please wait while we retrieve this listing.</p>
  </section>

  <section v-else-if="isBackendMode && catalogError" class="not-found">
    <h1>Unable to load property</h1>
    <p>{{ catalogError }}</p>
    <button type="button" @click="refreshProperties">Try again</button>
  </section>

  <section v-else-if="property" class="details-page">

    <NuxtLink
      :to="property.type === 'For Rent' ? '/rent' : '/buy'"
      class="back-link"
    >
      ← Back to properties
    </NuxtLink>

    <div class="details-heading">
      <div>
        <p class="details-eyebrow">{{ property.type }}</p>
        <h1>{{ property.title }}</h1>
        <p class="details-location">{{ property.location }}</p>
      </div>

      <h2>{{ displayPrice }}</h2>
    </div>

    <div class="details-gallery">
      <div class="main-photo-wrapper">
        <img
          v-if="propertyImages.length"
          class="main-photo"
          :src="propertyImages[selectedImage]"
          :alt="property.title + ' property photo'"
        >

        <div v-else class="no-image">
          Property image unavailable
        </div>

        <button
          type="button"
          class="heart-button"
          :class="{ active: isFavorite(property.id) }"
          :aria-label="isFavorite(property.id)
            ? 'Remove from favorites'
            : 'Add to favorites'"
          :aria-pressed="isFavorite(property.id)"
          @click="handleFavorite"
        >
          <svg
            viewBox="0 0 24 24"
            :fill="isFavorite(property.id) ? 'currentColor' : 'none'"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"/>
          </svg>
        </button>

        <span v-if="propertyImages.length" class="photo-counter">
          PHOTO {{ selectedImage + 1 }} / {{ propertyImages.length }}
        </span>
      </div>

      <div v-if="propertyImages.length > 1" class="thumbnail-list">
        <button
          v-for="(photo, index) in propertyImages"
          :key="photo"
          type="button"
          :class="{ selected: selectedImage === index }"
          @click="selectedImage = index"
          :aria-label="'View property photo ' + (index + 1)"
        >
          <img :src="photo" :alt="'Property photo ' + (index + 1)">
        </button>
      </div>
    </div>

    <div class="details-layout">
      <div class="details-main">
        <p class="details-eyebrow">PROPERTY INFORMATION</p>
        <h2>Property Overview</h2>

        <p class="description">
          {{ property.description }}
        </p>

        <div class="specifications">
          <div>
            <strong>{{ property.bedrooms }}</strong>
            <span>Bedrooms</span>
          </div>

          <div>
            <strong>{{ property.bathrooms }}</strong>
            <span>Bathrooms</span>
          </div>

          <div>
            <strong>{{ property.area }} m²</strong>
            <span>Floor Area</span>
          </div>
        </div>
      </div>

      <aside class="agent-panel">
        <p class="details-eyebrow">PROPERTY CONTACT</p>

        <h2>{{ property.agent?.name || 'Atelier Estate Team' }}</h2>
        <p>{{ property.agent?.role || 'Property Representative' }}</p>

        <button
          type="button"
          class="inquiry-button"
          @click="handleInquiry"
        >
          Send an Inquiry
        </button>

        <p class="contact-note">
          Interested in this property?
          Contact our representative for more information.
        </p>
      </aside>
    </div>
    <ReviewSection v-if="!isBackendMode" :key="route.params.id" :target="`property:${route.params.id}`" :own="ownListing" />
  </section>

  <section v-else class="not-found">
    <h1>Property Not Found</h1>
    <p>This property may no longer be available.</p>
    <NuxtLink to="/buy">Browse properties</NuxtLink>
  </section>
</template>

<style scoped>
.details-page{max-width:1200px;margin:auto;padding:55px 6% 80px;color:#0F172A;background:#F8FAFC}
.back-link{display:inline-block;color:#64748B;font-size:10px;font-weight:700}.back-link:hover{color:#B45309}
.details-heading{display:flex;justify-content:space-between;align-items:end;gap:22px;margin:28px 0}.details-eyebrow{color:#D97706;font-size:9px;font-weight:900;letter-spacing:2px;text-transform:uppercase}
.details-heading h1{font:500 clamp(30px,4vw,44px)/1.15 'Playfair Display',serif;margin:10px 0}.details-location{font-size:11px;color:#64748B}.details-heading h2{font-size:20px;color:#B45309;white-space:nowrap}
.details-gallery{display:grid;grid-template-columns:1fr;gap:12px}.main-photo-wrapper{position:relative;height:clamp(280px,44vw,510px);overflow:hidden;background:#E2E8F0}.main-photo{width:100%;height:100%;object-fit:cover}.no-image{display:grid;place-items:center;height:100%;color:#64748B;font-size:12px}
.heart-button{position:absolute;top:18px;right:18px;width:43px;height:43px;border:0;border-radius:50%;background:white;color:#0F172A;display:grid;place-items:center;cursor:pointer;box-shadow:0 5px 20px #0002}.heart-button svg{width:21px;height:21px}.heart-button.active{color:#D97706}.photo-counter{position:absolute;bottom:16px;left:16px;padding:8px 11px;background:#0F172A;color:white;font-size:8px;font-weight:800;letter-spacing:1px}
.thumbnail-list{display:flex;gap:9px;overflow:auto}.thumbnail-list button{width:92px;height:68px;flex:0 0 auto;padding:0;border:2px solid transparent;background:none;cursor:pointer}.thumbnail-list button.selected{border-color:#F59E0B}.thumbnail-list img{width:100%;height:100%;object-fit:cover}
.details-layout{display:grid;grid-template-columns:1.4fr .75fr;gap:24px;margin:28px 0}.details-main,.agent-panel{padding:27px;background:white;border:1px solid #E2E8F0}.details-main h2,.agent-panel h2{font:500 25px 'Playfair Display',serif;margin:8px 0 14px}.description{color:#64748B;font-size:12px;line-height:1.9;white-space:pre-line}
.specifications{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:25px;padding-top:20px;border-top:1px solid #E2E8F0}.specifications div{display:flex;flex-direction:column;gap:5px}.specifications strong{font:500 23px 'Playfair Display',serif}.specifications span{font-size:9px;color:#64748B}
.agent-panel{background:#0F172A;color:white}.agent-panel h2{margin-top:13px}.agent-panel>p:not(.details-eyebrow){font-size:10px;color:#CBD5E1}.inquiry-button{width:100%;margin-top:23px;padding:14px;background:#F59E0B;border:0;color:#0F172A;font-size:10px;font-weight:900;cursor:pointer}.contact-note{margin-top:14px;line-height:1.7}
.not-found{min-height:60vh;display:grid;place-content:center;text-align:center;padding:30px}.not-found h1{font:500 32px 'Playfair Display',serif}.not-found p{color:#64748B;margin:10px}.not-found a{color:#B45309;font-weight:800;font-size:11px}
@media(max-width:700px){.details-page{padding:38px 5%}.details-heading{align-items:flex-start;flex-direction:column}.details-layout{grid-template-columns:1fr}.details-main,.agent-panel{padding:20px}.specifications{gap:5px}}
</style>
