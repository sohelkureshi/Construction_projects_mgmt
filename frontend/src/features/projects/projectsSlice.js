import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "../../services/api";

export const loadProjects = createAsyncThunk("projects/load", async () => (await api.projects()).projects);
export const addProject = createAsyncThunk("projects/add", async (data) => (await api.createProject(data)).project);
const projectsSlice = createSlice({
  name: "projects", initialState: { items: [], status: "idle", error: "" }, reducers: {},
  extraReducers(builder) {
    builder.addCase(loadProjects.pending, (s) => { s.status = "loading"; })
      .addCase(loadProjects.fulfilled, (s, a) => { s.items = a.payload; s.status = "ready"; })
      .addCase(loadProjects.rejected, (s, a) => { s.status = "failed"; s.error = a.error.message; })
      .addCase(addProject.fulfilled, (s, a) => { s.items.unshift(a.payload); });
  }
});
export default projectsSlice.reducer;
