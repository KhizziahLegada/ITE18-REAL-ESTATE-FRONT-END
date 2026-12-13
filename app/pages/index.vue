
<script setup>
import { properties } from '~/data/properties'

const search = ref('')
const category = ref('All')

const filteredProperties = computed(() => {
  return properties.filter(property => {
    const keyword = search.value.toLowerCase()

    const matchesSearch =
      property.title.toLowerCase().includes(keyword) ||
      property.location.toLowerCase().includes(keyword)

    const matchesCategory =
      category.value === 'All' ||
      property.type === category.value

    return matchesSearch && matchesCategory
  })
})

const formatPrice = (price) => {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    maximumFractionDigits: 0
  }).format(price)
}
</script>

<template>
  <div>
    <section class="hero" id="home">
      <div class="hero-overlay"></div>

      <div class="hero-content">
        <p class="eyebrow">FIND YOUR PLACE IN THE WORLD</p>

        <h1>
          Discover a Place<br />
          <span>You'll Call Home.</span>
        </h1>

        <p class="hero-description">
          Explore thoughtfully selected properties and
          find the perfect space for your next chapter.
        </p>

        <a href="#properties" class="gold-button">
          Explore Properties →
        </a>
      </div>
    </section>

    <section class="search-section">
      <div class="search-box">
        <div class="search-field">
          <label>Search Property</label>
          <input
            v-model="search"
            type="search"
            placeholder="Enter property or location"
          />
        </div>

        <div class="search-field">
          <label>Listing Type</label>
          <select v-model="category">
            <option>All</option>
            <option>For Sale</option>
            <option>For Rent</option>
          </select>
        </div>

        <a href="#properties" class="search-button">
          Search
        </a>
      </div>
    </section>

    <section class="properties-section" id="properties">
      <div class="section-heading">
        <div>
          <p class="eyebrow dark-eyebrow">OUR PROPERTY COLLECTION</p>
          <h2>Featured Properties</h2>
          <p>Find a space that matches your lifestyle.</p>
        </div>
      </div>

      <div v-if="filteredProperties.length" class="property-grid">
        <article
          v-for="property in filteredProperties"
          :key="property.id"
          class="property-card"
        >
          <div class="property-image">
            <img :src="property.images[0]" :alt="property.title" />

            <span class="property-status">
              {{ property.type }}
            </span>
          </div>

          <div class="property-information">
            <p class="property-location">
              {{ property.location }}
            </p>

            <h3><NuxtLink :to="`/property/${property.id}`">{{ property.title }}</NuxtLink></h3>

            <div class="property-features">
              <span>{{ property.bedrooms }} Bedrooms</span>
              <span>{{ property.bathrooms }} Bathrooms</span>
              <span>{{ property.area }} sqm</span>
            </div>

            <div class="property-bottom">
              <strong>{{ formatPrice(property.price) }}</strong>
              <NuxtLink :to="`/property/${property.id}`">View details</NuxtLink>
            </div>
          </div>
        </article>
      </div>

      <div v-else class="empty-results">
        <h3>No properties found.</h3>
        <p>Try another search term or listing category.</p>
        <button @click="search = ''; category = 'All'">
          Clear Filters
        </button>
      </div>
    </section>

    <section class="about-section" id="about">
      <div>
        <p class="eyebrow dark-eyebrow">ABOUT PRIMA</p>
        <h2>More Than Just a Property.<br />A Place to Belong.</h2>
      </div>

      <p>
        Prima Estate brings property seekers and real estate
        professionals together through a simple and accessible
        property browsing experience.
      </p>
    </section>

    <section class="account-section" id="account">
      <h2>Ready to Find Your Next Home?</h2>
      <p>Start exploring properties with Prima Estate.</p>
      <NuxtLink to="/login" class="gold-button">
        Get Started →
      </NuxtLink>
    </section>
  </div>
</template>
