import './services.js'
import './sectors.js'
import './rotation.js'
import './news.js'
import './news-contents.js'
import './gauge.js'
import './service-navigation.js'

// Keep bookmarks from the previous corporate site usable.
const formerSections = { products: 'services', about: 'company' }
function followFormerSection() {
  const id = formerSections[location.hash.slice(1)]
  if (id) document.getElementById(id)?.scrollIntoView()
}
followFormerSection()
window.addEventListener('hashchange', followFormerSection)
