# Backend contract (what the frontend calls)

Base URL: `NEXT_PUBLIC_API_URL` (default `http://localhost:8080/api`). JSON in, JSON out.
Login is a cookie, so the backend must allow CORS with credentials from the site's address.
Errors: any non-2xx status with body `{ "error": "Message a receptionist can read" }`.

The backend decides: totals, deposit amount, booking status, room status, "today".
The frontend sends only what the user typed or picked.

| Call                                        | Who                            | Body / query                                                         | Returns                            |
| ------------------------------------------- | ------------------------------ | -------------------------------------------------------------------- | ---------------------------------- |
| GET /rooms                                  | everyone                       |                                                                      | Room[]                             |
| GET /rooms/available                        | everyone                       | ?checkIn&checkOut&guests                                             | Room[] free for those dates        |
| POST /rooms, PUT /rooms/{id}                | staff                          | Room fields                                                          | Room                               |
| DELETE /rooms/{id}                          | staff                          |                                                                      | 204. 409 if it has active bookings |
| GET /bookings                               | staff (guests: only their own) |                                                                      | Booking[]                          |
| POST /bookings                              | everyone                       | guest, phone, roomId, checkIn, checkOut, paymentPlan, depositMethod? | Booking. 409 if the room is taken  |
| PATCH /bookings/{id}/status                 | staff                          | { status }                                                           | Booking                            |
| POST /bookings/{id}/check-out               | staff                          | { extra, extraNote }                                                 | Booking                            |
| GET /payments                               | staff                          |                                                                      | Payment[]                          |
| POST /bookings/{id}/payments                | staff                          | { amount, method }                                                   | Payment. 400 if above the balance  |
| GET /guests, POST /guests, PUT /guests/{id} | staff                          | Guest fields                                                         | Guest(s). 409 if the phone exists  |
| GET /settings, PUT /settings                | staff (GET: public fields)     | Settings                                                             | Settings                           |
| GET /activities                             | staff                          |                                                                      | string[]                           |

Rules the backend must enforce

- Double booking: check and insert in one database transaction (Postgres: exclusion constraint on room + date range).
- POST /bookings: total = nights x room price from the database. Deposit = depositPercent of the total. "Advance deposit" is Confirmed only after the payment succeeds.
- Every staff call checks the role from the signed access_token cookie.
