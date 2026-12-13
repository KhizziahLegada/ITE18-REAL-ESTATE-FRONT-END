
<script setup>
import { properties } from '~/data/properties'

const selected = ref('')
const listingsFor = id => properties.filter(p => Number(p.agent.id) === Number(id))
const agents = [
  {
    id: 4,
    name: 'Maria Santos',
    role: 'Property Consultant',
    location: 'Butuan City',
    initials: 'MS',
    summary: 'Sample residential property consultant profile for the Atelier Estate demonstration.'
  },
  {
    id: 5,
    name: 'John Reyes',
    role: 'Real Estate Agent',
    location: 'Agusan del Norte',
    initials: 'JR',
    summary: 'Sample real-estate agent profile serving the Agusan del Norte area.'
  },
  {
    id: 6,
    name: 'Angela Cruz',
    role: 'Property Specialist',
    location: 'Butuan City',
    initials: 'AC',
    summary: 'Sample property specialist profile for the Atelier Estate demonstration.'
  }
]
</script>

<template>
  <section class="agents-page">
    <div class="agents-heading">
      <p>MEET OUR PROFESSIONALS</p>
      <h1>Find an Agent</h1>
      <span>Connect with professionals who can help with your property needs.</span>
      <small class="sample-notice">DEMO DIRECTORY · Agent names and contact records are sample data pending verification.</small>
    </div>

    <div class="agents-grid">
      <article v-for="agent in agents" :key="agent.id" class="agent-card">
        <div class="agent-avatar">{{ agent.initials }}</div>
        <h2>{{ agent.name }}</h2>
        <p>{{ agent.role }}</p>
        <small>{{ agent.location }}</small>
        <p class="agent-summary">{{ agent.summary }}</p>
        <span class="sample-tag">SAMPLE PROFILE</span>
        <button type="button" :aria-expanded="selected === String(agent.id)"
          @click="selected = selected === String(agent.id) ? '' : String(agent.id)">
          {{ selected === String(agent.id) ? 'Close profile' : 'View profile' }}
        </button>
        <div v-if="selected === String(agent.id)">
          <p v-for="p in listingsFor(agent.id)" :key="p.id">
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
.agents-page{min-height:75vh;padding:65px 7% 85px;background:#F8FAFC;color:#0F172A}
.agents-heading{text-align:left;max-width:1200px;margin:0 auto 34px;padding:38px;background:#0F172A;color:white}
.agents-heading>p{color:#F59E0B;letter-spacing:2px;font-size:9px;font-weight:800}.agents-heading h1{font:500 clamp(35px,4.5vw,52px) 'Playfair Display',serif;margin:13px 0}.agents-heading span{font-size:12px;color:#CBD5E1}
.agents-heading .sample-notice{display:block;margin-top:15px;color:#FCD34D;font-size:8px;font-weight:800;letter-spacing:1.2px}
.agent-summary{margin-top:12px;color:#64748B;font-size:10px;line-height:1.7}
.sample-tag{display:inline-block;margin-top:10px;padding:5px 8px;background:#FFF7ED;color:#9A3412;font-size:8px;font-weight:800;letter-spacing:1px}
.agents-grid{max-width:1200px;margin:auto;display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:17px}
.agent-card{background:white;padding:28px 22px;text-align:left;border:1px solid #E2E8F0;transition:.2s}.agent-card:hover{transform:translateY(-4px);box-shadow:0 16px 35px #0F172A10}
.agent-avatar{width:65px;height:65px;display:grid;place-items:center;margin-bottom:18px;border-radius:50%;background:#FEF3C7;color:#92400E;font:500 21px 'Playfair Display',serif}
.agent-card h2{font:500 21px 'Playfair Display',serif;color:#0F172A}.agent-card>p{color:#B45309;margin:7px 0;font-size:10px;font-weight:800}.agent-card small{color:#64748B;font-size:10px}
.agent-card button{display:block;width:100%;margin-top:20px;padding:12px;background:#0F172A;color:white;border:0;font-size:10px;font-weight:800;cursor:pointer}.agent-card button:hover{background:#F59E0B;color:#0F172A}
.agent-card>div:last-child:not(.agent-avatar){margin-top:15px;padding-top:14px;border-top:1px solid #E2E8F0}.agent-card>div:last-child p{font-size:10px;line-height:1.7;color:#64748B;margin:10px 0}.agent-card a{color:#B45309;font-weight:800}
@media(max-width:600px){.agents-page{padding:40px 5%}.agents-heading{padding:25px}.agents-grid{grid-template-columns:1fr}}
</style>
