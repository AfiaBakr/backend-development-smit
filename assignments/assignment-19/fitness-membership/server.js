require('dotenv').config();
const express = require('express');
const swaggerUi = require('swagger-ui-express');
const openapi = require('./openapi.json');

const { STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET, PORT = 4242 } = process.env;
const BASE_URL = process.env.BASE_URL || `http://localhost:${PORT}`;
if (!STRIPE_SECRET_KEY?.startsWith('sk_test_')) {
  console.error('Put a Stripe SANDBOX key (sk_test_...) in your .env file.');
  process.exit(1);
}
const stripe = require('stripe')(STRIPE_SECRET_KEY);
const app = express();

// Prices are fixed on the server so the browser cannot change them
const PLANS = {
  session: { name: 'Personal Training Session', amount: 1500, mode: 'payment' },
  membership: { name: 'Premium Gym Membership', amount: 2500, mode: 'subscription' },
};

// Must come BEFORE express.json(): signature verification needs the raw body
app.post('/webhook', express.raw({ type: 'application/json' }), (req, res) => {
  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, req.headers['stripe-signature'], STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.log('Signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }
  const o = event.data.object;
  const messages = {
    'checkout.session.completed': `Checkout completed: ${o.id} (${o.payment_status})`,
    'payment_intent.payment_failed': `Payment failed: ${o.id} - ${o.last_payment_error?.message}`,
    'invoice.paid': `Invoice paid: ${o.id} ($${o.amount_paid / 100})`,
    'invoice.payment_failed': `Invoice payment failed: ${o.id}`,
    'customer.subscription.created': `Subscription created: ${o.id} (${o.status})`,
    'customer.subscription.deleted': `Subscription ended: ${o.id}`,
  };
  console.log(`[${event.type}] ${messages[event.type] || 'not handled'}`);
  res.json({ received: true });
});

app.use(express.json());
app.use(express.static('public'));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openapi));

app.post('/api/checkout', async (req, res) => {
  const type = req.body?.type;
  if (!Object.hasOwn(PLANS, type)) return res.status(400).json({ error: 'type must be "session" or "membership"' });
  const plan = PLANS[type];
  try {
    const price_data = { currency: 'usd', unit_amount: plan.amount, product_data: { name: plan.name } };
    if (plan.mode === 'subscription') price_data.recurring = { interval: 'month' };
    const session = await stripe.checkout.sessions.create({
      mode: plan.mode,
      line_items: [{ price_data, quantity: 1 }],
      success_url: `${BASE_URL}/?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${BASE_URL}/?cancelled=true`,
    });
    res.json({ id: session.id, url: session.url });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Could not create Checkout Session' });
  }
});

app.get('/api/session/:id', async (req, res) => {
  try {
    const s = await stripe.checkout.sessions.retrieve(req.params.id, { expand: ['subscription'] });
    res.json({
      sessionId: s.id,
      status: s.status,
      paymentStatus: s.payment_status,
      amount: s.amount_total / 100,
      currency: s.currency,
      email: s.customer_details?.email || null,
      paymentIntentId: s.payment_intent,
      subscriptionId: s.subscription?.id || null,
      subscriptionStatus: s.subscription?.status || null,
    });
  } catch (err) {
    res.status(404).json({ error: 'Session not found' });
  }
});

app.listen(PORT, () => console.log(`App: ${BASE_URL}  |  Swagger: ${BASE_URL}/api-docs`));
