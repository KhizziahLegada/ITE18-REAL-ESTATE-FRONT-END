
<script setup>
import { properties } from '~/data/properties'

const { submissions } = usePropertySubmissions()
const { isFavorite, toggleFavorite } = useDemoAccount()
const { isLoggedIn } = useAuth()

const fallbackImage = properties.find(
  property => property.type === 'For Rent'
)?.images?.[0] || properties[0]?.images?.[0]

const publishedSellerRentals = computed(() =>
  submissions.value
    .filter(item =>
      item.listingPurpose === 'Rent' &&
      item.status?.trim() === 'Published'
    )
    .map(item => ({
      id: `seller-${item.id}`,
      title: item.title,
      location: item.address,
      price: Number(item.price),
      bedrooms: item.bedrooms,
      bathrooms: item.bathrooms,
      area: item.area,
      images: [fallbackImage],
      leaseDuration: item.leaseDuration || ''
    }))
)

const rentalProperties = computed(() => [
  ...properties.filter(property => property.type === 'For Rent'),
  ...publishedSellerRentals.value
])

const formatPrice = (price) =>
  new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    maximumFractionDigits: 0
  }).format(price)

function handleFavorite(propertyId) {
  if (!isLoggedIn.value) {
    return navigateTo('/login?redirect=/rent')
  }

  toggleFavorite(propertyId)
}
</script>

<template>
  <main class="rent-page">
    <section class="rent-intro">
      <div class="intro-content">
        <p class="eyebrow">A PLACE TO BELONG</p>
        <h1>Find a home<br />that feels <em>like yours.</em></h1>
        <p class="intro-description">
          Discover thoughtfully selected homes and spaces
          available for rent in your preferred location.
        </p>

        <a href="#available-rentals" class="explore-link">
          EXPLORE RENTALS <span>↓</span>
        </a>
      </div>

      <div class="intro-image">
        <img
          src="https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=1400"
          alt="Beautiful modern rental home"
        />
        <div class="image-caption">
          <span>YOUR NEXT CHAPTER STARTS HERE</span>
          <span>ATELIER ESTATE</span>
        </div>
      </div>
    </section>

    <section id="available-rentals" class="rentals-section">
      <div class="section-heading">
        <div>
          <p class="eyebrow">EXPLORE OUR COLLECTION</p>
          <h2>Homes for Rent</h2>
          <p>Find a space that suits your lifestyle.</p>
        </div>

        <span class="listing-count">
          {{ rentalProperties.length }} PROPERTIES
        </span>
      </div>

      <div v-if="rentalProperties.length" class="rental-list">
        <article
          v-for="(property, index) in rentalProperties"
          :key="property.id"
          class="rental-card"
        >
          <div class="rental-image">
            <img
              :src="property.images?.[0] || fallbackImage"
              :alt="property.title"
            />

            <span class="property-tag">AVAILABLE FOR RENT</span>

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
                <path
                  d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"
                />
              </svg>
            </button>

            <span class="image-number">
              {{ String(index + 1).padStart(2, '0') }} /
              {{ String(rentalProperties.length).padStart(2, '0') }}
            </span>
          </div>

          <div class="rental-info">
            <div class="rental-topline">
              <span class="rental-type">RESIDENTIAL · FOR RENT</span>
              <span class="rental-price">
                {{ formatPrice(property.price) }}
                <small>/ month</small>
              </span>
            </div>

            <h3>{{ property.title }}</h3>

            <p class="rental-location">
              <span>LOCATION</span>
              {{ property.location || property.address }}
            </p>

            <p
              v-if="property.leaseDuration"
              class="lease-duration"
            >
              Lease duration: {{ property.leaseDuration }}
            </p>

            <div class="rental-bottom">
              <div class="rental-specs">
                <span>{{ property.bedrooms }} Bedrooms</span>
                <span>{{ property.bathrooms }} Bathrooms</span>
                <span>{{ property.area }} m²</span>
              </div>

              <NuxtLink
                :to="`/property/${property.id}`"
                class="details-link"
              >
                VIEW PROPERTY <span>↗</span>
              </NuxtLink>
            </div>
          </div>
        </article>
      </div>

      <div v-else class="empty-rentals">
        <h3>No rental properties available yet.</h3>
        <p>Please check back later for new rental listings.</p>
      </div>
    </section>

    <section class="rent-closing">
      <p class="eyebrow">THE ATELIER ESTATE EXPERIENCE</p>
      <h2>More than a place.<br />A place to call home.</h2>
      <NuxtLink to="/agents">MEET OUR AGENTS ↗</NuxtLink>
    </section>
  </main>
</template>

<style scoped>
.rent-page {
  background: #F8FAFC;
  color: #0F172A;
}

.rent-intro {
  display: grid;
  grid-template-columns: 0.85fr 1.15fr;
  min-height: 530px;
  padding: 65px 7%;
  gap: 55px;
  align-items: center;
}

.intro-content {
  padding: 20px 0;
}

.eyebrow {
  color: #F59E0B;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 3px;
}

.intro-content h1 {
  font-family: 'Playfair Display', serif;
  font-size: clamp(42px, 5vw, 66px);
  line-height: 1.12;
  font-weight: 400;
  margin: 22px 0;
}

.intro-content h1 em {
  color: #F59E0B;
  font-weight: 400;
}

.intro-description {
  color: #64748B;
  max-width: 390px;
  font-size: 14px;
  line-height: 1.9;
}

.explore-link {
  display: inline-flex;
  gap: 25px;
  align-items: center;
  margin-top: 35px;
  padding-bottom: 10px;
  border-bottom: 1px solid #F59E0B;
  color: #0F172A;
  text-decoration: none;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 1.5px;
}

.explore-link span {
  color: #F59E0B;
  font-size: 17px;
}

.intro-image {
  position: relative;
  height: 400px;
}

.intro-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.image-caption {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 18px 22px;
  display: flex;
  justify-content: space-between;
  gap: 10px;
  background: #0F172Ad9;
  color: white;
  font-size: 9px;
  letter-spacing: 1.5px;
}

.rentals-section {
  padding: 75px 7%;
  background: white;
}

.section-heading {
  display: flex;
  align-items: end;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 35px;
}

.section-heading h2 {
  font-family: 'Playfair Display', serif;
  font-size: 39px;
  font-weight: 400;
  margin: 12px 0;
}

.section-heading > div > p:last-child {
  color: #64748B;
  font-size: 13px;
}

.listing-count {
  color: #64748B;
  font-size: 10px;
  letter-spacing: 1.5px;
  padding-bottom: 8px;
}

.rental-list {
  display: flex;
  flex-direction: column;
  gap: 28px;
}

.rental-card {
  display: grid;
  grid-template-columns: 0.95fr 1.05fr;
  background: #F8FAFC;
  overflow: hidden;
}

.rental-image {
  position: relative;
  min-height: 280px;
  overflow: hidden;
}

.rental-image > img {
  width: 100%;
  height: 100%;
  min-height: 280px;
  object-fit: cover;
  transition: transform 0.5s ease;
}

.rental-card:hover .rental-image > img {
  transform: scale(1.035);
}

.property-tag {
  position: absolute;
  top: 18px;
  left: 18px;
  background: #F8FAFC;
  color: #0F172A;
  padding: 9px 12px;
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 1px;
}

.heart-button {
  position: absolute;
  top: 14px;
  right: 15px;
  width: 43px;
  height: 43px;
  border: none;
  border-radius: 50%;
  background: white;
  color: #0F172A;
  display: grid;
  place-items: center;
  cursor: pointer;
  transition: 0.2s ease;
  box-shadow: 0 3px 12px #00000018;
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

.image-number {
  position: absolute;
  bottom: 15px;
  left: 18px;
  color: white;
  background: #0F172Ab8;
  padding: 7px 10px;
  font-size: 10px;
  letter-spacing: 1px;
}

.rental-info {
  padding: 30px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.rental-topline {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.rental-type {
  color: #64748B;
  font-size: 9px;
  letter-spacing: 1.3px;
}

.rental-price {
  color: #F59E0B;
  font-size: 19px;
  font-weight: 700;
}

.rental-price small {
  color: #64748B;
  font-size: 10px;
  font-weight: 400;
}

.rental-info h3 {
  font-family: 'Playfair Display', serif;
  font-size: 27px;
  font-weight: 400;
  margin: 22px 0 10px;
}

.rental-location {
  color: #64748B;
  font-size: 12px;
  line-height: 1.8;
}

.rental-location span {
  display: block;
  color: #F59E0B;
  font-size: 9px;
  letter-spacing: 1.5px;
  margin-bottom: 4px;
}

.lease-duration {
  color: #64748B;
  font-size: 11px;
  margin-top: 10px;
}

.rental-bottom {
  border-top: 1px solid #e4e1da;
  margin-top: 25px;
  padding-top: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
  flex-wrap: wrap;
}

.rental-specs {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
}

.rental-specs span {
  color: #596575;
  font-size: 10px;
}

.details-link {
  color: #0F172A;
  text-decoration: none;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1px;
  padding-bottom: 5px;
  border-bottom: 1px solid #F59E0B;
}

.details-link span {
  color: #F59E0B;
  margin-left: 5px;
}

.empty-rentals {
  padding: 55px 20px;
  text-align: center;
  background: #F8FAFC;
  color: #0F172A;
}

.empty-rentals p {
  margin-top: 10px;
  color: #64748B;
  font-size: 13px;
}

.rent-closing {
  text-align: center;
  padding: 85px 20px;
  background: #0F172A;
  color: white;
}

.rent-closing h2 {
  font-family: 'Playfair Display', serif;
  font-weight: 400;
  font-size: clamp(32px, 4vw, 48px);
  line-height: 1.25;
  margin: 20px 0 28px;
}

.rent-closing a {
  display: inline-block;
  color: #e0b35e;
  font-size: 10px;
  letter-spacing: 1.5px;
  text-decoration: none;
  border-bottom: 1px solid #e0b35e;
  padding-bottom: 8px;
}

@media (max-width: 800px) {
  .rent-intro {
    grid-template-columns: 1fr;
    padding: 50px 6%;
    gap: 30px;
  }

  .intro-image {
    height: 320px;
  }

  .rental-card {
    grid-template-columns: 1fr;
  }

  .rental-image {
    min-height: 260px;
  }

  .rental-image > img {
    min-height: 260px;
  }
}

@media (max-width: 500px) {
  .section-heading {
    align-items: flex-start;
    flex-direction: column;
  }

  .rental-info {
    padding: 22px;
  }

  .rental-info h3 {
    font-size: 23px;
  }

  .rental-topline {
    align-items: flex-start;
    flex-direction: column;
  }

  .image-caption {
    font-size: 8px;
  }
}
</style>
