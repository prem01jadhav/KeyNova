const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const Order = require('./models/Order');

dotenv.config({ path: path.join(__dirname, '.env') });

const fixPaymentData = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB connected');

        const orders = await Order.find({});
        console.log(`Checking ${orders.length} orders...`);

        let updatedCount = 0;
        for (const order of orders) {
            let changed = false;

            // Rule 1: If delivered, should be paid
            if (order.isDelivered && !order.isPaid) {
                console.log(`Order ${order._id} is delivered but unpaid. Marking as paid (Manual Fix).`);
                order.isPaid = true;
                if (!order.paidAt) {
                    order.paidAt = order.deliveredAt || Date.now();
                }
                // Ensure Razorpay data is not populated for manual fixes
                if (order.razorpay) {
                    console.log(`Clearing Razorpay data for Order ${order._id} to maintain manual record integrity.`);
                    order.razorpay = undefined;
                }
                changed = true;
            }

            // Rule 2: If paid but missing paidAt, backfill it
            if (order.isPaid && !order.paidAt) {
                console.log(`Order ${order._id} is paid but missing paidAt timestamp. Backfilling.`);
                order.paidAt = order.createdAt;
                changed = true;
            }

            if (changed) {
                await order.save();
                updatedCount++;
            }
        }

        console.log(`Successfully updated ${updatedCount} orders.`);
        process.exit();
    } catch (error) {
        console.error('Error fixing payment data:', error);
        process.exit(1);
    }
};

fixPaymentData();
