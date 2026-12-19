# Construction Projects Management

A project workspace for construction teams to manage project information, delivery status, progress, billing, comments, and shared documents.

## Structure

```text
frontend/                 React, Redux Toolkit, and Vite application
  src/
    app/                  Redux store
    components/           Shared interface components
    features/             Authentication and project state
    pages/                Route-level screens
    services/             API client
    styles.css            Application styles
backend/                  Express and MongoDB application
  src/
    config/               Runtime configuration
    controllers/           Request handlers
    middleware/            Authentication and authorization
    model/                 Mongoose models
    routes/                 API and authentication routes
    services/               Data and business operations
    public/images/           Shared image assets
```

All application source files use JavaScript.

## Requirements

- Node.js 20 or later
- MongoDB

## Setup

1. Install each application's dependencies in its own folder:

   ```bash
   cd backend && npm install
   cd ../frontend && npm install
   ```

2. Add the following settings to `backend/.env`:

   ```env
   PORT=3000
   MONGO_URI=mongodb://127.0.0.1:27017/construction_projects
   JWT_SECRET=replace-with-a-long-random-secret
   ```

3. Start the backend and frontend in separate terminals:

   ```bash
   cd backend && npm run dev
   cd frontend && npm run dev
   ```

   Open the Vite address shown in the frontend terminal (normally `http://localhost:5173`). The frontend proxies API and authentication requests to the backend on port 3000.

4. For a single server deployment, build the frontend and start the backend:

   ```bash
   cd frontend && npm run build
   cd ../backend && npm start
   ```

   The backend serves the built React application and the JSON API. Set `PORT`, `MONGO_URI`, and `JWT_SECRET` in the deployment environment.

## Workspace features

The React application provides sign in and signup, a project overview and project management, progress task tracking, bill entry and approval, project comments, drawing and tender links, and admin account approval. Redux Toolkit manages account and project state; project workspace data is served by authenticated JSON endpoints under `/api`.

All browser routes are served by the React application. The previous EJS pages, their page scripts and styles, and their page routes have been removed so navigation stays in one interface.
