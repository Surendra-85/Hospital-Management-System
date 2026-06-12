import { createSlice } from '@reduxjs/toolkit';

const token = localStorage.getItem('medicare_token');
const user = localStorage.getItem('medicare_user') 
  ? JSON.parse(localStorage.getItem('medicare_user')) 
  : null;

const initialState = {
  user,
  token,
  isAuthenticated: !!token,
  loading: false,
  error: null,
  require2FA: false,
  pending2faUserId: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginStart(state) {
      state.loading = true;
      state.error = null;
    },
    loginSuccess(state, action) {
      state.loading = false;
      state.isAuthenticated = true;
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.require2FA = false;
      state.pending2faUserId = null;
      localStorage.setItem('medicare_token', action.payload.token);
      localStorage.setItem('medicare_user', JSON.stringify(action.payload.user));
    },
    login2FARequired(state, action) {
      state.loading = false;
      state.require2FA = true;
      state.pending2faUserId = action.payload.userId;
    },
    loginFailure(state, action) {
      state.loading = false;
      state.error = action.payload;
    },
    logout(state) {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.require2FA = false;
      state.pending2faUserId = null;
      localStorage.removeItem('medicare_token');
      localStorage.removeItem('medicare_user');
    },
    updateProfileSuccess(state, action) {
      state.user.profileData = action.payload;
      localStorage.setItem('medicare_user', JSON.stringify(state.user));
    },
    clearError(state) {
      state.error = null;
    }
  }
});

export const { 
  loginStart, 
  loginSuccess, 
  login2FARequired, 
  loginFailure, 
  logout, 
  updateProfileSuccess,
  clearError 
} = authSlice.actions;

export default authSlice.reducer;
