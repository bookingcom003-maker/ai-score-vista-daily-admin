self.addEventListener('push', (event) => {
  let data = {}

  try {
    data = event.data ? event.data.json() : {}
  } catch {
    data = {
      title: 'AI SCORE VISTA',
      body: event.data ? event.data.text() : 'You have a new announcement.'
    }
  }

  const title = data.title || 'AI SCORE VISTA'
  const options = {
    body: data.body || 'You have a new announcement.',
    icon: '/1796049812241.jpg',
    badge: '/1796049812241.jpg',
    data: {
      url: data.url || '/'
    },
    vibrate: [200, 100, 200],
    tag: data.tag || 'ai-score-vista-announcement',
    renotify: true
  }

  event.waitUntil(
    self.registration.showNotification(title, options)
  )
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()

  const targetUrl = new URL(
    event.notification.data?.url || '/',
    self.location.origin
  ).href

  event.waitUntil(
    clients.matchAll({
      type: 'window',
      includeUncontrolled: true
    }).then((windowClients) => {
      for (const client of windowClients) {
        if (client.url === targetUrl && 'focus' in client) {
          return client.focus()
        }
      }

      return clients.openWindow(targetUrl)
    })
  )
})
