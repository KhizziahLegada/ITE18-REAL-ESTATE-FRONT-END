
<script setup>
import { properties } from '~/data/properties'

const route = useRoute()

const { submissions } = usePropertySubmissions()
const { isFavorite, toggleFavorite } = useDemoAccount()
const { isLoggedIn, user } = useAuth()
const ownListing = computed(() => submissions.value.some(item =>
  `seller-${item.id}` === String(route.params.id) && item.userId === user.value?.id))

const property = computed(() => {
  const id = String(route.params.id)

  const staticProperty = properties.find(
    item => String(item.id) === id
  )

  if (staticProperty) return staticProperty

  if (!id.startsWith('seller-')) return null

  const submissionId = Number(id.replace('seller-', ''))

  const submission = submissions.value.find(
    item =>
      Number(item.id) === submissionId &&
      item.status?.trim() === 'Published'
  )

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
    images: [properties[0]?.images?.[0]],
    agent: {
      name: 'Prima Estate Seller',
      role: 'Property Owner',
      email: submission.contactEmail,
      phone: ''
    }
  }
})

const selectedImage = ref(0)

const propertyImages = computed(() =>
  property.value?.images?.length
    ? property.value.images
    : []
)

const formatPrice = (price) =>
  new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    maximumFractionDigits: 0
  }).format(price)

const displayPrice = computed(() => {
  if (!property.value) return ''

  const price = formatPrice(property.value.price)

  return property.value.type === 'For Rent'
    ? `${price} / month`
    : price
})

function handleFavorite() {
  if (!property.value) return

  if (!isLoggedIn.value) {
    return navigateTo(
      `/login?redirect=${encodeURIComponent(route.fullPath)}`
    )
  }

  toggleFavorite(property.value.id)
}

function handleInquiry() {
  if (!property.value) return

  if (!isLoggedIn.value) {
    return navigateTo(
      `/login?redirect=${encodeURIComponent(`/inquiry?property=${property.value.id}`)}`
    )
  }

  navigateTo(`/inquiry?property=${property.value.id}`)
}

watch(() => route.params.id, () => {
  selectedImage.value = 0
})
</script>

<template>
  <section v-if="property" class="details-page">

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

        <h2>{{ property.agent?.name || 'Prima Estate Team' }}</h2>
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
    <ReviewSection :key="route.params.id" :target="`property:${route.params.id}`" :own="ownListing" />
  </section>

  <section v-else class="not-found">
    <h1>Property Not Found</h1>
    <p>This property may no longer be available.</p>
    <NuxtLink to="/buy">Browse properties</NuxtLink>
  </section>
</template>

<style scoped>
.details-page {
  max-width: 1250px;
  margin: auto;
  padding: 55px 6%;
}

.back-link {
  color: #64748B;
  font-size: 13px;
  text-decoration: none;
}

.back-link:hover {
  color: #D97706;
}

.details-heading {
  display: flex;
  justify-content: space-between;
  align-items: end;
  gap: 20px;
  margin: 30px 0;
}

.details-eyebrow {
  color: #D97706;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 2px;
  text-transform: uppercase;
}

.details-heading h1 {
  color: #0F172A;
  font: 36px 'Playfair Display', serif;
  margin: 10px 0;
}

.details-location {
  color: #64748B;
  font-size: 14px;
}

.details-heading h2 {
  color: #D97706;
  font-size: 23px;
}

.details-gallery {
  display: grid;
  grid-template-columns: 1fr;
  gap: 12px;
}

.main-photo-wrapper {
  position: relative;
  height: 480px;
  overflow: hidden;
  border-radius: 8px;
  background: #E2E8F0;
}

.main-photo {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.no-image {
  display: grid;
  place-items: center;
  width: 100%;
  height: 100%;
  color: #64748B;
  font-size: 14px;
}

.heart-button {
  position: absolute;
  top: 20px;
  right: 20px;
  width: 49px;
  height: 49px;
  border: none;
  border-radius: 50%;
  background: white;
  color: #0F172A;
  display: grid;
  place-items: center;
  cursor: pointer;
  box-shadow: 0 3px 15px #00000025;
  transition: 0.2s ease;
}

.heart-button svg {
  width: 24px;
  height: 24px;
}

.heart-button:hover {
  transform: scale(1.08);
}

.heart-button.active {
  color: #D97706;
}

.photo-counter {
  position: absolute;
  bottom: 18px;
  left: 18px;
  padding: 9px 12px;
  color: white;
  background: #0F172Abb;
  font-size: 10px;
  letter-spacing: 1px;
}

.thumbnail-list {
  display: flex;
  gap: 12px;
  overflow-x: auto;
}

.thumbnail-list button {
  flex: 0 0 120px;
  height: 85px;
  padding: 0;
  border: 2px solid transparent;
  border-radius: 5px;
  overflow: hidden;
  cursor: pointer;
  background: white;
}

.thumbnail-list button.selected {
  border-color: #D97706;
}

.thumbnail-list img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.details-layout {
  display: grid;
  grid-template-columns: 1fr 300px;
  gap: 40px;
  margin-top: 45px;
}

.details-main h2,
.agent-panel h2 {
  color: #0F172A;
  font-family: 'Playfair Display', serif;
}

.details-main h2 {
  font-size: 29px;
  margin-top: 12px;
}

.description {
  color: #64748B;
  line-height: 1.8;
  margin-top: 15px;
}

.specifications {
  display: flex;
  flex-wrap: wrap;
  gap: 45px;
  margin-top: 30px;
}

.specifications div {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.specifications strong {
  color: #0F172A;
  font-size: 20px;
}

.specifications span {
  color: #64748B;
  font-size: 12px;
}

.agent-panel {
  padding: 25px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 5px 25px #0F172A12;
}

.agent-panel h2 {
  margin: 15px 0 5px;
  font-size: 22px;
}

.agent-panel > p:not(.details-eyebrow) {
  color: #64748B;
  font-size: 13px;
  line-height: 1.7;
}

.inquiry-button {
  display: block;
  width: 100%;
  margin-top: 25px;
  padding: 14px;
  border: none;
  border-radius: 4px;
  background: #0F172A;
  color: white;
  text-align: center;
  cursor: pointer;
  transition: background 0.2s ease;
}

.inquiry-button:hover {
  background: #203650;
}

.contact-note {
  margin-top: 16px;
  font-size: 11px !important;
}

.not-found {
  padding: 100px 20px;
  text-align: center;
}

.not-found a {
  display: inline-block;
  margin-top: 20px;
  color: #D97706;
}

@media (max-width: 700px) {
  .details-heading {
    align-items: flex-start;
    flex-direction: column;
  }

  .details-heading h1 {
    font-size: 29px;
  }

  .main-photo-wrapper {
    height: 280px;
  }

  .details-layout {
    grid-template-columns: 1fr;
  }

  .specifications {
    gap: 20px;
  }
}
</style>
