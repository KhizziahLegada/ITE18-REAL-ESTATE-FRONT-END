// Demo reviews in LocalStorage. A backend must enforce eligibility and moderation.
export function useReviews() {
  const reviews = useState('prima-reviews', () => [])
  onMounted(() => {
    try { reviews.value = JSON.parse(localStorage.getItem('prima-reviews')) || [] } catch { reviews.value = [] }
  })
  function save(next) {
    reviews.value = next
    localStorage.setItem('prima-reviews', JSON.stringify(next))
  }
  return { reviews, save }
}
