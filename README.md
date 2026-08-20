# E-Commerce REST API

A production-ready RESTful API for an e-commerce application built with **Node.js**, **Express**, **TypeScript**, and **MongoDB**.

## Features

- **JWT Authentication** — Register, login, token refresh with HTTP-only cookie rotation, and logout
- **Role-Based Access Control** — Customer and Admin roles with route-level authorization
- **User Management** — Profile retrieval, user listing, and account activation/deactivation (Admin)
- **Category Management** — Hierarchical categories with tree structure and circular reference prevention
- **Product Management** — Full CRUD with text search, category filtering, price range filtering, sorting, and pagination
- **Order Processing** — Transactional order creation with atomic stock reduction, status tracking, and admin management
- **Input Validation** — Request validation with Zod schemas
- **API Documentation** — Interactive Swagger UI with OpenAPI 3.0 specification
- **Security** — Helmet, CORS, rate limiting, and bcrypt password hashing
- **Error Handling** — Centralized error handler with structured error responses

## Tech Stack

| Layer          | Technology            |
| -------------- | --------------------- |
| Runtime        | Node.js 24            |
| Framework      | Express 5             |
| Language       | TypeScript            |
| Database       | MongoDB (Mongoose 9)  |
| Authentication | JWT (jsonwebtoken)    |
| Validation     | Zod                   |
| Documentation  | Swagger UI / OpenAPI  |
| Containerization | Docker & Docker Compose |

## Project Structure

```
e-commerce-backend/
├── scripts/
│   └── seed-admin.ts            # Seeds the initial admin user
├── src/
│   ├── app.ts                   # Express app setup (middleware, routes)
│   ├── server.ts                # Server bootstrap & graceful shutdown
│   ├── config/
│   │   ├── database.ts          # MongoDB connection
│   │   ├── env.ts               # Environment variable validation (Zod)
│   │   └── swagger.ts           # Swagger/OpenAPI configuration
│   ├── common/
│   │   ├── constants/           # Roles, cookie options
│   │   ├── errors/              # AppError class, global error handler
│   │   ├── middleware/          # authenticate, authorize, validate, rateLimiter, notFound
│   │   ├── types/               # Express type augmentation
│   │   └── utils/               # JWT, password, pagination, slug helpers
│   ├── modules/
│   │   ├── auth/                # Register, login, refresh, logout
│   │   ├── users/               # Profile, user management
│   │   ├── categories/          # Category CRUD, tree structure
│   │   ├── products/            # Product CRUD, search, filtering
│   │   └── orders/              # Order creation, status management
│   └── routes/
│       └── index.ts             # Route aggregator (/api/v1)
├── Dockerfile                   # Multi-stage production build
├── docker-compose.yml           # MongoDB + Seed + Backend services
├── .env.example                 # Environment variable template
├── .env.docker                  # Docker-specific environment config
├── tsconfig.json
└── package.json
```

## API Endpoints

### Authentication

| Method | Endpoint                    | Description              | Access   |
| ------ | --------------------------- | ------------------------ | -------- |
| POST   | `/api/v1/auth/register`     | Register a new user      | Public   |
| POST   | `/api/v1/auth/login`        | Authenticate user        | Public   |
| POST   | `/api/v1/auth/refresh`      | Refresh access token     | Public   |
| POST   | `/api/v1/auth/logout`       | Logout user              | Public   |

### Users

| Method | Endpoint                          | Description                    | Access        |
| ------ | --------------------------------- | ------------------------------ | ------------- |
| GET    | `/api/v1/users/me`                | Get current user profile       | Authenticated |
| GET    | `/api/v1/users`                   | Get all users                  | Admin         |
| PATCH  | `/api/v1/users/:id/status`        | Activate/deactivate a user     | Admin         |

### Categories

| Method | Endpoint                       | Description            | Access |
| ------ | ------------------------------ | ---------------------- | ------ |
| GET    | `/api/v1/categories/tree`      | Get category tree      | Public |
| GET    | `/api/v1/categories`           | Get all categories     | Public |
| GET    | `/api/v1/categories/:id`       | Get category by ID     | Public |
| POST   | `/api/v1/categories`           | Create a category      | Admin  |
| PATCH  | `/api/v1/categories/:id`       | Update a category      | Admin  |
| DELETE | `/api/v1/categories/:id`       | Delete a category      | Admin  |

### Products

| Method | Endpoint                         | Description                   | Access |
| ------ | -------------------------------- | ----------------------------- | ------ |
| GET    | `/api/v1/products`               | Get all products (paginated)  | Public |
| GET    | `/api/v1/products/:id`           | Get product by ID             | Public |
| GET    | `/api/v1/products/admin/all`     | Get all products (inc. inactive) | Admin  |
| POST   | `/api/v1/products`               | Create a product              | Admin  |
| PATCH  | `/api/v1/products/:id`           | Update a product              | Admin  |
| DELETE | `/api/v1/products/:id`           | Delete a product              | Admin  |

### Orders

| Method | Endpoint                         | Description                | Access        |
| ------ | -------------------------------- | -------------------------- | ------------- |
| POST   | `/api/v1/orders`                 | Place a new order          | Authenticated |
| GET    | `/api/v1/orders/my`              | Get my orders              | Authenticated |
| GET    | `/api/v1/orders/my/:id`          | Get my order by ID         | Authenticated |
| GET    | `/api/v1/orders`                 | Get all orders             | Admin         |
| GET    | `/api/v1/orders/:id`             | Get order by ID            | Admin         |
| PATCH  | `/api/v1/orders/:id/status`      | Update order status        | Admin         |

---

## Getting Started

### Prerequisites

Choose **one** of the two setup methods below:

| Method         | Requirements                              |
| -------------- | ----------------------------------------- |
| **Docker**     | Docker and Docker Compose                 |
| **Local**      | Node.js ≥ 24, npm, MongoDB ≥ 7           |

---

## Option 1: Docker Setup (Recommended)

This is the easiest way to get started. Docker Compose spins up MongoDB, seeds the admin user, and starts the API server — all with a single command.

### 1. Clone the repository

```bash
git clone <repository-url>
cd e-commerce-backend
```

### 2. Create the environment files

The Docker setup uses two environment files:

**`.env`** — Used by the seed service to create the admin user:

```bash
cp .env.example .env
```

Edit `.env` and fill in the required values:

```env
NODE_ENV=development
PORT=5000

ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=Admin@123456

MONGODB_URI=mongodb://mongodb:27017/ecommerce

JWT_SECRET=your_super_long_jwt_secret_key_at_least_32_chars
JWT_EXPIRES_IN=1d
JWT_REFRESH_SECRET=your_super_long_refresh_secret_key_at_least_32_chars
JWT_REFRESH_EXPIRES_IN=7d

CORS_ORIGIN=http://localhost:3000
```

**`.env.docker`** — Used by the backend service (already included in the repo). Verify the `MONGODB_URI` uses the Docker service name:

```env
MONGODB_URI=mongodb://mongodb:27017/ecommerce
```

> **Note:** Inside Docker, use `mongodb` (the service name) as the hostname instead of `localhost`.

### 3. Build and start

```bash
docker compose up --build -d
```

This will:
1. Start **MongoDB** and wait for it to be healthy
2. Run the **seed** service to create the admin user
3. Start the **backend** API server

### 4. Verify

```bash
# Check running containers
docker compose ps

# Check API health
curl http://localhost:5000/health

# View logs
docker compose logs -f backend
```

### 5. Access the API

| Service        | URL                                |
| -------------- | ---------------------------------- |
| API Base       | http://localhost:5000/api/v1       |
| Swagger UI     | http://localhost:5000/api-docs     |
| Health Check   | http://localhost:5000/health       |

### Stop and clean up

```bash
# Stop all services
docker compose down

# Stop and remove volumes (wipes database)
docker compose down -v
```

---

## Option 2: Local Setup

### 1. Clone the repository

```bash
git clone <repository-url>
cd e-commerce-backend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

```bash
cp .env.example .env
```

Edit `.env` and fill in the required values:

```env
NODE_ENV=development
PORT=5000

ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=Admin@123456

MONGODB_URI=mongodb://localhost:27017/ecommerce

JWT_SECRET=your_super_long_jwt_secret_key_at_least_32_chars
JWT_EXPIRES_IN=1d
JWT_REFRESH_SECRET=your_super_long_refresh_secret_key_at_least_32_chars
JWT_REFRESH_EXPIRES_IN=7d

CORS_ORIGIN=http://localhost:3000
```

> **Note:** For local development, `MONGODB_URI` should point to `localhost`.

### 4. Start MongoDB

Make sure MongoDB is running locally. If installed via package manager:

```bash
# Ubuntu/Debian
sudo systemctl start mongod

# macOS (Homebrew)
brew services start mongodb-community
```

Or run MongoDB in Docker while developing locally:

```bash
docker run -d --name ecommerce-mongodb -p 27017:27017 -v mongodb_data:/data/db mongo:8
```

### 5. Seed the admin user

```bash
npm run seed:admin
```

### 6. Start the development server

```bash
npm run dev
```

The server starts at `http://localhost:5000` with hot-reload enabled.

### 7. Access the API

| Service        | URL                                |
| -------------- | ---------------------------------- |
| API Base       | http://localhost:5000/api/v1       |
| Swagger UI     | http://localhost:5000/api-docs     |
| Health Check   | http://localhost:5000/health       |

---

## Available Scripts

| Script              | Command              | Description                              |
| ------------------- | -------------------- | ---------------------------------------- |
| `npm run dev`       | `tsx watch src/server.ts` | Start development server with hot-reload |
| `npm run build`     | `tsc`                | Compile TypeScript to JavaScript         |
| `npm start`         | `node dist/server.js`| Start production server                  |
| `npm run typecheck` | `tsc --noEmit`       | Type-check without emitting files        |
| `npm run seed:admin`| `tsx scripts/seed-admin.ts` | Create the initial admin user     |

---

## Environment Variables

| Variable               | Required | Default                  | Description                              |
| ---------------------- | -------- | ------------------------ | ---------------------------------------- |
| `NODE_ENV`             | No       | `development`            | Environment (`development`, `test`, `production`) |
| `PORT`                 | No       | `5000`                   | Server port                              |
| `ADMIN_EMAIL`          | Yes      | —                        | Admin account email (for seeding)        |
| `ADMIN_PASSWORD`       | Yes      | —                        | Admin account password (min 8 chars)     |
| `MONGODB_URI`          | Yes      | —                        | MongoDB connection string                |
| `JWT_SECRET`           | Yes      | —                        | Access token signing secret (min 32 chars) |
| `JWT_EXPIRES_IN`       | No       | `1d`                     | Access token expiry (e.g., `15m`, `1h`, `1d`) |
| `JWT_REFRESH_SECRET`   | Yes      | —                        | Refresh token signing secret (min 32 chars) |
| `JWT_REFRESH_EXPIRES_IN`| No      | `7d`                     | Refresh token expiry                     |
| `CORS_ORIGIN`          | No       | `http://localhost:3000`  | Allowed CORS origin                      |

---

## API Documentation

Interactive API documentation is available via **Swagger UI** at:

```
http://localhost:5000/api-docs
```

The documentation includes:
- All 22 endpoints with request/response schemas
- Authentication flow with Bearer token support
- Try-it-out functionality for testing endpoints directly
- Request body examples and validation rules
- Error response formats

To test protected endpoints in Swagger UI:
1. Use the **POST /api/v1/auth/login** endpoint to get an `accessToken`
2. Click the **Authorize** 🔒 button at the top
3. Enter `<your-access-token>` (without the `Bearer` prefix)
4. Click **Authorize** — all locked endpoints will now include the token

---

## Authentication Flow

```
Register/Login → accessToken (response body) + refreshToken (HTTP-only cookie)
                         │
                         ▼
              Use accessToken in Authorization header:
              Authorization: Bearer <accessToken>
                         │
                         ▼
              When accessToken expires:
              POST /api/v1/auth/refresh → new accessToken + rotated refreshToken
                         │
                         ▼
              POST /api/v1/auth/logout → refreshToken revoked & cookie cleared
```

---

## License

ISC
