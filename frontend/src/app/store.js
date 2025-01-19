import { configureStore } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import { userAuthApi } from '../services/userAuthApi';
import userReducer from '../features/userSlice';
import authReducer, { setUserToken } from '../features/authSlice'; // Import setUserToken action

export const store = configureStore({
  reducer: {
    [userAuthApi.reducerPath]: userAuthApi.reducer,
    user: userReducer,
    auth: authReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(userAuthApi.middleware),
});

setupListeners(store.dispatch);

// Check for token in localStorage on store initialization
const token = localStorage.getItem('token');
if (token) {
  store.dispatch(setUserToken({ token }));
}
