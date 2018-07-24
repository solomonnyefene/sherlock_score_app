import Base from './base';

class SessionStore extends Base {
  fetch() {
    if (window.sessionStorage) {
      const serialized = window.sessionStorage.getItem(this.storageKey);
      return JSON.parse(serialized);
    }

    return {};
  }

  onUpdate(data) {
    if (window.sessionStorage) {
      window.sessionStorage.setItem(this.storageKey, JSON.stringify(data));
    }
  }
}

export default SessionStore;
