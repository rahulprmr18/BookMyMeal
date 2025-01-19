const storeToken = (value) => {
  localStorage.setItem('token', value);
};

const getToken = () => {
  return localStorage.getItem('token');
};

const removeToken = (key) => {
  localStorage.removeItem(key);
};

export { storeToken, getToken, removeToken };
