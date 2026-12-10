import { API_URL } from '../config';
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const userAuthApi = createApi({
  reducerPath: 'userAuthApi',
  baseQuery: fetchBaseQuery({ baseUrl: `${API_URL}/api/user/` }),
  endpoints: (builder) => ({
    registerUser: builder.mutation({
      query: (user) => ({
        url: 'register',
        method: 'POST',
        body: user,
        headers: { 'Content-type': 'application/json' },
      }),
    }),
    loginUser: builder.mutation({
      query: (user) => ({
        url: 'login',
        method: 'POST',
        body: user,
        headers: { 'Content-type': 'application/json' },
      }),
    }),
    sendPasswordResetEmail: builder.mutation({
      query: (user) => ({
        url: 'send-reset-password-email',
        method: 'POST',
        body: user,
        headers: { 'Content-type': 'application/json' },
      }),
    }),
    resetPassword: builder.mutation({
      query: ({ actualData, id, token }) => ({
        url: `reset-password/${id}/${token}`,
        method: 'POST',
        body: actualData,
        headers: { 'Content-type': 'application/json' },
      }),
    }),
    getLoggedUser: builder.query({
      query: (token) => ({
        url: 'loggeduser',
        method: 'GET',
        headers: { 'authorization': `Bearer ${token}` },
      }),
    }),
    changeUserPassword: builder.mutation({
      query: ({ actualData, token }) => ({
        url: 'changepassword',
        method: 'POST',
        body: actualData,
        headers: { 'authorization': `Bearer ${token}` },
      }),
    }),
  }),
});

export const {
  useRegisterUserMutation,
  useLoginUserMutation,
  useSendPasswordResetEmailMutation,
  useResetPasswordMutation,
  useGetLoggedUserQuery,
  useChangeUserPasswordMutation,
} = userAuthApi;
