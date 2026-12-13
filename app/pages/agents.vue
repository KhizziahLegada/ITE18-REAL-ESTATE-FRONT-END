
<script setup>
import { properties } from '~/data/properties'

const selected = ref('')
const listingsFor = name => properties.filter(p => p.agent.name === name)
const agents = [
  {
    name: 'Maria Santos',
    role: 'Property Consultant',
    location: 'Butuan City',
    initials: 'MS'
  },
  {
    name: 'John Reyes',
    role: 'Real Estate Agent',
    location: 'Agusan del Norte',
    initials: 'JR'
  },
  {
    name: 'Angela Cruz',
    role: 'Property Specialist',
    location: 'Butuan City',
    initials: 'AC'
  }
]
</script>

<template>
  <section class="agents-page">
    <div class="agents-heading">
      <p>MEET OUR PROFESSIONALS</p>
      <h1>Find an Agent</h1>
      <span>Connect with professionals who can help with your property needs.</span>
    </div>

    <div class="agents-grid">
      <article v-for="agent in agents" :key="agent.name" class="agent-card">
        <div class="agent-avatar">{{ agent.initials }}</div>
        <h2>{{ agent.name }}</h2>
        <p>{{ agent.role }}</p>
        <small>{{ agent.location }}</small>
        <button type="button" :aria-expanded="selected === agent.name"
          @click="selected = selected === agent.name ? '' : agent.name">
          {{ selected === agent.name ? 'Close profile' : 'View profile' }}
        </button>
        <div v-if="selected === agent.name">
          <p v-for="p in listingsFor(agent.name)" :key="p.id">
            <NuxtLink :to="`/property/${p.id}`">{{ p.title }}</NuxtLink><br />
            Sample contact: {{ p.agent.email }}, {{ p.agent.phone }}
          </p>
          <ReviewSection :target="`agent:${agent.name}`" />
        </div>
      </article>
    </div>
  </section>
</template>

<style scoped>
.agents-page {
  padding: 75px 7%;
  min-height: 75vh;
}

.agents-heading {
  text-align: center;
  margin-bottom: 45px;
}

.agents-heading > p {
  color: #bd8731;
  letter-spacing: 3px;
  font-size: 12px;
  font-weight: 700;
}

.agents-heading h1 {
  font: 42px 'Playfair Display', serif;
  color: #142238;
  margin: 12px 0;
}

.agents-heading span {
  color: #7c8795;
}

.agents-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 25px;
}

.agent-card {
  background: white;
  padding: 35px 20px;
  text-align: center;
  border-radius: 8px;
  box-shadow: 0 5px 25px #14223812;
}

.agent-avatar {
  width: 85px;
  height: 85px;
  display: grid;
  place-items: center;
  margin: 0 auto 20px;
  border-radius: 50%;
  background: #e9dfce;
  color: #142238;
  font: 25px 'Playfair Display', serif;
}

.agent-card h2 {
  color: #142238;
  font-size: 19px;
}

.agent-card p {
  color: #bd8731;
  margin: 8px 0;
}

.agent-card small {
  color: #7c8795;
}

.agent-card button {
  display: block;
  width: 100%;
  margin-top: 22px;
  padding: 12px;
  background: #142238;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}
</style>
