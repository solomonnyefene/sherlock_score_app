class Storage {
  constructor (storageKey) {
    this._storageKey = storageKey;
  }

  get (key, fallback) {
    return this._load()[key] || fallback;
  }

  set (key, value) {
    let data = this._load();
    data[key] = value;
    this._save(data);
  }

  remove (key) {
    let data = this._load();
    delete data[key];
    this._save(data);
  }

  _load () {
    let value;

    if (this.isSupported) {
      value = window[this._storageType].getItem(this._storageKey);
    } else if (this._data) {
      value = JSON.stringify(this._data);
    }

    if (!value) {
      value = '{}';
    }

    return JSON.parse(value);
  }

  _save (data) {
    if (this.isSupported) {
      var value = JSON.stringify(data);
      window[this._storageType].setItem(this._storageKey, value);
    } else {
      this._data = data;
    }
  }

  addEvent (handler) {
    window.addEventListener('storage', handler, false);
  }

  removeEvent (handler) {
    window.removeEventListener('storage', handler);
  }
}

export default Storage;
