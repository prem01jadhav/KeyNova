const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User' },
    orderItems: [
        {
            name: { type: String, required: true },
            qty: { type: Number, required: true },
            image: { type: String, required: true },
            price: { type: Number, required: true },
            product: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'Product' },
            customName: { type: String },
            customPhoto: { type: String },
            customColor: { type: String }
        }
    ],
    totalPrice: { type: Number, required: true, default: 0.0 },
    paymentMethod: { type: String, required: true, enum: ['Online', 'COD'], default: 'Online' },
    isPaid: { type: Boolean, required: true, default: false },
    paidAt: { type: Date },
    razorpay: {
        orderId: String,
        paymentId: String,
        signature: String
    },
    shippingDetails: {
        address: { type: String, required: true },
        city: { type: String, required: true },
        postalCode: { type: String, required: true },
        phone: { type: String, required: true }
    },
    isDelivered: { type: Boolean, required: true, default: false },
    deliveredAt: { type: Date },
    isReturnRequested: { type: Boolean, required: true, default: false },
    returnRequestedAt: { type: Date },
    returnReason: { type: String },
    returnStatus: {
        type: String,
        enum: ['Pending', 'Approved', 'Rejected', 'Picked Up', 'Completed'],
        default: 'Pending'
    }
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
