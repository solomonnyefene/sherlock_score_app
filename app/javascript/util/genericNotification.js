const success = notification => res => {
  notification.success("Saved");
  return res;
};

const error = notification => res => {
  notification.error("Error unknown, please try again!");
  return res;
};

export default {
  error,
  success
};
