# Online Fitness Membership System
Stripe Sandbox: one-time payment ($15), monthly subscription ($25), webhooks and Swagger docs.

## Run
1. Install Node.js 18+ and the Stripe CLI.
2. `npm install`
3. Copy `.env.example` to `.env` and add your sandbox secret key.
4. `stripe login`, then `stripe listen --forward-to localhost:4242/webhook`
5. Copy the `whsec_...` value it prints into `.env`.
6. In a second terminal: `npm start`
7. Open http://localhost:4242 (Swagger: http://localhost:4242/api-docs)

## Test and take screenshots
Use any future expiry date, any CVC and any name.

| Screenshot | How |
|---|---|
| Frontend | Open the home page |
| Successful payment | Book Session, card 4242 4242 4242 4242 |
| Declined payment | Book Session, card 4000 0000 0000 0002 |
| Subscription | Subscribe Now with 4242, then open Subscriptions in the Stripe Sandbox Dashboard |
| Webhook events | Terminal running `npm start` |
| Swagger | POST /api/checkout, then GET /api/session/{id} with the returned id, then POST /webhook (400 is expected) |

To produce the other events:
- `customer.subscription.deleted`: cancel the subscription immediately in the Dashboard.
- `invoice.payment_failed`: run `stripe trigger invoice.payment_failed`.

Never commit `.env` or show secret keys (including `whsec_`) in screenshots.
