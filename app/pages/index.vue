<script setup>
import { properties as demoProperties } from '~/data/properties'

const { properties: catalogProperties, loading, error, isBackendMode } = usePropertyCatalog()
const { submissions } = usePropertySubmissions()
const search = ref('')
const category = ref('All')

// Seller submissions remain local demonstration data, not backend listings.
const publishedSellerProperties = computed(() =>
  submissions.value
    .filter(item => item.status?.trim() === 'Published' &&
      ['Sale', 'Rent', undefined, null, ''].includes(item.listingPurpose))
    .map(item => ({
      id: `seller-${item.id}`,
      title: item.title,
      type: item.listingPurpose === 'Rent' ? 'For Rent' : 'For Sale',
      price: Number(item.price),
      location: item.address,
      bedrooms: item.bedrooms,
      bathrooms: item.bathrooms,
      area: item.area,
      images: [demoProperties[0]?.images?.[0]],
      description: item.description
    }))
)

const allProperties = computed(() => {
  if (isBackendMode.value) return catalogProperties.value
  const uniqueSellerProperties = publishedSellerProperties.value.filter(sellerProperty =>
    !demoProperties.some(staticProperty =>
      staticProperty.title?.trim().toLowerCase() === sellerProperty.title?.trim().toLowerCase() &&
      staticProperty.location?.trim().toLowerCase() === sellerProperty.location?.trim().toLowerCase()
    )
  )
  return [...demoProperties, ...uniqueSellerProperties]
})

const filteredProperties = computed(() => {
  const keyword = search.value.trim().toLowerCase()
  return allProperties.value.filter(property => {
    const matchesSearch = property.title.toLowerCase().includes(keyword) ||
      property.location.toLowerCase().includes(keyword)
    const matchesCategory = category.value === 'All' || property.type === category.value
    return matchesSearch && matchesCategory
  })
})

const formatPrice = price => new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
  maximumFractionDigits: 0
}).format(price)
</script>

<template>
  <main class="atelier-home">
    <section class="home-hero">
      <div class="hero-copy">
        <p class="home-kicker"><span></span> A BETTER WAY TO FIND HOME</p>
        <h1>Find a place<br>to <em>belong.</em></h1>
        <p class="hero-lede">Thoughtfully selected homes and properties, made easier to discover. Your next chapter starts with the right address.</p>
        <div class="hero-actions">
          <NuxtLink to="/buy" class="home-primary-btn">Explore properties <span>↗</span></NuxtLink>
          <NuxtLink to="/agents" class="home-text-link">Meet our agents <span>→</span></NuxtLink>
        </div>
        <div class="hero-proof">
          <div><strong>Curated</strong><span>Property collection</span></div>
          <i></i>
          <div><strong>Local</strong><span>Market knowledge</span></div>
          <i></i>
          <div><strong>Personal</strong><span>Support throughout</span></div>
        </div>
      </div>
      <div class="hero-visual">
        <img src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1600" alt="Contemporary home with a warm, welcoming interior">
        <div class="hero-image-caption"><span>THE ART OF FINDING HOME</span><strong>Spaces for life's next chapter.</strong></div>
        <div class="hero-index"><strong>01</strong><span> / 03</span></div>
        <div class="hero-accent"></div>
      </div>
      <div class="hero-side-note">ATELIER ESTATE <span>·</span> PROPERTY, CONSIDERED</div>
    </section>

    <section class="home-search-wrap" aria-label="Find a property">
      <div class="home-search-intro">
        <span>START YOUR SEARCH</span>
        <strong>What are you looking for?</strong>
      </div>
      <div class="home-search-controls">
        <label class="home-search-field">
          <span>KEYWORD OR LOCATION</span>
          <input v-model="search" type="search" placeholder="Try Butuan City or Modern Home">
        </label>
        <label class="home-search-field">
          <span>PROPERTY TYPE</span>
          <select v-model="category">
            <option value="All">All properties</option>
            <option value="For Sale">For sale</option>
            <option value="For Rent">For rent</option>
          </select>
        </label>
        <a href="#featured-homes" class="home-search-button">Find a property <span>↗</span></a>
      </div>
    </section>

    <section id="featured-homes" class="home-featured">
      <div class="home-section-heading">
        <div><p class="home-kicker dark"><span></span> THE ATELIER COLLECTION</p><h2>Find your <em>place.</em></h2></div>
        <p>Explore homes chosen to help you take the next step, whether you're looking to settle in or start fresh.</p>
      </div>
      <div v-if="filteredProperties.length" class="home-property-grid">
        <article v-for="(property, index) in filteredProperties" :key="property.id" class="home-property-card">
          <NuxtLink :to="`/property/${property.id}`" class="home-property-image">
            <img :src="property.images?.[0]" :alt="property.title">
            <span class="home-property-tag">{{ property.type === 'For Sale' ? 'FOR SALE' : 'FOR RENT' }}</span>
            <span class="home-property-number">0{{ index + 1 }}</span>
          </NuxtLink>
          <div class="home-property-body">
            <p class="home-property-location">{{ property.location }}</p>
            <h3><NuxtLink :to="`/property/${property.id}`">{{ property.title }}</NuxtLink></h3>
            <div class="home-property-meta"><span>{{ property.bedrooms }} beds</span><i></i><span>{{ property.bathrooms }} baths</span><i></i><span>{{ property.area }} sqm</span></div>
            <div class="home-property-foot"><strong>{{ formatPrice(property.price) }}</strong><NuxtLink :to="`/property/${property.id}`">View details <span>↗</span></NuxtLink></div>
          </div>
        </article>
      </div>
      <div v-else class="home-empty">
        <h3>No matching properties yet.</h3><p>Try a different keyword or property type.</p>
        <button type="button" @click="search = ''; category = 'All'">Clear search</button>
      </div>
      <div class="home-view-all"><span>DISCOVER MORE POSSIBILITIES</span><NuxtLink to="/buy">View all properties <span>↗</span></NuxtLink></div>
    </section>

    <section class="home-story">
      <div class="story-image"><img src="https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=1400" alt="Sunlit modern home interior"><span>DESIGNED AROUND THE WAY YOU LIVE</span></div>
      <div class="story-copy"><p class="home-kicker"><span></span> A MORE PERSONAL PROPERTY JOURNEY</p><h2>Not just a house.<br><em>Your next beginning.</em></h2><p>Finding a property is about more than square meters and listing prices. It's about the life you want to build. Atelier Estate brings property seekers and real estate professionals together in one welcoming place.</p><NuxtLink to="/agents" class="home-outline-btn">Get to know our team <span>↗</span></NuxtLink></div>
    </section>

    <section class="home-cta">
      <div><p class="home-kicker"><span></span> YOUR NEXT CHAPTER STARTS HERE</p><h2>Let's find somewhere<br>you'll love coming home to.</h2></div>
      <div class="home-cta-actions"><NuxtLink to="/buy" class="home-primary-btn">Browse properties <span>↗</span></NuxtLink><NuxtLink to="/register" class="home-cta-secondary">Create an account</NuxtLink></div>
      <span class="cta-watermark">ATELIER.</span>
    </section>
  </main>
</template>

<style scoped>
.atelier-home{background:#F8FAFC;color:#0F172A;overflow:hidden}
.home-hero{min-height:610px;padding:76px 7% 86px;display:grid;grid-template-columns:.92fr 1.08fr;gap:6%;align-items:center;position:relative;background:#F8FAFC}
.hero-copy{max-width:560px;padding:12px 0 24px;position:relative;z-index:2}
.home-kicker{display:flex;align-items:center;gap:11px;color:#F59E0B;font-size:10px;font-weight:800;letter-spacing:2.2px}
.home-kicker>span{display:inline-block;width:27px;height:2px;background:#F59E0B}
.home-kicker.dark{color:#64748B}
.home-kicker.dark>span{background:#F59E0B}
.hero-copy h1{margin:26px 0 20px;font:500 clamp(58px,7vw,94px)/.99 'Playfair Display',serif;letter-spacing:-2.5px;color:#0F172A}
.hero-copy h1 em,.home-section-heading h2 em,.story-copy h2 em{color:#D97706;font-weight:400}
.hero-lede{max-width:435px;color:#475569;font-size:15px;line-height:1.9}
.hero-actions{display:flex;align-items:center;gap:28px;margin-top:31px;flex-wrap:wrap}
.home-primary-btn{display:inline-flex;align-items:center;justify-content:center;gap:25px;padding:16px 21px;background:#F59E0B;color:#0F172A;font-size:12px;font-weight:800;transition:.2s ease}
.home-primary-btn:hover{background:#FBBF24;transform:translateY(-2px)}
.home-primary-btn span,.home-text-link span{font-size:17px}
.home-text-link{color:#0F172A;font-size:12px;font-weight:700}
.home-text-link span{margin-left:8px;color:#D97706}
.hero-proof{display:flex;align-items:center;gap:19px;margin-top:64px}
.hero-proof div{display:flex;flex-direction:column;gap:5px}
.hero-proof strong{font:600 15px 'Playfair Display',serif}
.hero-proof span{font-size:9px;color:#64748B}
.hero-proof>i{height:31px;width:1px;background:#CBD5E1}
.hero-visual{height:465px;position:relative;margin-right:18px}
.hero-visual>img{width:100%;height:100%;object-fit:cover;display:block}
.hero-image-caption{position:absolute;left:0;bottom:0;padding:21px 25px;background:#0F172A;color:white;display:flex;flex-direction:column;gap:8px}
.hero-image-caption span{font-size:8px;letter-spacing:2px;color:#F59E0B;font-weight:800}
.hero-image-caption strong{font:400 17px 'Playfair Display',serif}
.hero-index{position:absolute;top:22px;right:22px;background:#fff;padding:12px 15px;font-size:10px;color:#64748B}
.hero-index strong{color:#0F172A}
.hero-accent{position:absolute;z-index:-1;right:-18px;bottom:-18px;width:48%;height:50%;background:#F59E0B}
.hero-side-note{position:absolute;right:2.5%;top:50%;writing-mode:vertical-rl;transform:translateY(-50%);font-size:8px;letter-spacing:2px;color:#64748B}
.hero-side-note span{color:#F59E0B}
.home-search-wrap{position:relative;z-index:3;margin:-35px 7% 0;padding:23px 27px;background:white;box-shadow:0 18px 55px #0F172A12;display:grid;grid-template-columns:.72fr 1.8fr;gap:25px;align-items:center;border:1px solid #E2E8F0}
.home-search-intro{display:flex;flex-direction:column;gap:8px}
.home-search-intro span,.home-search-field>span{font-size:8px;font-weight:800;letter-spacing:1.5px;color:#64748B}
.home-search-intro strong{font:400 19px 'Playfair Display',serif}
.home-search-controls{display:grid;grid-template-columns:1.25fr .8fr auto;gap:15px;align-items:end}
.home-search-field{display:flex;flex-direction:column;gap:8px;min-width:0}
.home-search-field input,.home-search-field select{width:100%;height:43px;border:0;border-bottom:1px solid #CBD5E1;background:white;color:#334155;font:inherit;font-size:12px;outline:none}
.home-search-field input:focus,.home-search-field select:focus{border-color:#F59E0B}
.home-search-button{height:43px;display:flex;align-items:center;gap:22px;padding:0 16px;background:#0F172A;color:white;font-size:11px;font-weight:700;white-space:nowrap}
.home-search-button span{color:#F59E0B;font-size:16px}
.home-featured{padding:100px 7% 90px}
.home-section-heading{display:flex;justify-content:space-between;align-items:end;gap:35px;margin-bottom:35px}
.home-section-heading h2,.story-copy h2{margin-top:16px;font:500 clamp(38px,4.5vw,56px)/1.12 'Playfair Display',serif;letter-spacing:-1px}
.home-section-heading>p{max-width:390px;color:#64748B;font-size:13px;line-height:1.85}
.home-property-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px}
.home-property-card{background:#fff;border:1px solid #E2E8F0;transition:transform .25s,box-shadow .25s}
.home-property-card:hover{transform:translateY(-5px);box-shadow:0 18px 42px #0F172A12}
.home-property-image{height:245px;display:block;position:relative;overflow:hidden;background:#E2E8F0}
.home-property-image img{width:100%;height:100%;object-fit:cover;transition:transform .5s}
.home-property-card:hover .home-property-image img{transform:scale(1.045)}
.home-property-tag{position:absolute;left:15px;top:15px;padding:8px 10px;background:#F59E0B;color:#0F172A;font-size:8px;font-weight:900;letter-spacing:1px}
.home-property-number{position:absolute;right:15px;bottom:13px;color:white;font:italic 19px 'Playfair Display',serif;text-shadow:0 2px 9px #000}
.home-property-body{padding:21px}
.home-property-location{color:#64748B;font-size:10px;letter-spacing:.3px}
.home-property-body h3{margin:9px 0 15px;font:500 21px 'Playfair Display',serif;color:#0F172A}
.home-property-body h3 a{color:inherit}
.home-property-meta{display:flex;align-items:center;gap:10px;color:#64748B;font-size:10px}
.home-property-meta i{width:3px;height:3px;border-radius:50%;background:#F59E0B}
.home-property-foot{display:flex;align-items:center;justify-content:space-between;gap:12px;border-top:1px solid #E2E8F0;margin-top:20px;padding-top:17px}
.home-property-foot strong{font-size:14px;color:#0F172A}
.home-property-foot>a{font-size:10px;font-weight:800;color:#0F172A}
.home-property-foot>a span{color:#D97706;margin-left:5px}
.home-view-all{display:flex;justify-content:space-between;align-items:center;margin-top:29px;padding-top:20px;border-top:1px solid #E2E8F0}
.home-view-all>span{font-size:8px;letter-spacing:1.7px;color:#64748B;font-weight:800}
.home-view-all>a{font-size:11px;font-weight:800;color:#0F172A}
.home-view-all>a span{color:#D97706;margin-left:8px}
.home-empty{padding:55px;text-align:center;background:white;border:1px solid #E2E8F0}
.home-empty p{color:#64748B;margin:10px 0 20px;font-size:13px}
.home-empty button{background:#0F172A;color:white;padding:12px 18px;font-size:11px}
.home-story{display:grid;grid-template-columns:1.02fr .98fr;align-items:center;background:#fff}
.story-image{height:480px;position:relative}
.story-image img{width:100%;height:100%;object-fit:cover}
.story-image>span{position:absolute;bottom:20px;left:7%;padding:11px 14px;background:#0F172A;color:white;font-size:8px;letter-spacing:1.6px}
.story-copy{padding:65px 12%}
.story-copy h2{font-size:clamp(36px,4vw,51px)}
.story-copy>p:not(.home-kicker){margin-top:22px;color:#64748B;font-size:13px;line-height:1.95}
.home-outline-btn{display:inline-flex;gap:24px;align-items:center;margin-top:27px;padding:14px 17px;border:1px solid #CBD5E1;color:#0F172A;font-size:11px;font-weight:800}
.home-outline-btn span{color:#D97706}
.home-cta{position:relative;overflow:hidden;display:flex;justify-content:space-between;align-items:center;gap:30px;padding:72px 7%;background:#0F172A;color:white}
.home-cta h2{position:relative;z-index:1;margin-top:17px;font:400 clamp(35px,4.3vw,53px)/1.15 'Playfair Display',serif}
.home-cta-actions{position:relative;z-index:1;display:flex;flex-direction:column;align-items:flex-start;gap:18px}
.home-cta-secondary{color:#E2E8F0;font-size:11px;border-bottom:1px solid #64748B;padding-bottom:5px}
.cta-watermark{position:absolute;right:3%;bottom:-60px;font:700 180px 'Playfair Display',serif;color:#FFFFFF08;pointer-events:none}
@media(max-width:900px){.home-hero{grid-template-columns:1fr 1fr;padding-left:5%;padding-right:5%;gap:4%}.hero-visual{height:410px}.hero-side-note{display:none}.home-search-wrap{margin-left:5%;margin-right:5%;grid-template-columns:1fr}.home-search-controls{grid-template-columns:1fr 1fr auto}.home-featured{padding-left:5%;padding-right:5%}.home-property-grid{gap:15px}.home-property-image{height:205px}.home-story .story-copy{padding:45px 8%}}
@media(max-width:650px){.home-hero{display:flex;flex-direction:column;align-items:stretch;padding:52px 6% 65px;gap:35px}.hero-copy h1{font-size:64px}.hero-lede{font-size:13px}.hero-proof{gap:12px;margin-top:40px}.hero-proof span{font-size:8px}.hero-visual{height:330px;margin-right:10px}.home-search-wrap{margin:-24px 5% 0;padding:20px;gap:18px}.home-search-controls{grid-template-columns:1fr}.home-search-button{justify-content:space-between}.home-featured{padding:70px 6%}.home-section-heading{align-items:flex-start;flex-direction:column;gap:14px}.home-property-grid{grid-template-columns:1fr}.home-property-image{height:245px}.home-story{grid-template-columns:1fr}.story-image{height:310px}.story-copy{padding:45px 7%}.home-cta{padding:55px 7%;align-items:flex-start;flex-direction:column}.home-cta-actions{gap:15px}.home-view-all{align-items:flex-start;flex-direction:column;gap:12px}}
</style>
