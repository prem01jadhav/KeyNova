const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const Order = require('./models/Order');

dotenv.config({ path: path.join(__dirname, '.env') });

const checkOrders = async () => {
    try {
        if (!process.env.MONGO_URI) {
            throw new Error('MONGO_URI is not defined in .env');
        }
        await mongoose.connect(process.env.MONGO_URI);
        const orders = await Order.find({}).sort({ createdAt: -1 });

        console.log("--- ORDER SUMMARY ---");
        orders.forEach(o => {
            console.log(`
ID: ${o._id}
User: ${o.user}
Paid: ${o.isPaid}
Paid At: ${o.paidAt || 'N/A'}
Delivered: ${o.isDelivered}
Total Price: ${o.totalPrice}
            `);
        });

        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

checkOrders();
