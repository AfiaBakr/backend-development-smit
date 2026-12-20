// =====================================================
// 1. SELECT HTML ELEMENTS
// =====================================================

// Select all buttons that have a data-plan attribute.
// Example: <button data-plan="course">Buy Course</button>
const buttons = document.querySelectorAll('[data-plan]');

// Select the panel used to display payment status.
const panel = document.getElementById('status-panel');

// Select the element used to display status messages.
const message = document.getElementById('message');

// Select the element used to display payment details.
const details = document.getElementById('details');


// =====================================================
// 2. DISPLAY PAYMENT STATUS
// =====================================================

// This function displays messages and optional payment
// details on the frontend.

// title = Message to display.
// data = Additional payment information (optional).

function showStatus(title, data = null) {

    // Make the status panel visible.
    panel.hidden = false;

    // Display the provided message.
    message.textContent = title;

    // Hide the details section if no data is available.
    details.hidden = !data;

    // Convert the JavaScript object into formatted JSON.
    // null means no custom field filtering.
    // 2 means use two spaces for indentation.
    // If data is unavailable, display an empty string.
    details.textContent = data
        ? JSON.stringify(data, null, 2)
        : '';
}


// =====================================================
// 3. CREATE STRIPE CHECKOUT SESSION
// =====================================================

// This asynchronous function communicates with the backend
// to create a new Stripe Checkout Session.

// The type parameter determines the selected product.
// course = One-time payment
// monthly = Monthly subscription

async function checkout(type) {

    // Temporarily disable all payment buttons.
    // This prevents repeated clicks while the API request
    // is being processed.
    buttons.forEach(button => button.disabled = true);

    // Display a loading message to the customer.
    showStatus('Opening Stripe Checkout…');

    try {

        // Send a POST request to the backend Checkout API.
        const response = await fetch('/api/checkout', {

            // Specify the HTTP request method.
            method: 'POST',

            // Inform the backend that the request
            // contains JSON data.
            headers: {
                'Content-Type': 'application/json'
            },

            // Convert the selected product into JSON.
            // Example: { "type": "course" }
            body: JSON.stringify({ type })
        });

        // Convert the backend API response into
        // a JavaScript object.
        const data = await response.json();

        // Check whether the API request was successful.
        // If not, generate an error.
        if (!response.ok) {
            throw new Error(data.error);
        }

        // Redirect the customer to the official
        // Stripe-hosted Checkout payment page.
        // data.url contains the URL returned by Stripe.
        window.location.assign(data.url);

    } catch (error) {

        // Display an error message if Checkout
        // could not be created.
        showStatus(error.message);

        // Enable the payment buttons again,
        // allowing the customer to retry.
        buttons.forEach(button => button.disabled = false);
    }
}


// =====================================================
// 4. ADD CLICK EVENTS TO PAYMENT BUTTONS
// =====================================================

// Loop through all payment buttons.
buttons.forEach(button => {

    // Add a click event listener to each button.
    button.addEventListener('click', () => {

        // Read the selected product from the
        // button's data-plan attribute.

        // Example:
        // data-plan="course" returns "course".
        // data-plan="monthly" returns "monthly".

        // Pass the selected product to the checkout function.
        checkout(button.dataset.plan);
    });
});


// =====================================================
// 5. VERIFY PAYMENT STATUS
// =====================================================

// This function checks the actual payment status
// after the customer returns from Stripe Checkout.

// id represents the Stripe Checkout Session ID.

async function checkPayment(id) {

    // Display a loading message while checking the payment.
    showStatus('Checking payment with Stripe…');

    try {

        // Send a GET request to the backend API
        // with the customer's Checkout Session ID.

        // encodeURIComponent() safely encodes the ID
        // before including it in the URL.
        const response = await fetch(
            '/api/session/' + encodeURIComponent(id)
        );

        // Convert the API response into a JavaScript object.
        const data = await response.json();

        // Check if the API request failed.
        if (!response.ok) {
            throw new Error(data.error);
        }

        // Check whether Stripe has confirmed the payment.

        // The ternary operator works like an if-else condition.
        // If payment_status is paid, display confirmation.
        // Otherwise, display "Payment not confirmed".

        const title = data.payment_status === 'paid'
            ? 'Payment confirmed by Stripe'
            : 'Payment not confirmed';

        // Display the payment status along with
        // the details received from the backend.
        showStatus(title, data);

    } catch (error) {

        // Display an error if payment information
        // could not be retrieved.
        showStatus(error.message);
    }
}


// =====================================================
// 6. HANDLE STRIPE REDIRECT URL
// =====================================================

// Read query parameters from the current browser URL.

// Example successful Checkout URL:
// http://127.0.0.1:3000/?session_id=cs_test_123

const params = new URLSearchParams(window.location.search);


// Check whether the URL contains a Checkout Session ID.
if (params.has('session_id')) {

    // Extract the Session ID from the URL
    // and verify the payment through the backend.
    checkPayment(params.get('session_id'));

}

// Check whether the customer returned using
// the cancel option on Stripe Checkout.
else if (params.has('cancelled')) {

    // Display a cancellation message.
    // Cancelling Checkout does not necessarily mean
    // that a payment attempt failed.
    showStatus(
        'Checkout cancelled. This does not prove payment failure.'
    );
}