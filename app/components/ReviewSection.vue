<script setup>
const props = defineProps({ target: { type: String, required: true }, own: Boolean })
const { user } = useAuth()
const { reviews, save } = useReviews()
const rating = ref(0)
const text = ref('')
const message = ref('')

const all = computed(() => reviews.value.filter(r => r.target === props.target))
const approved = computed(() => all.value.filter(r => r.status === 'Approved'))
const mine = computed(() => all.value.find(r => r.userId === user.value?.id))
const average = computed(() =>
  (approved.value.reduce((sum, r) => sum + r.rating, 0) / approved.value.length).toFixed(1))

function submit() {
  if (!rating.value || text.value.trim().length < 10) {
    message.value = 'Choose a rating and write at least 10 characters.'
    return
  }
  save([...reviews.value, {
    id: Date.now(), target: props.target, userId: user.value.id,
    author: user.value.firstName, rating: rating.value,
    text: text.value.trim(), date: new Date().toISOString(), status: 'Pending'
  }])
  message.value = ''
}
</script>

<template>
  <div class="reviews">
    <h3>Reviews</h3>
    <template v-if="approved.length">
      <p><strong>{{ average }} of 5</strong> from {{ approved.length }} demo review(s)</p>
      <p v-for="n in [5, 4, 3, 2, 1]" :key="n">{{ n }} ★: {{ approved.filter(r => r.rating === n).length }}</p>
      <blockquote v-for="r in approved" :key="r.id">
        {{ r.rating }} ★ {{ r.text }} ({{ r.author }}, {{ new Date(r.date).toLocaleDateString() }})
      </blockquote>
    </template>
    <p v-else>No approved reviews yet.</p>

    <p v-if="!user"><NuxtLink to="/login">Sign in</NuxtLink> to write a review.</p>
    <p v-else-if="own">You can't review yourself or your own listing.</p>
    <p v-else-if="mine">Your review is {{ mine.status.toLowerCase() }}.</p>
    <p v-else-if="user.roleName !== 'Customer'">Only customers can write reviews.</p>
    <form v-else @submit.prevent="submit">
      <label>Rating
        <select v-model.number="rating">
          <option :value="0">Choose</option>
          <option v-for="n in 5" :key="n" :value="n">{{ n }} ★</option>
        </select>
      </label>
      <label>Your review <textarea v-model="text" rows="3" maxlength="600" /></label>
      <p v-if="message" role="alert">{{ message }}</p>
      <button type="submit">Submit for approval</button>
    </form>
  </div>
</template>

<style scoped>
.reviews { margin-top: 2rem; overflow-wrap: anywhere; }
label { display: block; margin: .75rem 0; }
select, textarea { display: block; width: 100%; max-width: 32rem; padding: .5rem; font: inherit; }
button { padding: .65rem 1.2rem; background: #14213d; color: #fff; border: 0; cursor: pointer; }
</style>
