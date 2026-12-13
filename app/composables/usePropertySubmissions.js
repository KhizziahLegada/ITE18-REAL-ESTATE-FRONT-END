
export function usePropertySubmissions() {
  const submissions = useState('prima-property-submissions', () => [])
  const ready = useState('prima-property-submissions-ready', () => false)

  if (import.meta.client && !ready.value) {
    try {
      const saved = localStorage.getItem('prima-property-submissions')
      submissions.value = saved ? JSON.parse(saved) : []
    } catch (error) {
      console.error('Could not load property submissions:', error)
      submissions.value = []
    }

    ready.value = true
  }

  function saveSubmissions() {
    if (!import.meta.client || !ready.value) return

    try {
      localStorage.setItem(
        'prima-property-submissions',
        JSON.stringify(submissions.value)
      )
    } catch (error) {
      console.error('Could not save property submissions:', error)
    }
  }

  watch(
    submissions,
    () => saveSubmissions(),
    { deep: true }
  )

  return { submissions, ready, saveSubmissions }
}
