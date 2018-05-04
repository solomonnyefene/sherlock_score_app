import { noop } from 'underscore';

const getConfig = () => ({
  method: 'GET',
  credentials: 'same-origin',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
    'X-CSRF-Token': getCSRFToken()
  }
});

const postConfig = (params) => ({
  method: 'POST',
  body: JSON.stringify(params),
  credentials: 'same-origin',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
    'X-CSRF-Token': getCSRFToken()
  }
});

const patchConfig = (params) => ({
  method: 'PATCH',
  body: JSON.stringify(params),
  credentials: 'same-origin',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
    'X-CSRF-Token': getCSRFToken()
  }
});

const putConfig = (params) => ({
  method: 'PUT',
  body: JSON.stringify(params),
  credentials: 'same-origin',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
    'X-CSRF-Token': getCSRFToken()
  }
});

const deleteConfig = () => ({
  method: 'DELETE',
  credentials: 'same-origin',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
    'X-CSRF-Token': getCSRFToken()
  }
});

const getCSRFToken = () => {
  const token = document.querySelector('[name=csrf-token]');

  if (token) {
    return token.getAttribute('content');
  }
};

const request = (url, config) => window.fetch(url, config).then(results => results.json());

export const get = (url = '/', callback = noop) => {
  const config = getConfig();

  return request(url, config).then(r => {
    callback(r)
    return r
  });
};

export const post = (url = '/', params = {}, callback = noop) => {
  const config = postConfig(params);

  return request(url, config).then(r => {
    callback(r)
    return r
  });
};

export const patch = (url = '/', params = {}, callback = noop) => {
  const config = patchConfig(params);

  return request(url, config).then(callback);
};

export const put = (url = '/', params = {}, callback = noop) => {
  const config = putConfig(params);

  return request(url, config).then(callback);
};

export const destroy = (url = '/', callback = noop) => {
  const config = deleteConfig();

  return request(url, config).then(callback);
};
