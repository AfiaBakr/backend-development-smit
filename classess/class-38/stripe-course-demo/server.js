// =====================================================
// 1. IMPORT REQUIRED PACKAGES
// =====================================================

// Load environment variables from the .env file.
// This allows us to access secret API keys securely.
require('dotenv').config();

// Import Express.js to create the backend server and APIs.
const express = require('express');

// Import Stripe SDK to communicate with Stripe's APIs.
const Stripe = require('stripe');

// Import Swagger UI to display and test API documentation.
const swaggerUi = require('swagger-ui-express');

// Import Node.js built-in path module to manage file paths.
const path = require('path');

// Import the OpenAPI configuration containing API documentation.
const openapi = require('./openapi.json');


// =====================================================
// 2. STRIPE AND EXPRESS CONFIGURATION
// =====================================================

// Get the Stripe secret key from the .env file.
// If the key is missing, use an empty string.
const key = process.env.STRIPE_SECRET_KEY || '';

// Check that the key has a supported test-key prefix.
// This prevents accidental use of live payment keys.
// Stripe itself will validate whether the key is authentic.
if (!/^(sk_test_|rk_test_|rkcs_test_)/.test(key) ||
    key.includes('replace_me')) {

    throw new Error(
        'Put a valid Stripe Sandbox secret key in .env. Live keys are not allowed.'
    );
}

// Initialize Stripe using the secret API key.
const stripe = new Stripe(key);

// Create an Express application.
const app = express();

// Define the base URL of our local application.
const baseUrl = 'http://127.0.0.1:3000';

// Create a Set to store processed webhook event IDs.
// This helps prevent processing the same event twice.
// The data will be lost when the server restarts.
const seenEvents = new Set();


// =====================================================
// 3. STRIPE WEBHOOK API
// =====================================================

// A webhook receives automatic notifications from Stripe
// whenever a payment or subscription event occurs.

// IMPORTANT:
// Stripe requires the original raw request body to verify
// the webhook signature. Therefore, this route must be
// declared BEFORE app.use(express.json()).

app.post('/webhook',
    express.raw({ type: 'application/json' }),
    (req, res) => {

        // Read the webhook signing secret from the .env file.
        const secret = process.env.STRIPE_WEBHOOK_SECRET;

        // Return HTTP 503 if the webhook secret is not configured.
        if (!secret) {
            return res.status(503).json({
                error: 'Set STRIPE_WEBHOOK_SECRET first.'
            });
        }

        // Declare a variable to store the verified Stripe event.
        let event;

        try {

            // Verify that the webhook request actually came
            // from Stripe using:
            // 1. Original request body
            // 2. Stripe signature header
            // 3. Webhook signing secret

            event = stripe.webhooks.constructEvent(
                req.body,
                req.headers['stripe-signature'],
                secret
            );

        } catch (err) {

            // If signature verification fails,
            // reject the webhook request.
            console.error(
                'Webhook signature failed:',
                err.message
            );

            return res.status(400).json({
                error: 'Invalid webhook signature'
            });
        }

        // Reject live-mode events because this project
        // is designed only for Stripe Sandbox.
        if (event.livemode) {
            return res.status(400).json({
                error: 'Live event rejected'
            });
        }

        // Stripe may deliver the same webhook event again.
        // Check whether this event has already been processed.
        if (seenEvents.has(event.id)) {
            return res.json({
                received: true,
                duplicate: true
            });
        }

        // Extract the Stripe object associated with the event.
        // It can be a Checkout Session, PaymentIntent,
        // Invoice or Subscription object.
        const data = event.data.object;

        // Perform different actions depending on the event type.
        switch (event.type) {

            // CASE 1: Customer completes Stripe Checkout.
            case 'checkout.session.completed':

                // Confirm that the payment belongs to LearnHub
                // and that the customer's payment is successful.
                if (data.metadata?.project === 'learnhub' &&
                    data.payment_status === 'paid') {

                    console.log(
                        'Paid LearnHub checkout:',
                        data.id,
                        data.mode
                    );

                    // In a real application, we could:
                    // Update the order status in the database.
                    // Grant course access to the student.
                    // Send a payment confirmation email.
                }

                break;

            // CASE 2: A payment attempt fails.
            case 'payment_intent.payment_failed':

                console.log(
                    'Payment attempt failed:',
                    data.id
                );

                // In a real application, we could:
                // Record the failed payment attempt.
                // Notify the customer.
                // Allow the customer to retry.

                break;

            // CASE 3: An invoice is successfully paid.
            case 'invoice.paid':

                console.log('Invoice paid:', data.id);

                // This can occur when a customer's
                // subscription invoice is successfully paid.

                break;

            // CASE 4: An invoice payment fails.
            case 'invoice.payment_failed':

                console.log(
                    'Invoice payment failed:',
                    data.id
                );

                // In a real subscription system, we could
                // notify the customer to update payment details.

                break;

            // CASE 5: A subscription is created.
            case 'customer.subscription.created':

            // CASE 6: An existing subscription is updated.
            case 'customer.subscription.updated':

            // CASE 7: A subscription is ended.
            case 'customer.subscription.deleted':

                // All three subscription events use
                // the same logging logic.

                console.log(
                    'Subscription event:',
                    event.type,
                    data.id,
                    data.status
                );

                break;

            // Handle any other Stripe webhook events.
            default:

                console.log('Other event:', event.type);
        }

        // Store the processed event ID to prevent duplicates
        // during the current server session.
        seenEvents.add(event.id);

        // Send HTTP 200 to acknowledge that the webhook
        // was successfully received.
        res.json({ received: true });
    }
);


// =====================================================
// 4. EXPRESS MIDDLEWARE
// =====================================================

// Convert incoming JSON requests into JavaScript objects.
// For example: req.body.type
app.use(express.json());

// Serve frontend files from the public folder.
// This includes index.html, CSS and JavaScript files.
app.use(express.static(path.join(__dirname, 'public')));

// Configure Swagger UI using the OpenAPI specification.
// API documentation will be available at /api-docs.
app.use(
    '/api-docs',
    swaggerUi.serve,
    swaggerUi.setup(openapi)
);


// =====================================================
// 5. PRODUCT CONFIGURATION
// =====================================================

// Define products and their prices on the backend.
// This prevents users from manipulating prices
// through the frontend.

// Stripe expects USD amounts in cents.
// 2000 cents = $20
// 1000 cents = $10

const products = {

    // Product 1: One-time course purchase.
    course: {
        name: 'Web Development Course',
        amount: 2000,
        mode: 'payment'
    },

    // Product 2: Monthly subscription.
    monthly: {
        name: 'Premium Membership',
        amount: 1000,
        mode: 'subscription'
    }
};


// =====================================================
// 6. CREATE STRIPE CHECKOUT SESSION API
// =====================================================

// This API receives a request from the frontend,
// creates a Stripe Checkout Session and returns
// the Stripe payment page URL.

app.post('/api/checkout', async (req, res) => {

    // Get the selected product type from the request body.
    // Example: { "type": "course" }
    const type = req.body?.type;

    // Validate that the customer has selected
    // an available product.
    if (!['course', 'monthly'].includes(type)) {

        return res.status(400).json({
            error: 'Choose course or monthly.'
        });
    }

    // Retrieve the selected product from the products object.
    const product = products[type];

    // Prepare product price information for Stripe.
    const priceData = {

        // Currency used for payment.
        currency: 'usd',

        // Product price in cents.
        unit_amount: product.amount,

        // Product information displayed on Stripe Checkout.
        product_data: {
            name: product.name
        }
    };

    // If the customer selects a monthly membership,
    // configure the payment as recurring every month.
    if (type === 'monthly') {

        priceData.recurring = {
            interval: 'month'
        };
    }

    try {

        // Make an asynchronous API request to Stripe
        // to create a new Checkout Session.

        const session = await stripe.checkout.sessions.create({

            // Determines the payment type:
            // payment = one-time payment
            // subscription = recurring payment
            mode: product.mode,

            // Limit eligible payment methods to cards.
            allowed_payment_method_types: ['card'],

            // Define the product, its price and quantity.
            line_items: [
                {
                    price_data: priceData,
                    quantity: 1
                }
            ],

            // Disable adaptive currency pricing
            // to keep this classroom example in USD.
            adaptive_pricing: {
                enabled: false
            },

            // After successful Checkout, redirect the customer
            // to our website with the Checkout Session ID.
            // Stripe automatically replaces the placeholder
            // with the actual session ID.
            success_url: baseUrl +
                '/?session_id={CHECKOUT_SESSION_ID}',

            // If the customer returns from Checkout
            // using the cancel/back option.
            cancel_url: baseUrl + '/?cancelled=true',

            // Attach additional information to the session.
            // Metadata helps identify LearnHub transactions.
            metadata: {
                project: 'learnhub',
                type
            }
        });

        // Return the Checkout Session ID and Stripe URL
        // to the frontend.
        // The frontend will redirect the customer to this URL.
        res.json({
            id: session.id,
            url: session.url
        });

    } catch (err) {

        // Handle errors returned by the Stripe API.
        console.error(
            'Stripe checkout error:',
            err.message
        );

        // HTTP 502 indicates that the request
        // to the external payment service failed.
        res.status(502).json({
            error: 'Could not create checkout. Check the server terminal.'
        });
    }
});


// =====================================================
// 7. RETRIEVE PAYMENT AND SUBSCRIPTION STATUS API
// =====================================================

// This API retrieves payment information directly from Stripe.

// Receiving a success URL does not prove that a payment
// was completed. We must verify the status from Stripe.

app.get('/api/session/:id', async (req, res) => {

    // Validate the Checkout Session ID format.
    // Sandbox Checkout Session IDs start with cs_test_.
    if (!/^cs_test_[A-Za-z0-9]+$/.test(req.params.id)) {

        return res.status(400).json({
            error: 'Enter a valid Sandbox Checkout Session ID.'
        });
    }

    try {

        // Retrieve the Checkout Session from Stripe
        // using the ID received in the URL parameter.
        const session = await stripe.checkout.sessions.retrieve(
            req.params.id,
            {
                // Expand the subscription object so we can
                // retrieve its ID and current status.
                expand: ['subscription']
            }
        );

        // Check whether the session belongs to LearnHub
        // and is part of the Sandbox environment.
        if (session.livemode ||
            session.metadata?.project !== 'learnhub') {

            return res.status(404).json({
                error: 'LearnHub Sandbox session not found.'
            });
        }

        // Return selected payment and subscription details
        // to the frontend or Swagger UI.

        res.json({

            // Unique Checkout Session ID.
            id: session.id,

            // Payment type: payment or subscription.
            mode: session.mode,

            // Checkout status: open, complete or expired.
            status: session.status,

            // Payment status: paid, unpaid
            // or no_payment_required.
            payment_status: session.payment_status,

            // Total payment amount in cents.
            amount_total: session.amount_total,

            // Currency used for payment.
            currency: session.currency,

            // Subscription ID, if a subscription exists.
            // Otherwise, return null.
            subscription_id: session.subscription?.id || null,

            // Current subscription status.
            // Example: active, canceled or past_due.
            subscription_status:
                session.subscription?.status || null
        });

    } catch (err) {

        // Display the Stripe error in the server terminal.
        console.error(
            'Stripe retrieval error:',
            err.message
        );

        // Return HTTP 404 if the session does not exist.
        if (err.code === 'resource_missing') {

            return res.status(404).json({
                error: 'Session not found.'
            });
        }

        // Handle other errors while retrieving the session.
        res.status(502).json({
            error: 'Could not retrieve session.'
        });
    }
});


// =====================================================
// 8. START EXPRESS SERVER
// =====================================================

// Start the Express server on port 3000.
// 127.0.0.1 restricts the application to the local machine.

app.listen(3000, '127.0.0.1', () => {

    // Display the frontend application URL.
    console.log('LearnHub Sandbox: ' + baseUrl);

    // Display the Swagger API documentation URL.
    console.log('Swagger: ' + baseUrl + '/api-docs');

    // Notify the developer if webhook configuration
    // is incomplete.
    if (!process.env.STRIPE_WEBHOOK_SECRET) {

        console.log('Webhook secret not configured yet.');
    }
});