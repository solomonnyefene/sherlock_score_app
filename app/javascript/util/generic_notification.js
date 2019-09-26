const success = notification => res => {
  notification.success('Saved');
  return res;
};

const error = notification => err => {
  notification.error(err.message || 'Error unknown, please try again!');
  return err;
};

export default {
  error,
  success
};
