# Price Quote System

Next.js (JavaScript) + MongoDB. One sales staff user creates quotes, marks them accepted or rejected, and an order is created when a quote is accepted.

## Run

1. Put the MongoDB connection string in `.env.local`:
   `MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>/price_quote_system`
2. `npm install`
3. `npm run dev` and open http://localhost:3000
4. Login: `staff` / `staff123`

Sample data loads automatically the first time the app connects to an empty database.

## Collections

| Collection | What it stores |
|---|---|
| users | the single staff login |
| customers | Ravi, Priya, Anil |
| products | Laptop, Keyboard, Monitor, Mouse with a default price |
| quotes | customer, valid until, status, items (product, qty, price), total |
| orders | quoteId it came from, customer, same items and prices, total, order date |
| counters | next number for quotes (Q1, Q2...) and orders (O1, O2...) |

## Assumptions

1. Only one user (sales staff). Login is a simple username/password check stored in the database, and a cookie keeps them logged in.
2. Quote numbers are Q1, Q2, ... and order numbers are O1, O2, ... (MongoDB has no auto increment, so a `counters` collection is used).
3. "Valid until" is the last day a quote can be accepted. A quote valid until 31 Dec can still be accepted on 31 Dec and becomes Expired on 1 Jan.
4. Expiry is checked when the quotes list loads and before accepting or rejecting, so an Open quote past its date is changed to Expired.
5. Only Open quotes can be accepted or rejected. Accepted, Rejected and Expired are final.
6. The price per item in a quote starts from the product's price but the staff member can change it (it is an offer). The order copies the quote's items and prices exactly, so later product price changes do not affect it.
7. Quantity must be a whole number above 0. Price must be above 0. A quantity of 0 means the product is not in the quote.
8. A new quote's valid-until date must be today or later.
9. Sample quote dates use the current year (Q1 31 Dec, Q2 20 Dec). An extra sample quote Q3 (Anil, valid until 10 Dec) is added to show the Expired status.
10. Customer and product names are copied into the quote and order so they show the details as they were at that time.

## Test cases

| # | Case | Type | Expected |
|---|---|---|---|
| 1 | Open any page without login | Edge | Redirected to login |
| 2 | Wrong password | Edge | "Wrong username or password" |
| 3 | Login staff / staff123 | Normal | Quotes list opens |
| 4 | Sample data | Normal | Q1 Ravi Rs. 4,20,000 Open, Q2 Priya Rs. 1,20,000 Open, Q3 Anil Expired |
| 5 | Accept Q1 | Normal | Q1 Accepted, order O1 from Q1 with Laptop x 10 @ 40,000 and Keyboard x 20 @ 1,000, total Rs. 4,20,000 |
| 6 | Accept Q1 again | Edge | Error, no second order |
| 7 | Reject Q2 | Normal | Q2 Rejected, no order |
| 8 | Accept a rejected or expired quote | Edge | Error, status unchanged |
| 9 | Accept a quote id that does not exist | Edge | "Quote not found" |
| 10 | Create quote with 2 products | Normal | New quote Open with correct total |
| 11 | Create quote with no customer | Edge | Error |
| 12 | Create quote with all quantities 0 | Edge | "Add at least one product" |
| 13 | Quantity negative, decimal (1.5) or text | Edge | Error |
| 14 | Price 0, negative or blank for a chosen product | Edge | Error |
| 15 | Valid until in the past or not a date | Edge | Error |
| 16 | Valid until today | Edge | Allowed |
| 17 | Open quote whose valid-until date has passed | Edge | Shows Expired, cannot accept |
| 18 | Logout then open quotes | Normal | Redirected to login |
