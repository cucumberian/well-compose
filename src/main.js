import { createApp } from 'vue'
import App from './App.vue'

const app = createApp(App)

// ponytail: скролл колесом на number-input, step берётся из атрибута step
app.directive('wheel-step', {
  mounted(el) {
    el.addEventListener('wheel', (e) => {
      e.preventDefault()
      const step = parseFloat(el.step) || 0.1
      const val = parseFloat(el.value) || 0
      const next = e.deltaY < 0 ? val + step : val - step
      el.value = next.toFixed(2)
      el.dispatchEvent(new Event('input', { bubbles: true }))
    }, { passive: false })
  }
})

app.mount('#app')
