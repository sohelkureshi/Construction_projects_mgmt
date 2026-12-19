import { configureStore } from "@reduxjs/toolkit";
import auth from "../features/auth/authSlice";
import projects from "../features/projects/projectsSlice";

export const store = configureStore({ reducer: { auth, projects } });
