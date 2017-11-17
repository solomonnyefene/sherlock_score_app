import Storage from './storage';

const instancesByKey = {};

class SessionStorage extends Storage {
  constructor () {
    super();

    this._storageType = 'sessionStorage';
    this.isSupported = (() => {
      const test = 'deadbeef';

      try {
        window.sessionStorage.setItem(test, test);
        window.sessionStorage.removeItem(test);
        return true;
      } catch (e) {
        return false;
      }
    })()
  }
}

export default {
  /* key [String]
   * key within sessionStorage to use for object instantiation
   * This is abstracted to ensure that each key exhibits a singleton
   * behavior. Without this, multiple instances of sessionStorage with
   * identical keys would become inconsistent due to ._load
   * happening at object construction
   */
  forKey (key) {
    if (!instancesByKey[key]) {
      instancesByKey[key] = new SessionStorage(key);
    }

    return instancesByKey[key];
  }
};
