
<script setup>
import { properties } from '~/data/properties'

const { account, toggleFavorite } = useDemoAccount()
const { submissions } = usePropertySubmissions()

const favoriteProperties = computed(() => {
  const savedIds = new Set(account.value.favorites.map(String))
  const savedStatic = properties.filter(property =>
    savedIds.has(String(property.id))
  )

  const savedSellerListings = submissions.value
    .filter(item =>
      item.status?.trim() === 'Published' &&
      savedIds.has(`seller-${item.id}`)
    )
    .map(item => ({
      id: `seller-${item.id}`,
      title: item.title,
      type: item.listingPurpose === 'Rent' ? 'For Rent' : 'For Sale',
      price: Number(item.price),
      location: item.address,
      bedrooms: item.bedrooms,
      bathrooms: item.bathrooms,
      area: item.area,
      images: [properties[0]?.images?.[0]]
    }))

  return [...savedStatic, ...savedSellerListings]
})

function formatPrice(price, type) {
  const formatted = new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    maximumFractionDigits: 0
  }).format(price)

  return type === 'For Rent' ? `${formatted} / month` : formatted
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
.favorites-page {
  max-width: 1240px;
  min-height: 75vh;
  margin: auto;
  padding: 75px 6%;
  background: #F8FAFC;
}

.page-heading {
  margin-bottom: 42px;
}

.eyebrow {
  color: #D97706;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 3px;
}

.page-heading h1 {
  margin: 13px 0;
  color: #0F172A;
  font: 42px 'Playfair Display', serif;
}

.page-heading > p:last-child {
  color: #64748B;
  font-size: 14px;
}

.results-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 22px;
  padding-bottom: 14px;
  border-bottom: 1px solid #e5e1d8;
  color: #0F172A;
  font-size: 12px;
  font-weight: 600;
}

.results-heading span:last-child {
  color: #D97706;
  font-size: 9px;
  letter-spacing: 2px;
}

.property-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 25px;
}

.property-card {
  overflow: hidden;
  background: #fff;
  border: 1px solid #E2E8F0;
  transition: transform .25s ease, box-shadow .25s ease;
}

.property-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 15px 35px #0F172A12;
}

.property-image {
  position: relative;
  height: 230px;
  overflow: hidden;
  background: #E2E8F0;
}

.property-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform .4s ease;
}

.property-card:hover .property-image img {
  transform: scale(1.04);
}

.property-type {
  position: absolute;
  top: 15px;
  left: 15px;
  padding: 8px 12px;
  background: #0F172A;
  color: white;
  font-size: 9px;
  letter-spacing: 1px;
  text-transform: uppercase;
}

.favorite-button {
  position: absolute;
  top: 13px;
  right: 13px;
  width: 37px;
  height: 37px;
  border: none;
  border-radius: 50%;
  background: white;
  color: #D97706;
  font-size: 19px;
  cursor: pointer;
  transition: background .2s, color .2s;
}

.favorite-button:hover {
  background: #0F172A;
  color: white;
}

.property-content {
  padding: 23px;
}

.price {
  margin-bottom: 10px;
  color: #D97706;
  font-size: 15px;
  font-weight: 700;
}

.property-content h2 {
  margin-bottom: 8px;
  color: #0F172A;
  font: 20px 'Playfair Display', serif;
}

.location {
  color: #89919b;
  font-size: 12px;
}

.property-details {
  display: flex;
  flex-wrap: wrap;
  gap: 15px;
  margin: 20px 0;
  padding: 14px 0;
  border-top: 1px solid #E2E8F0;
  border-bottom: 1px solid #E2E8F0;
  color: #697586;
  font-size: 11px;
}

.view-button {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 13px 15px;
  background: #0F172A;
  color: white;
  font-size: 11px;
  letter-spacing: .5px;
  text-decoration: none;
  transition: background .2s;
}

.view-button:hover {
  background: #D97706;
}

.view-button span {
  font-size: 17px;
}

.empty-state {
  padding: 75px 25px;
  background: white;
  text-align: center;
}

.empty-icon {
  margin-bottom: 20px;
  color: #D97706;
  font-size: 55px;
  line-height: 1;
}

.empty-state h2 {
  margin: 13px 0;
  color: #0F172A;
  font: 30px 'Playfair Display', serif;
}

.empty-state > p:not(.eyebrow) {
  max-width: 430px;
  margin: 0 auto;
  color: #64748B;
  font-size: 13px;
  line-height: 1.8;
}

.empty-actions {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 25px;
}

.empty-actions a {
  padding: 13px 20px;
  background: #0F172A;
  color: white;
  font-size: 11px;
  text-decoration: none;
}

.empty-actions a:last-child {
  border: 1px solid #0F172A;
  background: white;
  color: #0F172A;
}

@media (max-width: 900px) {
  .property-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 600px) {
  .favorites-page {
    padding: 50px 5%;
  }

  .page-heading h1 {
    font-size: 33px;
  }

  .property-grid {
    grid-template-columns: 1fr;
  }

  .property-image {
    height: 220px;
  }
}
</style>
