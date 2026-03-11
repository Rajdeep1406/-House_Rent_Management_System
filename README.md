# HouseHunt – House Rent Management System

A full-stack MERN web application for renting, listing, and managing residential properties.

## Features

- **User Authentication** – Register, login, JWT-based auth, password hashing
- **Property Search** – Filter by location, price, and type
- **Property Listing** – Owners can add properties (pending admin approval)
- **Booking System** – Users book properties; owners confirm/reject
- **Admin Dashboard** – Approve properties, monitor bookings

## Tech Stack

| Layer     | Technology                    |
|----------|-------------------------------|
| Frontend | React.js, Bootstrap, Axios    |
| Backend  | Node.js, Express.js           |
| Database | MongoDB                      |
| Auth     | JWT, bcryptjs                 |

## Prerequisites

- Node.js
- MongoDB
- npm or yarn

## Setup

### 1. Backend

```bash
cd househunt-backend
npm install
```

Create `.env` file (copy from `.env.example`):

```
PORT=5000
MONGO_URI=mongodb://localhost:27017/househunt
JWT_SECRET=your_super_secret_jwt_key_change_in_production
```

Start the server:

```bash
npm run dev
```

### 2. Frontend

```bash
cd househunt-frontend
npm install
```

Create `.env` (optional, defaults to `http://localhost:5000/api`):

```
REACT_APP_API_URL=http://localhost:5000/api
```

Start the app:

```bash
npm start
```

### 3. Create Admin User

1. Register a user via the app.
2. In MongoDB, update the user's role:

```javascript
db.users.updateOne(
  { email: "admin@example.com" },
  { $set: { role: "admin" } }
)
```

Or use MongoDB Compass to change the `role` field from `user` to `admin`.

## API Routes

| Method | Endpoint                  | Description        |
|--------|---------------------------|--------------------|
| POST   | /api/auth/register        | Register user       |
| POST   | /api/auth/login           | Login               |
| GET    | /api/auth/me              | Get current user    |
| GET    | /api/properties           | List properties     |
| GET    | /api/properties/:id       | Get property        |
| POST   | /api/properties           | Create property     |
| PUT    | /api/properties/:id       | Update property     |
| DELETE | /api/properties/:id       | Delete property     |
| PUT    | /api/properties/:id/status| Approve/reject (admin) |
| GET    | /api/bookings             | List bookings       |
| POST   | /api/bookings             | Create booking      |
| PUT    | /api/bookings/:id         | Confirm/reject booking |

## Project Structure

```
househunt-backend/
├── config/db.js
├── controllers/
├── middleware/
├── models/
├── routes/
└── server.js

househunt-frontend/
├── components/
├── context/
├── pages/
├── services/
└── src/App.js
```

## License

ISC
