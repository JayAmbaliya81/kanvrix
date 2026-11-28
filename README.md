# Kanvrix

## Overview

Kanvrix is a full-stack, multi-tenant project management platform built with the MERN stack. It helps teams organize their work, manage projects, assign tasks, track progress, and collaborate from a single dashboard.

The application follows an organization-based structure: `Organization → Workspace → Project → Task`, with role-based access to manage resources across teams.

**Live Demo:** [https://kanvrix.vercel.app/](https://kanvrix.vercel.app/)

## Features

- JWT authentication with access and refresh tokens
- Organization, workspace, and project management
- Role-based access control (RBAC)
- Task assignment, priorities, deadlines, and status tracking
- Drag-and-drop Kanban board and task list view
- Task comments, labels, and file attachments
- Member invitations and in-app notifications
- Responsive dashboard

## Tech Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React, Vite, Tailwind CSS, React Router |
| State & Forms | TanStack Query, React Context, Axios, React Hook Form, Zod |
| Backend | Node.js, Express.js, REST API |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcrypt |
| File Storage | Cloudinary, Multer |

## Project Structure

```text
kanvrix/
├── client/       # React frontend
├── server/       # Express REST API
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 24 (recommended) and npm
- MongoDB (local instance or MongoDB Atlas)
- Cloudinary account (required for avatar and file uploads)

### 1. Clone the repository

Copy the repository URL from GitHub using the **Code** button.

```bash
git clone https://github.com/JayAmbaliya81/kanvrix.git
cd kanvrix
```

### 2. Set up the backend

```bash
cd server
npm ci
cp .env.sample .env
```

Configure `server/.env` with your own credentials:

```env
PORT=5000
CORS_ORIGIN=http://localhost:5173
MONGODB_URI=mongodb://127.0.0.1:27017/kanvrix

ACCESS_TOKEN_SECRET=your_access_token_secret
ACCESS_TOKEN_EXPIRY=1d
REFRESH_TOKEN_SECRET=your_refresh_token_secret
REFRESH_TOKEN_EXPIRY=10d

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
CLOUDINARY_FOLDER=kanvrix
```

Use your Atlas connection string if you are using MongoDB Atlas. Replace the JWT secret placeholders with unique, random secrets. Keep your `.env` files out of version control.

Start the backend:

```bash
npm run dev
```

API: `http://localhost:5000/api/v1`

### 3. Set up the frontend

Open a second terminal from the repository root:

```bash
cd client
npm ci
cp .env.sample .env
```

Set `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api/v1
```

Start the frontend:

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser. Register an account with an avatar, create an organization, and start managing projects.

> On Windows PowerShell, use `Copy-Item .env.sample .env` instead of `cp` if needed.

## Author

Developed by **Jay Ambaliya**

- GitHub: [@jayambaliya](https://github.com/JayAmbaliya81)
- LinkedIn: [Jay Ambaliya](https://www.linkedin.com/in/jay-ambaliya)
