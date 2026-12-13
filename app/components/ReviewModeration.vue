<script setup>
const { reviews, save } = useReviews()
const pending = computed(() => reviews.value.filter(r => r.status === 'Pending'))
const decide = (id, status) => save(reviews.value.map(r => r.id === id ? { ...r, status } : r))
</script>

<template>
  <section style="margin-top: 2rem; overflow-wrap: anywhere">
    <h2>Reviews awaiting approval ({{ pending.length }})</h2>
    <p v-if="!pending.length">Nothing to moderate.</p>
    <div v-for="r in pending" :key="r.id">
      <p>{{ r.target }}: {{ r.rating }} ★ by {{ r.author }}. {{ r.text }}</p>
      <button type="button" @click="decide(r.id, 'Approved')">Approve</button>
      <button type="button" @click="decide(r.id, 'Rejected')">Reject</button>
    </div>
  </section>
</template>
