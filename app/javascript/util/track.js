export function track (eventName, properties = {}) {
  if (window.analytics) {
    window.analytics.track(eventName, properties);
  }
}

export function identify (id, properties = {}) {
  if (window.analytics) {
    window.analytics.identify(id, properties);
  }
}
