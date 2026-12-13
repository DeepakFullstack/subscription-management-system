const sessionStorageAdapter = {
  getItem: (key) => {
    return Promise.resolve(window.sessionStorage.getItem(key));
  },

  setItem: (key, value) => {
    window.sessionStorage.setItem(key, value);
    return Promise.resolve(value);
  },

  removeItem: (key) => {
    window.sessionStorage.removeItem(key);
    return Promise.resolve();
  },
};

export default sessionStorageAdapter;
