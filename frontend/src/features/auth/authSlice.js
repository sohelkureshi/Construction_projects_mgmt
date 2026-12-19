import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api, request } from "../../services/api";

export const loadUser = createAsyncThunk("auth/loadUser", async () => (await api.me()).user);
export const login = createAsyncThunk("auth/login", async (credentials) => {
  await request("/login", { method: "POST", body: JSON.stringify(credentials) });
  return (await api.me()).user;
});
export const signup = createAsyncThunk("auth/signup", async (details) => {
  const result = await request("/signup", { method: "POST", body: JSON.stringify(details) });
  if (result.redirect === "/dashboard") return (await api.me()).user;
  return { pending: true, message: result.message };
});

const authSlice = createSlice({
  name: "auth", initialState: { user: null, status: "idle", error: "" },
  reducers: { clearAuthError(state) { state.error = ""; }, setLoggedOut(state) { state.user = null; state.status = "ready"; } },
  extraReducers(builder) {
    builder
      .addCase(loadUser.pending, (state) => { state.status = "loading"; })
      .addCase(loadUser.fulfilled, (state, action) => { state.user = action.payload; state.status = "ready"; })
      .addCase(loadUser.rejected, (state) => { state.user = null; state.status = "ready"; })
      .addCase(login.fulfilled, (state, action) => { state.user = action.payload; state.error = ""; })
      .addCase(signup.fulfilled, (state, action) => { state.user = action.payload?.pending ? null : action.payload; state.error = ""; })
      .addMatcher((action) => [login.rejected.type, signup.rejected.type].includes(action.type), (state, action) => { state.error = action.error.message; });
  }
});
export const { clearAuthError, setLoggedOut } = authSlice.actions;
export default authSlice.reducer;
