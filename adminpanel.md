# Selaigor Admin & Manager API

Base URL: `http://localhost:PORT/api` (replace `PORT` with the backend port, or use your deployed API URL).

All protected endpoints require this header:

```http
Authorization: Bearer <token>
Content-Type: application/json
```

Get `token` by logging in. Keep it in your frontend storage and send it with every protected request.

## Permissions

| Action | Admin | Manager |
| --- | :---: | :---: |
| See all orders/payment details | Yes | Yes |
| Accept or reject a pending order/payment | Yes | Yes |
| Add, edit, delete products | Yes | Yes |
| See all users | Yes | No |
| Make a customer a manager / demote a manager | Yes | No |
| Delete customer or manager accounts | Yes | No |

An admin cannot be changed or deleted through the user-management API. A manager cannot access any `/admin/*` user endpoint.

## Login

### `POST /auth/login`

Public endpoint. Use an existing `admin` or `manager` user account.

```json
{
  "identifier": "admin@example.com",
  "password": "your-password"
}
```

Successful response includes the `token` and logged-in `user`:

```json
{
  "success": true,
  "token": "eyJ...",
  "user": { "id": 1, "name": "Admin", "role": "admin" }
}
```

Use `user.role` to hide frontend menus that the current account cannot use. Backend permission is enforced independently, so hiding a menu alone is not security.

## Orders and payment verification

The customer places an order with a bKash Transaction ID. New orders start with `status: "pending"`. The manager/admin manually checks payment in bKash, then accepts or rejects the order. `accepted` is therefore the payment-verified/order-accepted status displayed to the customer from `GET /orders/my`.

### `GET /orders/admin`

Roles: **admin, manager**. Returns all orders, including customer name, address, bKash payment number, transaction ID, items, custom measurement selection, total and current status.

```json
{
  "success": true,
  "data": [{
    "id": 12,
    "customerName": "Rahim",
    "phone": "01700000000",
    "paymentNumber": "01727635462",
    "transactionId": "ABC12345",
    "totalAmount": 2500,
    "status": "pending",
    "items": []
  }]
}
```

### `PATCH /orders/admin/:id`

Roles: **admin, manager**. Only a `pending` order can be reviewed once.

Accept after bKash payment is verified:

```json
{ "status": "accepted" }
```

Reject when payment/order is invalid (a note is required):

```json
{
  "status": "rejected",
  "note": "bKash transaction ID was not found."
}
```

Success:

```json
{ "success": true, "message": "Order accepted." }
```

When accepted, the customer calling `GET /orders/my` receives `status: "accepted"`; their existing Orders page should display it as “Order accepted”.

## Products

### `GET /products`

Public. Use to populate the product table. It returns product details, image URL array, colors, stock, price and category. Products include `flashSale` when a sale is configured, with `salePrice`, `startTime`, and `endTime`.

### `GET /categories`

Public. Load this before showing the Add/Edit Product form. Use a category's `id` as `categoryId` below.

### `POST /products`

Roles: **admin, manager**. Creates a product.

```json
{
  "categoryId": 12,
  "title": "Blue Cotton Kurti",
  "slug": "blue-cotton-kurti",
  "description": "Comfortable cotton kurti.",
  "price": 1450,
  "stock": 20,
  "images": ["/uploads/products/blue-kurti-1.jpg"],
  "standardSizes": ["XS", "S", "M", "L", "XL"],
  "supportsCustomMeasurement": true,
  "measurementProfileId": 1,
  "colors": [
    { "name": "Blue", "code": "#1d4ed8" }
  ],
  "flashSale": {
    "salePrice": 1190,
    "startTime": "2026-10-28T20:00",
    "endTime": "2026-10-30T23:59"
  }
}
```

`slug` is optional; if omitted, it is generated from title. It must be unique. `images` is an optional array of up to 10 image URLs (absolute `https://...` URLs or a `/...` server path). `colors` is optional, up to 20 entries.

`standardSizes` is the exact list of ready sizes customers can select. Leave it as `[]` if this item has no standard size. To enable Custom Measurement, set `supportsCustomMeasurement` to `true` and send an active `measurementProfileId`. If custom measurement is disabled, use `false` and `null` respectively.

`flashSale` is optional. When provided, its sale price must be greater than zero and lower than the product price, and `startTime` must be earlier than `endTime` in `YYYY-MM-DDTHH:mm` format. Omit it to create a product without a sale.

### `GET /products/measurement-profiles`

Roles: **admin, manager**. Returns the active custom-measurement forms. Load it for the product add/edit screen, then pass the selected profile's `id` as `measurementProfileId`. The current profiles are Women Basic Garment and Kids Basic Garment.

Response:

```json
{ "success": true, "message": "Product created.", "data": { "id": 41 } }
```

### `PATCH /products/:id`

Roles: **admin, manager**. Sends the complete product body using the same fields as create. Any supplied `images` and `colors` replace the current lists. Supply `flashSale: null` to remove the product's sale, or provide a sale object to replace its current sale; omitting `flashSale` leaves the existing sale unchanged.

```json
{
  "categoryId": 12,
  "title": "Blue Cotton Kurti - Updated",
  "price": 1500,
  "stock": 15,
  "images": ["/uploads/products/blue-kurti-1.jpg"],
  "colors": [{ "name": "Navy", "code": "#172554" }]
}
```

### `DELETE /products/:id`

Roles: **admin, manager**. Deletes a product. A product already used in an order is protected to keep order history correct; API returns `409` in that case.

## User management (admin only)

### `GET /admin/users`

Role: **admin**. Returns every customer, manager and admin. Fields include name, phone, email, role, creation time, `orderCount`, and `totalSpent` (accepted orders only).

### `PATCH /admin/users/:id/role`

Role: **admin**. Promote customer to manager or demote manager to customer.

Promote:

```json
{ "role": "manager" }
```

Demote:

```json
{ "role": "customer" }
```

This endpoint never creates an admin role and cannot modify an admin account. The currently logged-in admin also cannot change their own role.

### `DELETE /admin/users/:id`

Role: **admin**. Deletes a customer or manager. It cannot delete admins or the current admin. A user with existing orders is protected because orders must keep their customer record; the API returns `409` instead. In that case, use the role endpoint instead of deleting.

## Recommended frontend flow

1. Login, store `token` and `user.role`.
2. For admin: fetch `/orders/admin`, `/products`, `/categories`, and `/admin/users`.
3. For manager: fetch `/orders/admin`, `/products`, and `/categories`; do not show user management.
4. On an order screen, show `transactionId`, `paymentNumber`, amount and items. After manually checking bKash, call `PATCH /orders/admin/:id` with `accepted` or `rejected`.
5. Refresh the order list after every mutation. Handle `401` by logging out; handle `403` by showing “You do not have permission”; handle `409` by showing the API message.

## Newsletter subscriptions

The public `POST /newsletter/subscribe` endpoint accepts `{ "email": "customer@example.com" }`. Admins can view and remove subscribers in the Subscribers panel, backed by `GET /admin/newsletter-subscribers` and `DELETE /admin/newsletter-subscribers/:id`. The backend sends no more than one daily digest per subscriber, and sends nothing on days without new products or active flash sales. Digest emails show product images, prices, and links.

Run the backend database migrations before deploying this feature:

```bash
npm run migrate
```

The backend needs `SMTP_EMAIL`, `SMTP_APP_PASSWORD`, and `FRONTEND_URL` to send notifications. Set `BACKEND_PUBLIC_URL` to the public backend origin without `/api` (for example `https://api.example.com`) so email images load. Render deployments use `RENDER_EXTERNAL_URL` automatically when `BACKEND_PUBLIC_URL` is unset. Without a public backend URL, emails still send but product images cannot load.
