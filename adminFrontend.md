# Selaigor Admin Panel Frontend

## Location and run command

Frontend application: `admin-panel`

```bash
cd admin-panel
npm run dev
```

The panel calls `http://localhost:5000/api` by default. For another backend URL, create `admin-panel/.env` with:

```env
VITE_API_URL=https://your-api-domain.com/api
```

The backend must be running before login. Start it from `backend` with `npm run dev`.

## Role visibility

The interface uses the role returned by `POST /auth/login`.

| Page / action | Admin | Manager |
| --- | :---: | :---: |
| Dashboard | Yes | Yes |
| Orders & Payments | Yes | Yes |
| Products | Yes | Yes |
| Users | Yes | No |

The Users menu is not rendered for manager accounts. The backend also enforces these restrictions, so changing the frontend does not grant extra access.

## Login page

File: `admin-panel/src/App.jsx`

The initial screen contains email/phone and password fields. It calls `POST /auth/login`.

- Only `admin` and `manager` roles can enter.
- JWT token is saved in `sessionStorage` as `adminToken`.
- User name and role are saved as `adminUser`.
- Every protected API request sends `Authorization: Bearer <adminToken>`.
- Logout clears both session values and returns to the login page.

## Shared layout

After login there is a responsive left sidebar on desktop and a horizontal menu on mobile.

- Shows current user name and role.
- Has Dashboard, Orders & Payments, Products, plus Users for admin only.
- Refresh button reloads current data from the backend.
- Success and error alerts appear after API actions.

## Dashboard page

The Dashboard displays four live values calculated from API data:

1. **Pending payments** — pending orders that require manual bKash verification.
2. **Accepted orders** — all accepted orders.
3. **Accepted revenue** — total of accepted order values.
4. **Total stock** — sum of catalogue stock quantities.

It also shows the six newest orders. “All orders” opens the payment-review page.

API calls used during load:

- `GET /orders/admin`
- `GET /products`
- `GET /categories`
- `GET /admin/users` (admin only)

## Orders & Payments page

This page lists every order. Each row includes order ID/date, customer name, bKash transaction ID, total and status.

The **Review** button opens a modal with:

- Customer phone and delivery address
- bKash payment number and transaction ID
- Product items, quantities, selected color/size/custom measurement and price
- Order total

For a pending order:

- **Verify payment & accept** calls `PATCH /orders/admin/:id` with `{ "status": "accepted" }`.
- **Reject** requires a note, then calls `PATCH /orders/admin/:id` with `{ "status": "rejected", "note": "..." }`.

After the request succeeds, the table automatically reloads. The customer’s existing order page receives the changed status through `GET /orders/my` and shows “Order accepted” for accepted orders.

## Products page

The product table displays product image, name, ID, category, price and stock.

### Add product

Click **Add product**. The modal contains:

- Category dropdown loaded from `GET /categories`
- Product name, optional slug, price and stock
- Description
- Image URLs, one URL per line
- Colors in `Name|Hex` format, one color per line; example `Navy|#172554`
- **Standard sizes**: one exact size per line, such as `XS`, `S`, `M` or `1-2 Years`. Only these entries appear on the customer product page.
- **Custom measurement**: enable the checkbox, then choose a measurement profile. The customer can then switch from Standard Size to Custom Measurement and sees that profile's required measurement fields.

Saving calls `POST /products`.

The form loads the available custom forms from `GET /products/measurement-profiles`. If Custom Measurement is disabled, no profile is sent and customers cannot select that option.

### Edit product

Click **Edit** on a product. Existing values fill the same form. Saving calls `PATCH /products/:id`. Image and color lists replace the old lists, as defined by the backend API.

### Delete product

Click **Delete**, confirm the browser prompt, and the frontend calls `DELETE /products/:id`. The UI displays the backend error if the product is protected because it already belongs to an order.

## Users page — admin only

The page is deliberately unavailable to managers. It lists name, email, phone, join time, accepted-order count, accepted-order spending and role.

- Changing Customer to Manager calls `PATCH /admin/users/:id/role` with `{ "role": "manager" }`.
- Changing Manager to Customer calls the same endpoint with `{ "role": "customer" }`.
- Delete calls `DELETE /admin/users/:id` after a confirmation prompt.
- Admin accounts render as protected and have no role selector or delete action.

The backend preserves users with orders, so a deletion failure is displayed as an error message instead of hiding data.

## Design and files changed

- `admin-panel/src/App.jsx` — all panel views, API client, role checks, modals and interaction logic.
- `admin-panel/src/index.css` — Tailwind component styles for inputs, labels, primary buttons and secondary buttons.
- `adminFrontend.md` — this implementation guide.

The panel is a responsive single-page React interface. It does not use a router: clicking sidebar items switches the visible page while retaining loaded data and the authenticated session.
