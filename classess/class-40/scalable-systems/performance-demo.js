// Simulate an independent operation that takes 2 seconds.
function fetchData(name) {

    return new Promise(resolve => {

        setTimeout(() => {
            resolve(name);
        }, 2000);

    });
}

// Sequential execution.
async function slowMethod() {

    console.time('Sequential');

    const users = await fetchData('Users');
    const products = await fetchData('Products');
    const orders = await fetchData('Orders');

    console.log(users, products, orders);

    console.timeEnd('Sequential');
}

// Concurrent execution.
async function optimizedMethod() {

    console.time('Concurrent');

    const result = await Promise.all([
        fetchData('Users'),
        fetchData('Products'),
        fetchData('Orders')
    ]);

    console.log(result);

    console.timeEnd('Concurrent');
}

// Execute both methods.
async function main() {

    await slowMethod();

    await optimizedMethod();
}

main();
