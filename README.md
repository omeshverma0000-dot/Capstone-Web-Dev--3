# ShopSphere - Full-Stack E-Commerce Platform

Capstone project (Full-Stack Web Development, Project 3: E-Commerce Platform).
Customers browse products, manage a cart and wishlist, check out with a **simulated payment**, and track orders. Admins manage products, categories and orders.

## Tech stack
| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, React Router, Tailwind CSS |
| Backend | Node.js, Express.js, express-validator |
| Database | MongoDB with Mongoose |
| Auth | JWT access token, bcrypt password hashing |
| Deployment | MongoDB Atlas, Render (API), Vercel (client) |

## Features
- Register, login, logout, protected routes, JWT auth, bcrypt hashing
- Roles: `admin` and `customer`, enforced on backend routes (not only hidden in the UI)
- Product catalogue: search, category filter, price range, sorting, pagination, stock status, variants, image gallery
- Cart (saved per user) with quantity controls and stock validation; wishlist
- Checkout: saved addresses, order summary, shipping and tax, stock validation, **mock payment** (no card data collected)
- Orders: history, detail, status tracker (Placed, Confirmed, Shipped, Delivered, Cancelled), customer cancel (restores stock)
- Admin: dashboard stats, product CRUD, category management, order status updates
- Loading, empty and error states, toast notifications, delete confirmations, responsive layout

## Project structure
```
client/   React app (components, pages, context, api helper)
server/   Express API (config, controllers, middleware, models, routes, utils)
```

## Run locally
Requirements: Node.js 18+, MongoDB (local or Atlas).

**1. API**
```bash
cd server
npm install
cp .env.example .env        # then edit values
npm run seed                # creates demo users, categories, products
npm run dev                 # http://localhost:5000
```
**2. Client**
```bash
cd client
npm install
cp .env.example .env        # VITE_API_URL=http://localhost:5000/api
npm run dev                 # http://localhost:5173
```

## Environment variables
`server/.env`
| Name | Purpose |
|---|---|
| PORT | API port (default 5000) |
| MONGO_URI | MongoDB connection string |
| JWT_SECRET | Long random secret for signing tokens |
| JWT_EXPIRES_IN | Token lifetime, e.g. 7d |
| CLIENT_URL | Frontend URL allowed by CORS |

`client/.env`
| Name | Purpose |
|---|---|
| VITE_API_URL | Base URL of the API, ending in /api |

Never commit real `.env` files.

## Demo credentials (created by `npm run seed`)
| Role | Email | Password |
|---|---|---|
| Admin | admin@shop.com | admin123 |
| Customer | customer@shop.com | customer123 |

## Database models
- **User**: name, email (unique), password (hashed), role, addresses[], wishlist[] (refs Product)
- **Category**: name, slug
- **Product**: name, description, price, images[], category (ref), stock, variants[], status
- **Cart**: user (ref, unique), items[] {product (ref), quantity, variant}
- **Order**: user (ref), items[] (snapshot), addressSnapshot, totals, paymentStatus, orderStatus

## API endpoints
Base path `/api`. "Auth" = JWT required, "Admin" = admin role required.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | /auth/register | Public | Register (role is always customer) |
| POST | /auth/login | Public | Login, returns token |
| GET | /auth/me | Auth | Current user, addresses, wishlist |
| POST | /auth/addresses | Auth | Add address |
| DELETE | /auth/addresses/:id | Auth | Delete address |
| GET | /products | Public | List (q, category, minPrice, maxPrice, sort, page, limit) |
| GET | /products/:id | Public | Product details |
| POST | /products | Admin | Create product |
| PUT | /products/:id | Admin | Update product |
| DELETE | /products/:id | Admin | Delete product |
| GET | /categories | Public | List categories |
| POST | /categories | Admin | Create category |
| DELETE | /categories/:id | Admin | Delete category (blocked if it has products) |
| GET | /cart | Auth | Get cart |
| POST | /cart | Auth | Add item |
| PUT | /cart/:itemId | Auth | Change quantity |
| DELETE | /cart/:itemId | Auth | Remove item |
| GET | /wishlist | Auth | List wishlist |
| POST | /wishlist/:productId | Auth | Toggle wishlist item |
| POST | /orders/checkout | Auth | Place order with mock payment |
| GET | /orders/mine | Auth | My orders |
| GET | /orders/:id | Auth | Order detail (owner or admin) |
| PUT | /orders/:id/cancel | Auth | Cancel own order (Placed/Confirmed only) |
| GET | /orders/admin/all | Admin | All orders |
| GET | /orders/admin/stats | Admin | Dashboard statistics |
| PUT | /orders/:id/status | Admin | Update order status |

Errors use JSON `{ "message": "..." }` with proper HTTP status codes (400, 401, 403, 404, 409, 500).

## Deployment
1. **MongoDB Atlas**: create a free cluster, add a database user, allow network access (0.0.0.0/0 for the demo), copy the connection string.
2. **API on Render**: New Web Service from your GitHub repo. Root directory `server`, build command `npm install`, start command `npm start`. Set env vars `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_URL` (your Vercel URL, no trailing slash). After the first deploy, run the seed once: set `MONGO_URI` locally to the Atlas string and run `npm run seed` in `server/`.
3. **Client on Vercel**: Import the repo. Root directory `client`, framework Vite. Set `VITE_API_URL` to `https://<your-render-service>.onrender.com/api`. Deploy. (`vercel.json` handles page refreshes on routes.)
4. Update `CLIENT_URL` on Render to the final Vercel URL and redeploy the API.

Render's free tier sleeps when idle, so the first request after a pause can take about 30 seconds.

## Notes
- Payment is a simulation. No card data is collected or stored.
- Libraries used: React, Vite, Tailwind CSS, Express, Mongoose, bcryptjs, jsonwebtoken, express-validator, cors, dotenv.
