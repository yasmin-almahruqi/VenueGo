import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api, { getError } from '../api';

// A-M1F1: register a new Customer or Venue Owner
export const registerUser = createAsyncThunk('users/registerUser', async (userData, { rejectWithValue }) => {
  try {
    const response = await api.post('/auth/register', userData);
    return response.data.message;
  } catch (error) {
    return rejectWithValue(getError(error));
  }
});

// A-M1F2: log in (one login page for all users)
export const loginUser = createAsyncThunk('users/loginUser', async (userData, { rejectWithValue }) => {
  try {
    const response = await api.post('/auth/login', userData);
    localStorage.setItem('token', response.data.token);
    return response.data.user;
  } catch (error) {
    return rejectWithValue(getError(error));
  }
});

// Gets the logged-in user again when the page is refreshed
export const loadUser = createAsyncThunk('users/loadUser', async (_, { rejectWithValue }) => {
  try {
    const response = await api.get('/auth/me');
    return response.data.user;
  } catch (error) {
    localStorage.removeItem('token');
    return rejectWithValue(getError(error));
  }
});

// A-M1F7: sends a 6-digit code to the email of the user
export const sendResetCode = createAsyncThunk('users/sendResetCode', async (email, { rejectWithValue }) => {
  try {
    const response = await api.post('/auth/forgot-password', { email });
    return response.data.message;
  } catch (error) {
    return rejectWithValue(getError(error));
  }
});

// A-M1F7: changes the password with the code from the email
export const resetPassword = createAsyncThunk('users/resetPassword', async (data, { rejectWithValue }) => {
  try {
    const response = await api.post('/auth/reset-password', data);
    return response.data.message;
  } catch (error) {
    return rejectWithValue(getError(error));
  }
});

const initValue = {
  user: null,
  message: '',
  isLoading: false,
  // true when we already know if someone is logged in
  isChecked: !localStorage.getItem('token'),
};

export const UserSlice = createSlice({
  name: 'users',
  initialState: initValue,
  reducers: {
    // A-M1F6: logout removes the token and the user
    logout: (state) => {
      localStorage.removeItem('token');
      state.user = null;
      state.message = '';
      state.isChecked = true;
    },
    clearMessage: (state) => {
      state.message = '';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(registerUser.pending, (state) => {
        state.isLoading = true;
        state.message = '';
      })
      .addCase(registerUser.fulfilled, (state) => {
        state.isLoading = false;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.isLoading = false;
        state.message = action.payload;
      })
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true;
        state.message = '';
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.message = action.payload;
      })
      .addCase(loadUser.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isChecked = true;
      })
      .addCase(loadUser.rejected, (state) => {
        state.user = null;
        state.isChecked = true;
      });
  },
});

export const { logout, clearMessage } = UserSlice.actions;
export default UserSlice.reducer;
