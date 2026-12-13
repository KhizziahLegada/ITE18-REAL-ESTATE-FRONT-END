<script setup>
import { properties } from '~/data/properties'
definePageMeta({ middleware: ['auth', 'role'], role: 'Agent' })
const { user } = useAuth()
const { account } = useDemoAccount()
// Demo assignment: the agent test account represents Maria Santos
const listings = properties.filter(p => p.agent.name === 'Maria Santos')
const inquiries = computed(() =>
  account.value.inquiries.filter(i => listings.some(p => p.id === Number(i.propertyId))))
</script>

<template>
  <section class="agent">
    <h1>Agent dashboard</h1>
    <p>Welcome, {{ user?.firstName }}. <NuxtLink to="/profile">Edit your profile</NuxtLink></p>
    <h2>Assigned listings (sample)</h2>
    <p v-for="p in listings" :key="p.id"><NuxtLink :to="`/property/${p.id}`">{{ p.title }}</NuxtLink>, {{ p.location }}</p>
    <h2>Inquiries</h2>
    <p v-if="!inquiries.length">No inquiries for your listings in this browser.</p>
    <p v-for="i in inquiries" :key="i.id">{{ i.customerName }} about {{ i.propertyTitle }}: {{ i.message }} ({{ i.status }})</p>
    <ReviewSection target="agent:Maria Santos" own />
  </section>
</template>

<style scoped>
.agent { max-width: 56rem; margin: 0 auto; padding: 7rem 1.25rem 4rem; overflow-wrap: anywhere; }
</style>
