import axios from 'axios';

axios.defaults.baseURL = `${process.env.APP_ROOT}`;
axios.defaults.withCredentials = true;

// Pass data key to callers and convert object to string
axios.interceptors.response.use(
  response => response.data,
  error => Promise.reject(error)
);

export default axios;
