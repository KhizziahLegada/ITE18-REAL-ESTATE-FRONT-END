
<script setup>
import { properties } from '~/data/properties'

const route = useRoute()

const { addInquiry } = useDemoAccount()
const { user } = useAuth()
const { submissions } = usePropertySubmissions()

const fallbackImage =
  properties[0]?.images?.[0] ||
  'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=900'

const publishedSellerProperties = computed(() =>
  submissions.value
    .filter(item => item.status?.trim() === 'Published')
    .map(item => ({
      id: `seller-${item.id}`,
      title: item.title,
      type: item.listingPurpose === 'Rent' ? 'For Rent' : 'For Sale',
      price: Number(item.price),
      location: item.address,
      bedrooms: item.bedrooms,
      bathrooms: item.bathrooms,
      area: item.area,
      description: item.description,
      images: [fallbackImage],
      agent: {
        name: 'Prima Estate Seller',
        role: 'Property Owner',
        email: item.contactEmail || '',
        phone: ''
      }
    }))
)

const property = computed(() => {
  const propertyId = String(route.query.property || '')

  if (!propertyId) return null

  return (
    properties.find(item => String(item.id) === propertyId) ||
    publishedSellerProperties.value.find(
      item => String(item.id) === propertyId
    ) ||
    null
  )
})

const fullName = ref(
  `${user.value?.firstName || ''} ${user.value?.lastName || ''}`.trim()
)

const email = ref(user.value?.email || '')
const phone = ref('')
const message = ref('')

const submitted = ref(false)
const error = ref('')

function submitInquiry() {
  error.value = ''
  submitted.value = false

  if (!property.value) {
    error.value = 'The selected property could not be found.'
    return
  }

  if (fullName.value.trim().length < 2) {
    error.value = 'Please enter your full name.'
    return
  }

  if (!email.value.trim()) {
    error.value = 'Please enter your email address.'
    return
  }

  if (!phone.value.trim()) {
    error.value = 'Please enter your contact number.'
    return
  }

  if (message.value.trim().length < 10) {
    error.value = 'Please provide a message with at least 10 characters.'
    return
  }

  addInquiry({
    propertyId: property.value.id,
    propertyTitle: property.value.title,
    customerName: fullName.value.trim(),
    customerEmail: email.value.trim(),
    customerPhone: phone.value.trim(),
    message: message.value.trim()
  })

  submitted.value = true

  message.value = ''
}

const formatPrice = price =>
  new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    maximumFractionDigits: 0
  }).format(Number(price) || 0)
</script>

<template>
  <section class="inquiry-page">
    <div class="inquiry-container">

      <NuxtLink
        v-if="property"
        :to="`/property/${property.id}`"
        class="back-link"
      >
        ← Back to property
      </NuxtLink>

      <div class="inquiry-heading">
        <p class="details-eyebrow">PROPERTY INQUIRY</p>
        <h1>Let's Talk About This Property</h1>
        <p>Send us a message to express your interest.</p>
      </div>

      <div v-if="property" class="inquiry-card">

        <div class="selected-property">
          <img
            :src="property.images?.[0] || fallbackImage"
            :alt="property.title"
          >

          <div>
            <span class="property-type">{{ property.type }}</span>

            <h2>{{ property.title }}</h2>

            <p>{{ property.location }}</p>

            <strong v-if="property.price">
              {{ formatPrice(property.price) }}
            </strong>

            <small>
              Contact: {{ property.agent?.name || 'Prima Estate' }}
            </small>
          </div>
        </div>

        <form
          @submit.prevent="submitInquiry"
          class="inquiry-form"
        >
          <label for="fullName">Full Name</label>

          <input
            id="fullName"
            v-model.trim="fullName"
            type="text"
            autocomplete="name"
            placeholder="Enter your full name"
            required
          >

          <label for="email">Email Address</label>

          <input
            id="email"
            v-model.trim="email"
            type="email"
            autocomplete="email"
            placeholder="Enter your email"
            required
          >

          <label for="phone">Contact Number</label>

          <input
            id="phone"
            v-model.trim="phone"
            type="tel"
            autocomplete="tel"
            placeholder="Enter your contact number"
            required
          >

          <label for="message">Your Inquiry</label>

          <textarea
            id="message"
            v-model.trim="message"
            rows="5"
            minlength="10"
            placeholder="Tell us what you would like to know about this property..."
            required
          ></textarea>

          <p v-if="error" class="form-error" role="alert">
            {{ error }}
          </p>

          <div
            v-if="submitted"
            class="form-success"
            role="status"
          >
            <strong>Inquiry submitted successfully!</strong>
            <p>
              Your inquiry has been saved to your account and is
              available for review in the Admin inquiry management.
            </p>
            <NuxtLink to="/inquiries">
              View My Inquiries →
            </NuxtLink>
          </div>

          <button type="submit" class="inquiry-submit">
            Submit Inquiry
          </button>
        </form>
      </div>

      <div v-else class="missing-property">
        <h2>Property Not Found</h2>

        <p>
          Please select a property before sending an inquiry.
        </p>

        <NuxtLink to="/buy">Browse properties</NuxtLink>
      </div>

    </div>
  </section>
</template>

<style scoped>
.inquiry-page {
  min-height: 80vh;
  padding: 60px 20px;
  background: #F8FAFC;
}

.inquiry-container {
  max-width: 760px;
  margin: auto;
}

.back-link {
  color: #64748B;
  font-size: 13px;
  text-decoration: none;
}

.back-link:hover {
  color: #F59E0B;
}

.inquiry-heading {
  margin: 30px 0;
}

.details-eyebrow {
  color: #F59E0B;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 2px;
}

.inquiry-heading h1 {
  color: #0F172A;
  font: 34px 'Playfair Display', serif;
  margin: 12px 0;
}

.inquiry-heading > p:last-child {
  color: #64748B;
  font-size: 14px;
}

.inquiry-card {
  background: white;
  padding: 30px;
  border-radius: 8px;
  box-shadow: 0 5px 25px #0F172A12;
}

.selected-property {
  display: flex;
  align-items: center;
  gap: 20px;
  padding-bottom: 25px;
  margin-bottom: 25px;
  border-bottom: 1px solid #E2E8F0;
}

.selected-property img {
  width: 125px;
  height: 110px;
  object-fit: cover;
  border-radius: 5px;
}

.selected-property h2 {
  color: #0F172A;
  font-size: 17px;
  margin: 7px 0;
}

.selected-property p,
.selected-property small {
  display: block;
  margin-top: 7px;
  color: #64748B;
  font-size: 12px;
}

.selected-property strong {
  display: block;
  margin-top: 8px;
  color: #F59E0B;
  font-size: 14px;
}

.property-type {
  color: #F59E0B;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1px;
}

.inquiry-form {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.inquiry-form label {
  color: #263447;
  font-size: 13px;
  font-weight: 600;
}

.inquiry-form input,
.inquiry-form textarea {
  width: 100%;
  padding: 13px;
  border: 1px solid #dfe3e8;
  border-radius: 5px;
  outline: none;
  font: inherit;
  font-size: 13px;
}

.inquiry-form input:focus,
.inquiry-form textarea:focus {
  border-color: #F59E0B;
}

.inquiry-form textarea {
  resize: vertical;
}

.inquiry-submit {
  margin-top: 10px;
  padding: 15px;
  border: none;
  border-radius: 5px;
  background: #0F172A;
  color: white;
  cursor: pointer;
  transition: background 0.2s ease;
}

.inquiry-submit:hover {
  background: #203650;
}

.form-error {
  color: #b54747;
  font-size: 13px;
}

.form-success {
  padding: 15px;
  border-radius: 5px;
  background: #edf6ef;
  color: #34734a;
  font-size: 13px;
  line-height: 1.6;
}

.form-success p {
  margin: 5px 0 10px;
}

.form-success a {
  color: #245c38;
  font-weight: 600;
}

.missing-property {
  padding: 40px;
  background: white;
  text-align: center;
  border-radius: 8px;
}

.missing-property p {
  margin: 12px 0;
  color: #64748B;
}

.missing-property a {
  color: #F59E0B;
}

@media (max-width: 500px) {
  .inquiry-card {
    padding: 20px;
  }

  .selected-property {
    align-items: flex-start;
    flex-direction: column;
  }

  .selected-property img {
    width: 100%;
    height: 180px;
  }

  .inquiry-heading h1 {
    font-size: 29px;
  }
}
</style>
