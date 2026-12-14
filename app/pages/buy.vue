
<script setup>
import { properties } from '~/data/properties'

const { isFavorite, toggleFavorite } = useDemoAccount()
const { isLoggedIn } = useAuth()
const { submissions } = usePropertySubmissions()

const publishedProperties = computed(() =>
  submissions.value
    .filter(item =>
      item.status?.trim() === 'Published' &&
      (!item.listingPurpose || item.listingPurpose === 'Sale')
    )
    .map(item => ({
      id: `seller-${item.id}`,
      title: item.title,
      type: 'For Sale',
      price: Number(item.price),
      location: item.address,
      bedrooms: item.bedrooms,
      bathrooms: item.bathrooms,
      area: item.area,
      description: item.description,
      images: [properties[0]?.images?.[0]],
      agent: {
        name: 'Atelier Estate Seller',
        role: 'Property Owner',
        email: item.contactEmail,
        phone: ''
      }
    }))
)

const saleProperties = computed(() => {
  const staticProperties = properties.filter(
    property => property.type === 'For Sale'
  )

  const uniqueSellerProperties = publishedProperties.value.filter(
    sellerProperty =>
      !staticProperties.some(staticProperty =>
        staticProperty.title?.trim().toLowerCase() ===
          sellerProperty.title?.trim().toLowerCase() &&
        staticProperty.location?.trim().toLowerCase() ===
          sellerProperty.location?.trim().toLowerCase()
      )
  )

  return [...staticProperties, ...uniqueSellerProperties]
})

const formatPrice = price =>
  new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    maximumFractionDigits: 0
  }).format(price)

function handleFavorite(propertyId) {
  if (!isLoggedIn.value) {
    return navigateTo('/login?redirect=/buy')
  }

  toggleFavorite(propertyId)
}
</script>

<template>
  <main class="catalog-page">
    <section class="catalog-heading">
      <p class="eyebrow">DISCOVER YOUR NEXT ADDRESS</p>
      <h1>Find a place to call your own.</h1>
      <p>
        Explore thoughtfully selected properties and discover
        a home that fits your lifestyle.
      </p>
    </section>

    <section class="catalog-section">
      <div class="section-top">
        <div>
          <p class="section-label">ATELIER ESTATE COLLECTION</p>
          <h2>Properties for Sale</h2>
        </div>

        <span>{{ saleProperties.length }} PROPERTIES</span>
      </div>

      <div v-if="saleProperties.length" class="catalog-grid">
        <article
          v-for="property in saleProperties"
          :key="property.id"
          class="catalog-card"
        >
          <div class="property-image">
            <img
              :src="property.images?.[0] || 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=900'"
              :alt="property.title"
              @error="event => {
                event.target.src = 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=900'
              }"
            >

            <span class="sale-label">FOR SALE</span>

            <button
              type="button"
              class="heart-button"
              :class="{ active: isFavorite(property.id) }"
              :aria-label="isFavorite(property.id)
                ? 'Remove from favorites'
                : 'Add to favorites'"
              :aria-pressed="isFavorite(property.id)"
              @click="handleFavorite(property.id)"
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
          </div>

          <div class="catalog-content">
            <p class="property-price">
              {{ formatPrice(property.price) }}
            </p>

            <h3>{{ property.title }}</h3>

            <p class="property-location">
              {{ property.location }}
            </p>

            <div class="property-details">
              <span>{{ property.bedrooms }} Bedrooms</span>
              <span>{{ property.bathrooms }} Bathrooms</span>
              <span>{{ property.area }} sqm</span>
            </div>

            <NuxtLink
              :to="`/property/${property.id}`"
              class="property-button"
            >
              View Property <span>↗</span>
            </NuxtLink>
          </div>
        </article>
      </div>

      <div v-else class="empty-listings">
        <h3>No properties available yet.</h3>
        <p>Please check back later for new listings.</p>
      </div>
    </section>
  </main>
</template>

<style scoped>
.catalog-page {
  min-height: 75vh;
  background: #F8FAFC;
}

.catalog-heading {
  padding: 75px 7% 65px;
  background: #0F172A;
  color: white;
}

.eyebrow,
.section-label {
  color: #F59E0B;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 2.5px;
}

.catalog-heading h1 {
  max-width: 650px;
  font: 400 clamp(38px, 5vw, 57px)/1.2 'Playfair Display', serif;
  margin: 20px 0;
}

.catalog-heading > p:last-child {
  color: #c3cbd4;
  font-size: 14px;
  line-height: 1.8;
  max-width: 480px;
}

.catalog-section {
  padding: 65px 7% 85px;
}

.section-top {
  display: flex;
  justify-content: space-between;
  align-items: end;
  gap: 20px;
  margin-bottom: 30px;
}

.section-top h2 {
  color: #0F172A;
  font: 400 35px 'Playfair Display', serif;
  margin-top: 10px;
}

.section-top > span {
  color: #64748B;
  font-size: 10px;
  letter-spacing: 1.5px;
}

.catalog-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 25px;
}

.catalog-card {
  background: white;
  overflow: hidden;
  box-shadow: 0 5px 25px #0F172A0c;
}

.property-image {
  position: relative;
  height: 245px;
  overflow: hidden;
}

.property-image > img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.4s ease;
}

.catalog-card:hover .property-image > img {
  transform: scale(1.04);
}

.sale-label {
  position: absolute;
  top: 16px;
  left: 16px;
  background: #F8FAFC;
  color: #0F172A;
  padding: 8px 11px;
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 1px;
}

.heart-button {
  position: absolute;
  top: 13px;
  right: 14px;
  width: 42px;
  height: 42px;
  border: none;
  border-radius: 50%;
  background: white;
  color: #0F172A;
  display: grid;
  place-items: center;
  cursor: pointer;
  box-shadow: 0 3px 12px #00000018;
  transition: 0.2s ease;
}

.heart-button svg {
  width: 21px;
  height: 21px;
}

.heart-button:hover {
  transform: scale(1.08);
}

.heart-button.active {
  color: #F59E0B;
}

.catalog-content {
  padding: 23px;
}

.property-price {
  color: #F59E0B;
  font-weight: 700;
  font-size: 16px;
}

.catalog-content h3 {
  color: #0F172A;
  font: 400 21px 'Playfair Display', serif;
  margin: 12px 0 8px;
}

.property-location {
  color: #64748B;
  font-size: 12px;
}

.property-details {
  display: flex;
  flex-wrap: wrap;
  gap: 18px;
  margin: 22px 0;
  color: #596575;
  font-size: 11px;
}

.property-button {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 13px 15px;
  background: #0F172A;
  color: white;
  text-decoration: none;
  font-size: 11px;
  transition: background 0.2s ease;
}

.property-button:hover {
  background: #203650;
}

.property-button span {
  color: #F59E0B;
}

.empty-listings {
  padding: 55px 20px;
  text-align: center;
  background: white;
  color: #0F172A;
}

.empty-listings p {
  margin-top: 10px;
  color: #64748B;
  font-size: 13px;
}

@media (max-width: 950px) {
  .catalog-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 600px) {
  .catalog-heading {
    padding: 55px 6%;
  }

  .catalog-section {
    padding: 45px 6%;
  }

  .catalog-grid {
    grid-template-columns: 1fr;
  }

  .section-top {
    align-items: flex-start;
    flex-direction: column;
  }

  .property-image {
    height: 250px;
  }
}
</style>
