<script setup>
import { computed, onBeforeUnmount, reactive, ref } from 'vue'

const { addValuationRequest } = useDemoAccount()
const { user, backendEnabled } = useAuth()
const { submissions } = usePropertySubmissions()

const canListProperty = computed(
  () => user.value?.roleName === 'Seller'
)

const activeOption = ref('')
const error = ref('')
const submitted = ref(false)
const submissionType = ref('')
const listingPurpose = ref('Sale')

const propertyAddress = ref('')
const propertyType = ref('')
const bedrooms = ref('')
const email = ref('')

const listing = reactive({
  title: '',
  address: '',
  type: '',
  price: '',
  bedrooms: '',
  bathrooms: '',
  area: '',
  description: '',
  contactEmail: '',
  leaseDuration: ''
})

const selectedFiles = ref([])
const previewImages = ref([])

const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']
const maxFileSize = 5 * 1024 * 1024
const maxFiles = 10

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

function revokePreview(photo) {
  if (photo?.url) {
    URL.revokeObjectURL(photo.url)
  }
}

function chooseOption(option) {
  if (option === 'listing' && !canListProperty.value) {
    error.value = 'Only signed-in Seller accounts can submit property listings.'
    return
  }

  activeOption.value = option
  error.value = ''
  submitted.value = false
  submissionType.value = ''
}

function submitValuation() {
  error.value = ''
  submitted.value = false

  if (
    !propertyAddress.value.trim() ||
    !propertyType.value ||
    bedrooms.value === '' ||
    bedrooms.value === null ||
    !email.value.trim()
  ) {
    error.value = 'Please complete all fields.'
    return
  }

  if (!isValidEmail(email.value.trim())) {
    error.value = 'Please enter a valid email address.'
    return
  }

  addValuationRequest({
    propertyAddress: propertyAddress.value.trim(),
    propertyType: propertyType.value,
    bedrooms: bedrooms.value,
    email: email.value.trim()
  })

  submitted.value = true
  submissionType.value = 'valuation'

  propertyAddress.value = ''
  propertyType.value = ''
  bedrooms.value = ''
  email.value = ''
}

function handleFileUpload(event) {
  error.value = ''

  const files = Array.from(event.target.files || [])
  const uploadErrors = []

  for (const file of files) {
    if (selectedFiles.value.length >= maxFiles) {
      uploadErrors.push('You can upload a maximum of 10 photos.')
      break
    }

    if (!allowedTypes.includes(file.type)) {
      uploadErrors.push(`${file.name} is not a supported image type.`)
      continue
    }

    if (file.size > maxFileSize) {
      uploadErrors.push(`${file.name} is larger than 5 MB.`)
      continue
    }

    selectedFiles.value.push(file)

    previewImages.value.push({
      name: file.name,
      url: URL.createObjectURL(file)
    })
  }

  if (uploadErrors.length) {
    error.value = uploadErrors.join(' ')
  }

  event.target.value = ''
}

function removePhoto(index) {
  revokePreview(previewImages.value[index])
  previewImages.value.splice(index, 1)
  selectedFiles.value.splice(index, 1)
}

function resetListing() {
  Object.keys(listing).forEach(key => {
    listing[key] = ''
  })

  previewImages.value.forEach(revokePreview)

  selectedFiles.value = []
  previewImages.value = []
  listingPurpose.value = 'Sale'
}

function submitListing() {
  error.value = ''
  submitted.value = false

  if (!canListProperty.value) {
    error.value = 'Only signed-in Seller accounts can submit property listings.'
    return
  }

  if (
    !listing.title.trim() ||
    !listing.address.trim() ||
    !listing.type ||
    !listing.price ||
    listing.bedrooms === '' ||
    listing.bedrooms === null ||
    !listing.bathrooms ||
    !listing.area ||
    !listing.description.trim() ||
    !listing.contactEmail.trim()
  ) {
    error.value = 'Please complete all property details.'
    return
  }

  if (!isValidEmail(listing.contactEmail.trim())) {
    error.value = 'Please enter a valid contact email address.'
    return
  }

  const price = Number(listing.price)
  const area = Number(listing.area)

  if (!Number.isFinite(price) || price <= 0) {
    error.value = 'Price must be greater than zero.'
    return
  }

  if (!Number.isFinite(area) || area <= 0) {
    error.value = 'Floor area must be greater than zero.'
    return
  }

  if (selectedFiles.value.length === 0) {
    error.value = 'Please upload at least one property photo.'
    return
  }

  const newSubmission = {
    id: Date.now(),
    userId: user.value.id,
    title: listing.title.trim(),
    address: listing.address.trim(),
    type: listing.type,
    listingPurpose: listingPurpose.value,
    price,
    bedrooms: listing.bedrooms,
    bathrooms: listing.bathrooms,
    area,
    description: listing.description.trim(),
    contactEmail: listing.contactEmail.trim(),
    leaseDuration: listingPurpose.value === 'Rent'
      ? listing.leaseDuration || ''
      : '',
    photoNames: selectedFiles.value.map(file => file.name),
    status: 'Pending Review',
    date: new Date().toISOString()
  }

  submissions.value.unshift(newSubmission)

  submitted.value = true
  submissionType.value = listingPurpose.value.toLowerCase()

  resetListing()
}

onBeforeUnmount(() => {
  previewImages.value.forEach(revokePreview)
})
</script>

<template>
  <div class="sell-page">
    <section class="sell-hero">
      <div class="hero-content">
        <p class="eyebrow">SELL OR RENT WITH ATELIER ESTATE</p>
        <h1>Your property deserves the right opportunity.</h1>
        <p class="hero-description">
          Whether you want to sell, rent, or understand your property's value,
          Atelier Estate is here to help.
        </p>

        <div class="hero-stats">
          <div>
            <strong>Trusted</strong>
            <span>Property guidance</span>
          </div>
          <div>
            <strong>Simple</strong>
            <span>Submission process</span>
          </div>
          <div>
            <strong>Personal</strong>
            <span>Seller assistance</span>
          </div>
        </div>
      </div>

      <div class="hero-note">
        <p class="eyebrow gold-text">YOUR NEXT CHAPTER STARTS HERE</p>
        <h2>Every property has a story.</h2>
        <p>Let us help you find the right direction for yours.</p>
        <div class="note-line"></div>
        <span>ATELIER ESTATE · PROPERTY SERVICES</span>
      </div>
    </section>

    <section class="submission-section">
      <div class="section-heading">
        <p class="eyebrow dark-eyebrow">GET STARTED</p>
        <h2>How would you like to proceed?</h2>
        <p>Choose the service that best matches your property goals.</p>
      </div>

      <p v-if="backendEnabled" class="backend-service-notice" role="status">Property valuation requests and Seller submission/review workflows are not supported by the connected backend yet. These services are available in demo mode only.</p>

      <div v-if="!backendEnabled && !activeOption" class="option-grid" :class="{ 'guest-options': !canListProperty }">
        <button
          type="button"
          class="option-card"
          @click="chooseOption('valuation')"
        >
          <span class="option-number">01 / VALUATION</span>
          <span class="option-title">Request a Valuation</span>
          <span class="option-description">
            Find out more about your property's estimated market value.
          </span>
          <span class="option-link">Get a property estimate →</span>
        </button>

        <button
          v-if="canListProperty"
          type="button"
          class="option-card"
          @click="chooseOption('listing')"
        >
          <span class="option-number">02 / SALE LISTING</span>
          <span class="option-title">List Property for Sale</span>
          <span class="option-description">
            Submit your property for review by the Atelier Estate team.
          </span>
          <span class="option-link">List for sale →</span>
        </button>

        <button
          v-if="canListProperty"
          type="button"
          class="option-card featured-option"
          @click="chooseOption('listing'); listingPurpose = 'Rent'"
        >
          <span class="option-number">03 / RENTAL LISTING</span>
          <span class="option-title">List Property for Rent</span>
          <span class="option-description">
            Offer your property as a rental and specify its monthly price
            and lease terms.
          </span>
          <span class="option-link">List for rent →</span>
        </button>
      </div>

      <div v-else-if="!backendEnabled" class="form-container">
        <button
          type="button"
          class="back-button"
          @click="chooseOption('')"
        >
          ← Back to services
        </button>

        <div v-if="submitted" class="success-panel">
          <div class="success-icon">✓</div>
          <p class="eyebrow dark-eyebrow">SUBMISSION RECEIVED</p>

          <h2>
            <template v-if="submissionType === 'valuation'">
              Your valuation request has been saved.
            </template>
            <template v-else>
              Your {{ submissionType }} listing is awaiting review.
            </template>
          </h2>

          <p v-if="submissionType === 'valuation'">
            Your request is saved in this browser's demonstration data.
            No actual agent has been notified yet.
          </p>

          <p v-else>
            Your property submission has been recorded with a
            <strong>Pending Review</strong> status. It will not appear
            publicly until it is approved and published by an administrator.
          </p>

          <button
            type="button"
            class="submit-button success-button"
            @click="chooseOption('')"
          >
            Back to services
          </button>
        </div>

        <template v-else-if="activeOption === 'valuation'">
          <div class="form-heading">
            <p class="eyebrow dark-eyebrow">PROPERTY VALUATION</p>
            <h2>What is your property worth?</h2>
            <p>Share a few details so we can understand your property.</p>
          </div>

          <form @submit.prevent="submitValuation">
            <div class="form-group">
              <label for="propertyAddress">Property address</label>
              <input
                id="propertyAddress"
                v-model="propertyAddress"
                type="text"
                placeholder="Street, neighborhood, or city"
                required
              />
            </div>

            <div class="form-row">
              <div class="form-group">
                <label for="propertyType">Property type</label>
                <select id="propertyType" v-model="propertyType" required>
                  <option value="" disabled>Select type</option>
                  <option>House</option>
                  <option>Condominium</option>
                  <option>Townhouse</option>
                  <option>Lot / Land</option>
                  <option>Other</option>
                </select>
              </div>

              <div class="form-group">
                <label for="bedrooms">Bedrooms</label>
                <input
                  id="bedrooms"
                  v-model.number="bedrooms"
                  type="number"
                  min="0"
                  max="50"
                  step="1"
                  placeholder="Enter number of bedrooms"
                  required
                />
              </div>
            </div>

            <div class="form-group">
              <label for="email">Email address</label>
              <input
                id="email"
                v-model="email"
                type="email"
                placeholder="you@example.com"
                required
              />
            </div>

            <p v-if="error" class="form-error">{{ error }}</p>

            <button type="submit" class="submit-button">
              Request my valuation →
            </button>

            <p class="privacy-note">
              This is a frontend demonstration. No actual valuation is performed.
            </p>
          </form>
        </template>

        <template v-else-if="activeOption === 'listing' && canListProperty">
          <div class="form-heading">
            <p class="eyebrow dark-eyebrow">
              {{ listingPurpose === 'Rent' ? 'RENTAL PROPERTY SUBMISSION' : 'SALE PROPERTY SUBMISSION' }}
            </p>
            <h2>
              {{ listingPurpose === 'Rent'
                ? 'List your property for rent.'
                : 'List your property for sale.' }}
            </h2>
            <p>Provide the property details and upload photos for review.</p>
          </div>

          <form @submit.prevent="submitListing">
            <div class="form-group">
              <label for="listingPurpose">Listing purpose</label>
              <select id="listingPurpose" v-model="listingPurpose" required>
                <option value="Sale">For Sale</option>
                <option value="Rent">For Rent</option>
              </select>
            </div>

            <div class="form-group">
              <label for="listingTitle">Property title</label>
              <input
                id="listingTitle"
                v-model="listing.title"
                placeholder="e.g. Modern Family Home"
                required
              />
            </div>

            <div class="form-group">
              <label for="listingAddress">Property address</label>
              <input
                id="listingAddress"
                v-model="listing.address"
                placeholder="Street, barangay, city, province"
                required
              />
            </div>

            <div class="form-row">
              <div class="form-group">
                <label for="listingType">Property type</label>
                <select id="listingType" v-model="listing.type" required>
                  <option value="" disabled>Select type</option>
                  <option>House</option>
                  <option>Condominium</option>
                  <option>Townhouse</option>
                  <option>Lot / Land</option>
                  <option>Commercial</option>
                  <option>Other</option>
                </select>
              </div>

              <div class="form-group">
                <label for="listingPrice">
                  {{ listingPurpose === 'Rent' ? 'Monthly rental price (PHP)' : 'Asking price (PHP)' }}
                </label>
                <input
                  id="listingPrice"
                  v-model="listing.price"
                  type="number"
                  min="1"
                  :placeholder="listingPurpose === 'Rent' ? 'e.g. 15000 per month' : 'e.g. 4500000'"
                  required
                />
              </div>
            </div>

            <div v-if="listingPurpose === 'Rent'" class="form-group">
              <label for="leaseDuration">Lease duration (optional)</label>
              <select id="leaseDuration" v-model="listing.leaseDuration">
                <option value="">Not specified</option>
                <option>6 months</option>
                <option>1 year</option>
                <option>2 years</option>
                <option>Flexible / Negotiable</option>
                <option>Other</option>
              </select>
            </div>

            <div class="form-row three-columns">
              <div class="form-group">
                <label for="listingBedrooms">Bedrooms</label>
                <input
                  id="listingBedrooms"
                  v-model.number="listing.bedrooms"
                  type="number"
                  min="0"
                  max="50"
                  step="1"
                  placeholder="Enter number of bedrooms (0 for studio)"
                  required
                />
              </div>

              <div class="form-group">
                <label for="listingBathrooms">Bathrooms</label>
                <select id="listingBathrooms" v-model="listing.bathrooms" required>
                  <option value="" disabled>Select</option>
                  <option>1</option>
                  <option>2</option>
                  <option>3</option>
                  <option>4</option>
                  <option>5+</option>
                </select>
              </div>

              <div class="form-group">
                <label for="listingArea">Floor area (sqm)</label>
                <input
                  id="listingArea"
                  v-model="listing.area"
                  type="number"
                  min="1"
                  placeholder="e.g. 150"
                  required
                />
              </div>
            </div>

            <div class="form-group">
              <label for="listingDescription">Property description</label>
              <textarea
                id="listingDescription"
                v-model="listing.description"
                rows="5"
                placeholder="Describe your property's features, condition, and amenities..."
                required
              ></textarea>
            </div>

            <div class="form-group">
              <label for="contactEmail">Contact email</label>
              <input
                id="contactEmail"
                v-model="listing.contactEmail"
                type="email"
                placeholder="you@example.com"
                required
              />
            </div>

            <div class="upload-section">
              <div class="upload-heading">
                <div>
                  <label>Property photos</label>
                  <p>Upload up to 10 clear property photos.</p>
                </div>
                <span>{{ selectedFiles.length }} / 10</span>
              </div>

              <label class="upload-box" for="propertyPhotos">
                <span class="upload-symbol">+</span>
                <strong>Add property photos</strong>
                <span>JPG, PNG, or WEBP · Maximum 5 MB each</span>
                <input
                  id="propertyPhotos"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  @change="handleFileUpload"
                />
              </label>

              <div v-if="previewImages.length" class="preview-grid">
                <div
                  v-for="(photo, index) in previewImages"
                  :key="photo.url"
                  class="preview-card"
                >
                  <img :src="photo.url" :alt="photo.name" />
                  <button
                    type="button"
                    class="remove-photo"
                    aria-label="Remove photo"
                    @click="removePhoto(index)"
                  >
                    ×
                  </button>
                  <span>{{ photo.name }}</span>
                </div>
              </div>

              <p class="upload-note">
                At least one photo is required. Photos are previewed locally
                and are not uploaded to a server yet.
              </p>
            </div>

            <p v-if="error" class="form-error">{{ error }}</p>

            <div class="review-notice">
              <strong>What happens next?</strong>
              <p>
                Your submission will be marked Pending Review. An administrator
                must approve and publish it before it appears on the Buy or Rent page.
              </p>
            </div>

            <button type="submit" class="submit-button">
              Submit {{ listingPurpose === 'Rent' ? 'rental' : 'sale' }} property for review →
            </button>
          </form>
        </template>
      </div>
    </section>
  </div>
</template>

<style scoped>
.backend-service-notice{max-width:760px;margin:0 auto;padding:16px 18px;background:#FFFBEB;border-left:3px solid #F59E0B;color:#78350F;font-size:11px;line-height:1.7}
.sell-page {
  background: var(--cream);
  min-height: 75vh;
  padding: 48px 5% 80px;
}

.sell-hero {
  max-width: 1200px;
  min-height: 570px;
  margin: 0 auto;
  padding: 65px;
  border-radius: 18px;
  display: grid;
  grid-template-columns: 1fr 0.75fr;
  align-items: center;
  gap: 55px;
  background:
    linear-gradient(90deg, rgba(12, 30, 51, 0.95), rgba(12, 30, 51, 0.7)),
    url('https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1600')
    center/cover;
}

.hero-content {
  color: white;
  max-width: 520px;
}

.eyebrow {
  color: var(--gold);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 2px;
  margin-bottom: 18px;
}

.hero-content h1 {
  font-family: 'Playfair Display', serif;
  font-size: clamp(38px, 5vw, 58px);
  line-height: 1.12;
  margin-bottom: 22px;
}

.hero-description {
  color: #e0e5eb;
  font-size: 15px;
  line-height: 1.8;
  max-width: 420px;
}

.hero-stats {
  display: flex;
  gap: 30px;
  margin-top: 48px;
  flex-wrap: wrap;
}

.hero-stats div {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.hero-stats strong {
  font-family: 'Playfair Display', serif;
  font-size: 19px;
}

.hero-stats span {
  color: #c7d0dc;
  font-size: 11px;
}

.hero-note {
  padding: 40px;
  background: rgba(255, 255, 255, 0.96);
  border-radius: 10px;
  box-shadow: 0 18px 55px rgba(0, 0, 0, 0.18);
}

.gold-text {
  color: #F59E0B;
}

.hero-note h2 {
  color: var(--navy);
  font: 32px/1.2 'Playfair Display', serif;
  margin-bottom: 14px;
}

.hero-note > p:not(.eyebrow) {
  color: var(--muted);
  font-size: 14px;
  line-height: 1.7;
}

.note-line {
  width: 55px;
  height: 2px;
  background: var(--gold);
  margin: 28px 0 18px;
}

.hero-note > span {
  color: var(--navy);
  font-size: 10px;
  letter-spacing: 1.5px;
  font-weight: 700;
}

.submission-section {
  max-width: 1100px;
  margin: 75px auto 0;
}

.section-heading,
.form-heading {
  text-align: center;
  margin-bottom: 35px;
}

.dark-eyebrow {
  color: #F59E0B;
}

.section-heading h2,
.form-heading h2,
.success-panel h2 {
  color: var(--navy);
  font: 36px/1.2 'Playfair Display', serif;
  margin-bottom: 12px;
}

.section-heading > p:last-child,
.form-heading > p:last-child {
  color: var(--muted);
  font-size: 14px;
  line-height: 1.7;
}

.option-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 18px;
}

.option-card {
  text-align: left;
  min-height: 250px;
  padding: 28px;
  border: 1px solid #e7e2d9;
  border-radius: 9px;
  background: white;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  cursor: pointer;
  transition: 0.25s ease;
}

.option-card:hover {
  border-color: var(--gold);
  transform: translateY(-4px);
  box-shadow: 0 15px 35px rgba(20, 34, 56, 0.08);
}

.featured-option {
  background: var(--navy);
  border-color: var(--navy);
}

.option-number {
  color: #F59E0B;
  font-size: 10px;
  letter-spacing: 1.5px;
  font-weight: 700;
  margin-bottom: 30px;
}

.option-title {
  color: var(--navy);
  font: 25px 'Playfair Display', serif;
  margin-bottom: 12px;
}

.featured-option .option-title {
  color: white;
}

.option-description {
  color: var(--muted);
  font-size: 12px;
  line-height: 1.7;
}

.featured-option .option-description {
  color: #d3dce6;
}

.option-link {
  color: #F59E0B;
  font-size: 12px;
  font-weight: 700;
  margin-top: auto;
  padding-top: 25px;
}

.form-container {
  max-width: 760px;
  margin: 0 auto;
  background: white;
  border-radius: 10px;
  padding: 40px;
  box-shadow: 0 12px 40px rgba(20, 34, 56, 0.06);
}

.back-button {
  border: 0;
  background: none;
  color: var(--muted);
  font-size: 12px;
  cursor: pointer;
  margin-bottom: 30px;
}

.back-button:hover {
  color: var(--navy);
}

.form-heading {
  text-align: left;
  margin-bottom: 30px;
}

.form-heading h2 {
  font-size: 31px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 18px;
}

.form-group label,
.upload-heading label {
  color: var(--text);
  font-size: 12px;
  font-weight: 700;
}

.form-group input,
.form-group select,
.form-group textarea {
  width: 100%;
  padding: 13px 14px;
  border: 1px solid #e1e5e9;
  border-radius: 5px;
  background: white;
  color: var(--text);
  font: inherit;
  font-size: 13px;
  outline: none;
}

.form-group textarea {
  resize: vertical;
  line-height: 1.6;
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  border-color: var(--gold);
  box-shadow: 0 0 0 3px rgba(214, 163, 74, 0.12);
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

.three-columns {
  grid-template-columns: repeat(3, 1fr);
}

.submit-button {
  width: 100%;
  border: none;
  border-radius: 5px;
  background: var(--gold);
  color: var(--navy);
  padding: 15px;
  font-weight: 700;
  cursor: pointer;
  transition: 0.2s ease;
}

.submit-button:hover {
  background: #c38e35;
  transform: translateY(-1px);
}

.form-error {
  color: #b42318;
  background: #fff1f0;
  padding: 11px;
  border-radius: 5px;
  font-size: 12px;
  margin-bottom: 14px;
}

.privacy-note,
.upload-note {
  text-align: center;
  color: var(--muted);
  font-size: 10px;
  line-height: 1.6;
  margin-top: 14px;
}

.upload-section {
  margin: 28px 0;
}

.upload-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.upload-heading p {
  color: var(--muted);
  font-size: 11px;
  margin-top: 5px;
}

.upload-heading > span {
  color: #F59E0B;
  font-size: 12px;
  font-weight: 700;
}

.upload-box {
  min-height: 155px;
  border: 1px dashed #c8cdd3;
  border-radius: 7px;
  background: #faf9f6;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 9px;
  cursor: pointer;
  transition: 0.2s ease;
}

.upload-box:hover {
  border-color: var(--gold);
  background: #fffdf8;
}

.upload-symbol {
  color: #F59E0B;
  font-size: 30px;
  line-height: 1;
}

.upload-box strong {
  color: var(--navy);
  font-size: 13px;
}

.upload-box > span:last-of-type {
  color: var(--muted);
  font-size: 10px;
}

.upload-box input {
  display: none;
}

.preview-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  margin-top: 18px;
}

.preview-card {
  min-width: 0;
  position: relative;
}

.preview-card img {
  width: 100%;
  height: 105px;
  object-fit: cover;
  border-radius: 5px;
}

.preview-card > span {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--muted);
  font-size: 10px;
  margin-top: 5px;
}

.remove-photo {
  position: absolute;
  top: 5px;
  right: 5px;
  width: 24px;
  height: 24px;
  border: 0;
  border-radius: 50%;
  background: white;
  color: #b42318;
  font-size: 17px;
  line-height: 1;
  cursor: pointer;
  box-shadow: 0 2px 7px rgba(0, 0, 0, 0.15);
}

.review-notice {
  background: #f7f5ef;
  border-left: 3px solid var(--gold);
  padding: 16px;
  margin-bottom: 20px;
}

.review-notice strong {
  color: var(--navy);
  font-size: 12px;
}

.review-notice p {
  color: var(--muted);
  font-size: 12px;
  line-height: 1.7;
  margin-top: 6px;
}

.success-panel {
  text-align: center;
  padding: 30px 10px;
}

.success-icon {
  width: 55px;
  height: 55px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: #edf7ef;
  color: #25633a;
  font-size: 25px;
  margin: 0 auto 22px;
}

.success-panel h2 {
  font-size: 30px;
}

.success-panel > p:not(.eyebrow) {
  color: var(--muted);
  font-size: 13px;
  line-height: 1.8;
  max-width: 500px;
  margin: 0 auto 25px;
}

.success-button {
  max-width: 280px;
}

@media (max-width: 850px) {
  .sell-hero {
    grid-template-columns: 1fr;
    padding: 45px 35px;
    gap: 35px;
  }

  .hero-content {
    max-width: 100%;
  }

  .hero-note {
    max-width: 520px;
  }

  .option-grid {
    grid-template-columns: 1fr 1fr;
  }
}

@media (max-width: 600px) {
  .sell-page {
    padding: 20px 12px 55px;
  }

  .sell-hero {
    padding: 35px 22px;
  }

  .hero-stats {
    gap: 20px;
    margin-top: 30px;
  }

  .hero-note {
    padding: 27px;
  }

  .submission-section {
    margin-top: 50px;
  }

  .section-heading h2 {
    font-size: 29px;
  }

  .option-grid {
    grid-template-columns: 1fr;
  }

  .option-card {
    min-height: 220px;
    padding: 27px;
  }

  .form-container {
    padding: 25px 18px;
  }

  .form-row,
  .three-columns {
    grid-template-columns: 1fr;
    gap: 0;
  }

  .preview-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

/* Integrate the supporting message into the hero instead of boxing it */
.hero-note {
  padding: 12px 0 12px 30px !important;
  background: transparent !important;
  border: 0 !important;
  border-left: 1px solid rgba(245, 158, 11, 0.75) !important;
  border-radius: 0 !important;
  box-shadow: none !important;
}
.hero-note h2 {
  color: #FFFFFF !important;
  font: 500 clamp(30px, 3.2vw, 42px)/1.15 'Playfair Display', serif !important;
  letter-spacing: -0.5px;
}
.hero-note > p:not(.eyebrow) {
  max-width: 340px;
  color: #E2E8F0 !important;
  font-size: 14px;
  line-height: 1.85;
}
.hero-note > span {
  color: #CBD5E1 !important;
  font-size: 9px;
  letter-spacing: 1.7px;
}
.hero-note .gold-text { color: #FBBF24 !important; }
.note-line {
  width: 42px;
  margin: 25px 0 17px;
}

.option-grid.guest-options {
  grid-template-columns: minmax(0, 520px) !important;
  justify-content: center;
}
.option-grid.guest-options .option-card {
  min-height: 265px;
  padding: 34px !important;
  border-radius: 16px !important;
  box-shadow: 0 18px 45px rgba(15, 23, 42, 0.09);
}
.option-grid.guest-options .option-title {
  font-size: 28px !important;
  margin-bottom: 14px;
}
.option-grid.guest-options .option-description {
  font-size: 14px !important;
  line-height: 1.8;
}
.option-grid.guest-options .option-link {
  font-size: 11px !important;
}
@media (max-width: 850px) {
  .hero-note { padding: 8px 0 8px 22px !important; }
}
@media (max-width: 600px) {
  .hero-note { padding: 0 0 0 18px !important; }
  .option-grid.guest-options { grid-template-columns: minmax(0, 1fr) !important; }
  .option-grid.guest-options .option-card { min-height: 230px; padding: 27px !important; }
  .hero-note { padding: 25px !important; }
}


/* Match the clean editorial section style used on the homepage */
.submission-section {
  max-width: none;
  margin: 0;
  padding: 100px 7% 90px;
  background: #F8FAFC;
}
.section-heading {
  display: flex;
  justify-content: space-between;
  align-items: end;
  gap: 35px;
  max-width: none;
  margin: 0 0 35px;
  padding: 0;
  text-align: left;
  background: transparent;
  border: 0;
  border-radius: 0;
  box-shadow: none;
}
.section-heading::after { display: none; }
.section-heading .eyebrow {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 11px;
  margin: 0;
  padding: 0;
  color: #64748B;
  background: transparent;
  border: 0;
  border-radius: 0;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 2.2px;
}
.section-heading .eyebrow::before {
  content: "";
  display: inline-block;
  width: 27px;
  height: 2px;
  background: #F59E0B;
}
.section-heading h2 {
  margin: 16px 0 0;
  color: #0F172A;
  font: 500 clamp(38px, 4.5vw, 56px)/1.12 'Playfair Display', serif;
  letter-spacing: -1px;
}
.section-heading > p:last-child {
  max-width: 390px;
  margin: 0;
  color: #64748B;
  font-size: 13px;
  line-height: 1.85;
}
.option-grid { gap: 24px; }
.option-card {
  min-height: 255px;
  padding: 25px 23px;
  border: 1px solid #E2E8F0;
  border-radius: 0;
  background: #FFFFFF;
  box-shadow: none;
  transition: transform .25s ease, box-shadow .25s ease, border-color .25s ease;
}
.option-card:hover {
  transform: translateY(-5px);
  border-color: #CBD5E1;
  box-shadow: 0 18px 42px rgba(15, 23, 42, 0.08);
}
.option-number { margin-bottom: 27px; }
.option-title { font-size: 23px; }
.option-description { font-size: 13px; line-height: 1.8; }
.option-link { font-size: 11px; }
.option-grid.guest-options {
  grid-template-columns: minmax(0, 1fr);
  max-width: 520px;
  justify-content: start;
}
.option-grid.guest-options .option-card {
  min-height: 235px;
  padding: 27px;
}
@media (max-width: 900px) {
  .submission-section { padding-left: 5%; padding-right: 5%; }
  .section-heading { align-items: flex-start; }
  .section-heading > p:last-child { max-width: 330px; }
}
@media (max-width: 650px) {
  .submission-section { padding: 70px 6%; }
  .section-heading {
    align-items: flex-start;
    flex-direction: column;
    gap: 14px;
    margin-bottom: 28px;
  }
  .section-heading h2 { font-size: 36px; }
  .section-heading > p:last-child { font-size: 13px; }
  .option-grid { grid-template-columns: 1fr; }
  .option-grid.guest-options { max-width: none; }
  .option-card { min-height: 220px; }
}


/* Open, full-width editorial hero: no navy panel or faded photo overlay */
.sell-page {
  padding: 34px 0 0;
  background: #F8FAFC;
}
.sell-hero {
  width: 100%;
  max-width: none;
  min-height: 0;
  margin: 0;
  padding: 35px 7% 0;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 38px;
  border-radius: 0;
  background: transparent;
}
.hero-content {
  width: 100%;
  max-width: 920px;
  color: #0F172A;
}
.hero-content .eyebrow {
  display: flex;
  align-items: center;
  gap: 11px;
  color: #64748B;
  font-size: 10px;
  letter-spacing: 2.2px;
}
.hero-content .eyebrow::before {
  content: "";
  width: 27px;
  height: 2px;
  background: #F59E0B;
}
.hero-content h1 {
  max-width: 850px;
  margin: 0 0 20px;
  color: #0F172A;
  font: 500 clamp(42px, 6vw, 70px)/1.08 'Playfair Display', serif;
  letter-spacing: -1.4px;
}
.hero-description {
  max-width: 650px;
  color: #64748B;
  font-size: 15px;
  line-height: 1.85;
}
.hero-stats {
  display: flex;
  flex-wrap: wrap;
  gap: clamp(28px, 5vw, 70px);
  margin-top: 32px;
}
.hero-stats div { gap: 5px; }
.hero-stats strong {
  color: #0F172A;
  font-size: 19px;
}
.hero-stats span { color: #64748B; }
.hero-image {
  position: relative;
  width: 100%;
  height: clamp(270px, 37vw, 470px);
  overflow: hidden;
  background: #E2E8F0;
}
.hero-image img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 54%;
}
.hero-image-caption {
  position: absolute;
  left: 0;
  bottom: 0;
  width: 100%;
  padding: 65px 7% 30px;
  background: linear-gradient(0deg, rgba(15, 23, 42, .78), rgba(15, 23, 42, 0));
  color: #FFFFFF;
}
.hero-image-caption p {
  margin: 0 0 9px;
  color: #FBBF24;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 2px;
}
.hero-image-caption h2 {
  margin: 0 0 9px;
  color: #FFFFFF;
  font: 500 clamp(27px, 3vw, 39px)/1.15 'Playfair Display', serif;
}
.hero-image-caption span {
  color: #E2E8F0;
  font-size: 9px;
  letter-spacing: 1.7px;
  font-weight: 700;
}
@media (max-width: 850px) {
  .sell-page { padding-top: 25px; }
  .sell-hero { padding: 30px 5% 0; gap: 30px; }
  .hero-content h1 { max-width: 720px; }
  .hero-image { height: 340px; }
}
@media (max-width: 600px) {
  .sell-page { padding-top: 12px; }
  .sell-hero { padding: 28px 6% 0; gap: 25px; }
  .hero-content h1 { font-size: clamp(38px, 11vw, 50px); }
  .hero-description { font-size: 14px; }
  .hero-stats { gap: 20px 28px; margin-top: 25px; }
  .hero-stats strong { font-size: 17px; }
  .hero-image { height: 285px; }
  .hero-image-caption { padding: 55px 6% 22px; }
}


/* Full-bleed navy hero: preserve the split layout without empty page edges */
.sell-page {
  padding: 0;
  background: #F8FAFC;
}
.sell-hero {
  width: 100%;
  max-width: none;
  min-height: 570px;
  margin: 0;
  padding: 76px 7%;
  border-radius: 0;
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(280px, .75fr);
  align-items: center;
  gap: clamp(45px, 7vw, 110px);
  background: #0F172A;
}
.hero-content {
  max-width: 650px;
  color: #FFFFFF;
}
.hero-content .eyebrow {
  display: flex;
  align-items: center;
  gap: 11px;
  color: #FBBF24;
  font-size: 10px;
  letter-spacing: 2.2px;
}
.hero-content .eyebrow::before {
  content: "";
  width: 27px;
  height: 2px;
  background: #F59E0B;
}
.hero-content h1 {
  max-width: 680px;
  color: #FFFFFF;
  font-size: clamp(42px, 5.2vw, 64px);
  line-height: 1.1;
  letter-spacing: -1px;
}
.hero-description {
  max-width: 520px;
  color: #CBD5E1;
  font-size: 15px;
  line-height: 1.85;
}
.hero-stats {
  gap: clamp(22px, 3vw, 42px);
  margin-top: 42px;
}
.hero-stats strong { color: #FFFFFF; }
.hero-stats span { color: #CBD5E1; }
.hero-note {
  padding: 12px 0 12px 34px !important;
  background: transparent !important;
  border: 0 !important;
  border-left: 1px solid rgba(245, 158, 11, .8) !important;
  border-radius: 0 !important;
  box-shadow: none !important;
}
.hero-note h2 {
  color: #FFFFFF !important;
  font: 500 clamp(32px, 3.5vw, 45px)/1.15 'Playfair Display', serif !important;
  letter-spacing: -.5px;
}
.hero-note > p:not(.eyebrow) {
  max-width: 350px;
  color: #CBD5E1 !important;
  font-size: 14px;
  line-height: 1.85;
}
.hero-note > span {
  color: #CBD5E1 !important;
  font-size: 9px;
  letter-spacing: 1.7px;
}
.hero-note .gold-text { color: #FBBF24 !important; }
.note-line {
  width: 44px;
  height: 2px;
  margin: 27px 0 18px;
  background: #F59E0B;
}
@media (max-width: 850px) {
  .sell-hero {
    min-height: 0;
    grid-template-columns: 1fr;
    padding: 62px 6%;
    gap: 38px;
  }
  .hero-content { max-width: 720px; }
  .hero-note { max-width: 620px; }
}
@media (max-width: 600px) {
  .sell-hero { padding: 48px 6%; gap: 32px; }
  .hero-content h1 { font-size: clamp(38px, 10vw, 50px); }
  .hero-stats { gap: 20px 27px; margin-top: 30px; }
  .hero-note { padding-left: 22px !important; }
}


/* Keep seller service choices side-by-side on desktop */
.option-grid:not(.guest-options) {
  display: grid;
  width: 100%;
  max-width: none;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 24px;
}
.option-grid:not(.guest-options) .option-card {
  width: 100%;
  min-width: 0;
}
@media (max-width: 850px) {
  .option-grid:not(.guest-options) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 600px) {
  .option-grid:not(.guest-options) {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>