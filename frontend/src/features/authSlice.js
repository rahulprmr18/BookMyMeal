import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  isAuthenticated: false,
  user: null,
  token: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginSuccess(state, action) {
      state.isAuthenticated = true;
      state.user = action.payload.user;
      state.token = action.payload.token;
    },
    logout(state) {
      state.isAuthenticated = false;
      state.user = null;
      state.token = null;
    },
    setUserToken(state, action) {
      state.token = action.payload.token;
      state.isAuthenticated = true;
    },
    unsetUserToken(state) {
      state.token = null;
      state.isAuthenticated = false;
    },
  },
});

export const { loginSuccess, logout, setUserToken, unsetUserToken } = authSlice.actions;

export default authSlice.reducer;
