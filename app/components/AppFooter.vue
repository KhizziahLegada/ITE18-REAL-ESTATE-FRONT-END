<template>
  <footer class="footer">
    <div class="footer-main">
      <div class="footer-brand-block">
        <NuxtLink to="/" class="footer-logo">ATELIER<span>.</span></NuxtLink>
        <p class="footer-tagline">Thoughtful spaces. Meaningful beginnings.</p>
        <p class="footer-description">Discover a place to call home with Atelier Estate. Explore properties, connect with our team, and take your next step with confidence.</p>
      </div>

      <div class="footer-column">
        <span class="footer-label">EXPLORE</span>
        <NuxtLink to="/buy">Properties for Sale</NuxtLink>
        <NuxtLink to="/rent">Homes for Rent</NuxtLink>
        <NuxtLink to="/sell">Sell or List a Property</NuxtLink>
        <NuxtLink to="/agents">Meet Our Agents</NuxtLink>
      </div>

      <div class="footer-column">
        <span class="footer-label">YOUR ACCOUNT</span>
        <NuxtLink to="/login">Sign In</NuxtLink>
        <NuxtLink to="/register">Create an Account</NuxtLink>
        <NuxtLink to="/favorites">Saved Properties</NuxtLink>
        <NuxtLink to="/dashboard">Customer Dashboard</NuxtLink>
      </div>

      <div class="footer-note">
        <span class="footer-label">A PLACE TO BEGIN</span>
        <h3>Find the space<br>for your next chapter.</h3>
        <NuxtLink to="/buy" class="footer-cta">EXPLORE PROPERTIES <span>↗</span></NuxtLink>
      </div>
    </div>

    <div class="footer-bottom">
      <span>© 2026 Atelier Estate. All rights reserved.</span>
      <span>Designed for better property discoveries.</span>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  display:block; padding:58px 7% 0; background:#0F172A; color:#fff;
}
.footer-main {
  max-width:1280px; margin:0 auto; display:grid;
  grid-template-columns:1.5fr .8fr .8fr 1.1fr; gap:48px;
  padding-bottom:48px;
}
.footer-brand-block { max-width:340px; }
.footer-logo {
  display:inline-block; color:#fff; font:700 34px/1 'Playfair Display',serif;
  letter-spacing:1px;
}
.footer-logo span { color:#F59E0B; }
.footer-tagline { margin:13px 0 12px; color:#FBBF24; font-size:11px; font-weight:700; }
.footer-description { color:#94A3B8; font-size:12px; line-height:1.9; margin:0; }
.footer-column { display:flex; flex-direction:column; align-items:flex-start; gap:13px; }
.footer-label { color:#F59E0B; font-size:9px; font-weight:900; letter-spacing:1.8px; margin-bottom:6px; }
.footer-column a { color:#CBD5E1; font-size:11px; transition:color .2s; }
.footer-column a:hover { color:#FBBF24; }
.footer-note { padding-left:25px; border-left:1px solid #334155; }
.footer-note h3 { color:#fff; font:500 23px/1.3 'Playfair Display',serif; margin:10px 0 20px; }
.footer-cta {
  display:inline-flex; align-items:center; gap:17px; padding:12px 14px;
  background:#F59E0B; color:#0F172A; font-size:9px; font-weight:900; letter-spacing:.5px;
}
.footer-cta span { font-size:14px; }
.footer-bottom {
  max-width:1280px; margin:0 auto; padding:19px 0;
  border-top:1px solid #29364A; display:flex; justify-content:space-between;
  gap:16px; color:#94A3B8; font-size:10px;
}
@media(max-width:900px) {
  .footer-main { grid-template-columns:1.3fr 1fr 1fr; gap:30px; }
  .footer-note { grid-column:1/-1; border-left:0; border-top:1px solid #334155; padding:24px 0 0; }
}
@media(max-width:600px) {
  .footer { padding:42px 6% 0; }
  .footer-main { grid-template-columns:1fr 1fr; gap:30px 20px; }
  .footer-brand-block { grid-column:1/-1; }
  .footer-note { grid-column:1/-1; }
  .footer-bottom { flex-direction:column; gap:8px; }
}
</style>
