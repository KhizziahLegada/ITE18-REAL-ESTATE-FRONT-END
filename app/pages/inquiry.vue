
<script setup>
definePageMeta({ middleware: ['auth'] })
import { properties as demoProperties } from '~/data/properties'
const route = useRoute()
const { addInquiry } = useDemoAccount()
const { user, accessToken, backendEnabled } = useAuth()
const api = useAtelierApi()
const { properties: catalogProperties, loading: catalogLoading, error: catalogError } = usePropertyCatalog()
const { submissions } = usePropertySubmissions()
const fallbackImage = demoProperties[0]?.images?.[0] || 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=900'

const publishedSellerProperties = computed(() => submissions.value.filter(item =>
  item.status?.trim() === 'Published'
).map(item => ({
  id: 'seller-' + item.id, title: item.title,
  type: item.listingPurpose === 'Rent' ? 'For Rent' : 'For Sale',
  price: Number(item.price), location: item.address,
  bedrooms: item.bedrooms, bathrooms: item.bathrooms, area: item.area,
  description: item.description, images: [fallbackImage],
  agent: { name: 'Atelier Estate Seller', role: 'Property Owner', email: item.contactEmail || '', phone: '' }
})))

const property = computed(() => {
  const id = String(route.query.property || '')
  if (!id) return null
  if (backendEnabled.value) return catalogProperties.value.find(item => String(item.id) === id) || null
  return demoProperties.find(item => String(item.id) === id) ||
    publishedSellerProperties.value.find(item => String(item.id) === id) || null
})

const fullName = ref((user.value?.firstName || '') + ' ' + (user.value?.lastName || ''))
const email = ref(user.value?.email || '')
const phone = ref(user.value?.phone || '')
const message = ref('')
const submitted = ref(false)
const submitting = ref(false)
const error = ref('')

async function submitInquiry() {
  error.value = ''
  if (!user.value) return navigateTo('/login?redirect=' + encodeURIComponent(route.fullPath))
  submitted.value = false
  if (!property.value) return error.value = 'The selected property could not be found.'
  if (!backendEnabled.value && fullName.value.trim().length < 2) return error.value = 'Please enter your full name.'
  if (!backendEnabled.value && !email.value.trim()) return error.value = 'Please enter your email address.'
  if (!backendEnabled.value && !phone.value.trim()) return error.value = 'Please enter your contact number.'
  if (message.value.trim().length < 10) return error.value = 'Please provide a message with at least 10 characters.'

  submitting.value = true
  try {
    if (backendEnabled.value) {
      await api.post('/inquiries', {
        property_id: Number(property.value.id),
        message: message.value.trim(),
        contact_email: email.value.trim()
      }, { token: accessToken.value })
    } else {
      const saved = addInquiry({
        propertyId: property.value.id, propertyTitle: property.value.title,
        customerName: fullName.value.trim(), customerEmail: email.value.trim(),
        customerPhone: phone.value.trim(), message: message.value.trim()
      })
      if (!saved) throw new Error('Please sign in before submitting an inquiry.')
    }
    submitted.value = true
    message.value = ''
  } catch (cause) {
    error.value = cause?.data?.message || cause?.message || 'Unable to submit your inquiry.'
  } finally {
    submitting.value = false
  }
}

const formatPrice = price => new Intl.NumberFormat('en-PH', {
  style: 'currency', currency: 'PHP', maximumFractionDigits: 0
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

      <p v-if="catalogLoading" role="status">Loading property details...</p><p v-else-if="catalogError" class="form-error" role="alert">{{ catalogError }}</p><div v-if="property" class="inquiry-card">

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
              Contact: {{ property.agent?.name || 'Atelier Estate' }}
            </small>
          </div>
        </div>

        <form
          @submit.prevent="submitInquiry"
          class="inquiry-form"
        >
          <template v-if="!backendEnabled">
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

          </template>
          <p v-else class="account-contact-note">Your signed-in account will be associated with this inquiry. The connected API records your contact email and message.</p>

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
              Your inquiry has been submitted and is available in your inquiry history.
            </p>
            <NuxtLink to="/inquiries">
              View My Inquiries →
            </NuxtLink>
          </div>

          <button type="submit" class="inquiry-submit" :disabled="submitting">
            {{ submitting ? "Submitting..." : "Submit Inquiry" }}
          </button>
        </form>
      </div>

      <div v-else-if="!catalogLoading" class="missing-property">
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
.inquiry-page{min-height:80vh;padding:55px 20px 75px;background:#F8FAFC;color:#0F172A}.inquiry-container{max-width:850px;margin:auto}
.back-link{font-size:10px;color:#64748B;font-weight:700}.back-link:hover{color:#B45309}
.inquiry-heading{margin:26px 0}.details-eyebrow{font-size:9px;color:#D97706;font-weight:800;letter-spacing:2px}.inquiry-heading h1{font:500 clamp(30px,4vw,40px) 'Playfair Display',serif;margin:10px 0}.inquiry-heading>p:last-child{font-size:12px;color:#64748B}
.inquiry-card{display:grid;grid-template-columns:.8fr 1.2fr;background:white;border:1px solid #E2E8F0;box-shadow:0 16px 45px #0F172A0A}
.selected-property{padding:24px;background:#0F172A;color:white;display:flex;flex-direction:column;gap:13px}.selected-property img{width:100%;height:190px;object-fit:cover}
.selected-property h2{font:500 22px 'Playfair Display',serif}.selected-property p,.selected-property small{font-size:10px;color:#CBD5E1}.selected-property strong{font-size:14px;color:#F59E0B}.property-type{font-size:8px;color:#F59E0B;font-weight:800;letter-spacing:1px}
.inquiry-form{display:flex;flex-direction:column;gap:9px;padding:27px}.inquiry-form label{font-size:10px;font-weight:800;color:#334155;margin-top:4px}
.inquiry-form input,.inquiry-form textarea{width:100%;padding:12px 13px;border:1px solid #CBD5E1;background:#F8FAFC;color:#0F172A;font:inherit;font-size:11px;outline:none}.inquiry-form input:focus,.inquiry-form textarea:focus{border-color:#F59E0B;box-shadow:0 0 0 3px #F59E0B20}
.form-error{padding:10px;background:#FEF2F2;color:#991B1B;font-size:10px}.account-contact-note{padding:11px;background:#F1F5F9;color:#475569;font-size:10px;line-height:1.6}.form-success{padding:13px;background:#F0FDF4;color:#166534;font-size:10px}.form-success p{margin:6px 0;line-height:1.6}.form-success a{font-weight:800}
.inquiry-submit{margin-top:8px;padding:14px;background:#F59E0B;border:0;color:#0F172A;font-size:10px;font-weight:900;cursor:pointer}
.missing-property{padding:45px;background:white;text-align:center;border:1px solid #E2E8F0}.missing-property h2{font:500 24px 'Playfair Display',serif}.missing-property p{margin:10px;color:#64748B;font-size:11px}.missing-property a{color:#B45309;font-size:10px;font-weight:800}
@media(max-width:700px){.inquiry-page{padding:38px 5%}.inquiry-card{grid-template-columns:1fr}.selected-property{padding:19px}.selected-property img{height:170px}.inquiry-form{padding:20px}}
</style>
