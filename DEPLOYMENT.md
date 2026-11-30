# Production Deployment Guide: AI-Powered Career Roadmap Platform

This guide outlines the complete production deployment architecture and steps to host the platform on **Render** (Node.js Backend), **Vercel** (React Frontend), and **MongoDB Atlas** (Managed Cloud Database).

---

## 1. Cloud Architecture Overview

```
                      +-----------------------------+
                      |   Vercel Edge Network       |
                      |   React 18 + Vite (SPA)     |
                      |   https://<frontend>.vercel.app
                      +--------------+--------------+
                                     |
                                HTTPS REST
                              (Bearer JWT)
                                     v
                      +-----------------------------+
                      |   Render Web Service        |
                      |   Node.js + Express API     |
                      |   https://<backend>.onrender.com
                      +-------+-------------+-------+
                              |             |
           MongoDB Driver (TLS)             HTTPS API (JSON Mode)
                              v             v
       +----------------------------+   +----------------------------+
       |   MongoDB Atlas M0 Cluster |   |   Google Gemini 2.5 Flash  |
       |   (Users, Resumes,         |   |   (Entity Extraction)      |
       |    Analyses, Roadmaps)     |   +----------------------------+
       +----------------------------+
```

---

## 2. Step 1: Set Up MongoDB Atlas (Cloud Database)

1. Navigate to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) and sign in.
2. Click **Create a Deployment** and select the **M0 Free Tier** (e.g., AWS / Singapore or closest region).
3. Under **Security Quickstart**:
   - **Username & Password**: Create a database user (e.g. `roadmap_admin` and secure password).
   - **Network Access**: Add IP `0.0.0.0/0` (Allow Access from Anywhere) so Render dynamic IP addresses can connect.
4. Click **Connect** $\to$ **Drivers** (Node.js).
5. Copy your connection URI:
   ```
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/ai-career-roadmap?retryWrites=true&w=majority
   ```
   *(Replace `<username>` and `<password>` with your database user credentials).*

---

## 3. Step 2: Deploy Backend to Render

1. Sign in to [Render](https://render.com/) with GitHub.
2. Click **New +** $\to$ **Web Service**.
3. Select your repository: `https://github.com/amitgavane/AI-Career-Roadmap`.
4. Configure the service settings:
   - **Name**: `ai-career-roadmap-api`
   - **Region**: Singapore (or closest)
   - **Branch**: `main`
   - **Root Directory**: `server`
   - **Runtime**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `node server.js`
   - **Plan**: `Free`
5. In **Environment Variables**, add:
   | Key | Value |
   | :--- | :--- |
   | `NODE_ENV` | `production` |
   | `MONGODB_URI` | *Your MongoDB Atlas connection URI from Step 1* |
   | `GEMINI_API_KEY` | *Your Google Gemini API Key* |
   | `GEMINI_MODEL` | `gemini-2.5-flash` |
   | `JWT_SECRET` | *A random 64-char string (e.g. `super_secret_jwt_key_...`)* |
   | `JWT_EXPIRES_IN` | `7d` |
   | `CLIENT_URL` | `https://*.vercel.app` *(or your Vercel URL once generated)* |

6. Click **Deploy Web Service**.
7. Once deployed, note your public API URL:  
   `https://ai-career-roadmap-api.onrender.com`  
   *(Verify via `https://ai-career-roadmap-api.onrender.com/api/health`)*

---

## 4. Step 3: Deploy Frontend to Vercel

1. Sign in to [Vercel](https://vercel.com/) with GitHub.
2. Click **Add New...** $\to$ **Project**.
3. Import your GitHub repository: `AI-Career-Roadmap`.
4. Configure the project:
   - **Framework Preset**: `Vite`
   - **Root Directory**: `client` *(Click Edit and choose `client`)*
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
5. In **Environment Variables**, add:
   | Key | Value |
   | :--- | :--- |
   | `VITE_API_BASE_URL` | `https://ai-career-roadmap-api.onrender.com/api` |

6. Click **Deploy**.
7. Once finished, Vercel gives you a permanent public URL:  
   `https://ai-career-roadmap.vercel.app`

---

## 5. Automated Health & Verification

- **API Health:** `GET https://<your-render-url>/api/health`
- **SPA Rewrite Verification:** Refreshing any subroute (e.g. `/dashboard`, `/roadmap`) works via `client/vercel.json`.
- **Auto-Seeding:** On first boot with a fresh cloud MongoDB database, the server automatically seeds the 100+ taxonomy skills and default engineering job roles.
