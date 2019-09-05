import axios from 'axios';

const getCSRFToken = () => {
  const token = document.querySelector('[name=csrf-token]');

  if (token) {
    return token.getAttribute('content');
  }
};

if (window.location.href.indexOf("sherlock-score-product-pr") === -1) {
  axios.defaults.baseURL = `${process.env.APP_ROOT}`;
}
axios.defaults.withCredentials = true;
axios.defaults.headers.common['Content-Type'] = 'application/json';
axios.defaults.headers.common['Accept'] = 'application/json';
axios.defaults.headers.common['X-Requested-With'] = 'XMLHttpRequest';
axios.defaults.headers.common['X-CSRF-Token'] = getCSRFToken();

// Pass data key to callers and convert object to string
axios.interceptors.response.use(
  response => response.data,
  error => Promise.reject(error)
);

export default axios;
