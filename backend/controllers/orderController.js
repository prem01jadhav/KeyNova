const razorpay = require('razorpay');
const crypto = require('crypto');
const Order = require('../models/Order');

const razorpayInstance = new razorpay({
    key_id: process.env.RAZORPAY_KEY_ID || 'dummy_id',
    key_secret: process.env.RAZORPAY_KEY_SECRET || 'dummy_secret'
});

const addOrderItems = async (req, res) => {
    try {
        const { orderItems, totalPrice, paymentMethod, shippingDetails } = req.body;
        if (orderItems && orderItems.length === 0) {
            return res.status(400).json({ message: 'No order items' });
        }
        const order = new Order({
            user: req.user._id,
            orderItems,
            totalPrice,
            paymentMethod: paymentMethod || 'Online',
            shippingDetails
        });
        const createdOrder = await order.save();
        res.status(201).json(createdOrder);
    } catch (error) {
        console.error('Add Order Error:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const getOrderById = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id).populate('user', 'name email');
        if (order) {
            res.json(order);
        } else {
            res.status(404).json({ message: 'Order not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

const createRazorpayOrder = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);
        if (order) {
            const options = {
                amount: Math.round(order.totalPrice * 100), // amount in smallest currency unit
                currency: "INR",
                receipt: `receipt_order_${order._id}`,
            };
            const rzpOrder = await razorpayInstance.orders.create(options);
            res.json(rzpOrder);
        } else {
            res.status(404).json({ message: 'Order not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const verifyRazorpayPayment = async (req, res) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
        const order = await Order.findById(req.params.id);

        if (order) {
            const sign = razorpay_order_id + "|" + razorpay_payment_id;
            const expectedSign = crypto
                .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
                .update(sign.toString())
                .digest("hex");

            if (razorpay_signature === expectedSign) {
                order.isPaid = true;
                order.paidAt = Date.now();
                order.razorpay = {
                    orderId: razorpay_order_id,
                    paymentId: razorpay_payment_id,
                    signature: razorpay_signature
                };
                const updatedOrder = await order.save();
                res.json({ message: 'Payment verified successfully', order: updatedOrder });
            } else {
                res.status(400).json({ message: 'Invalid signature sent!' });
            }
        } else {
            res.status(404).json({ message: 'Order not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

const getOrders = async (req, res) => {
    try {
        const orders = await Order.find({}).populate('user', 'id name').sort({ createdAt: -1 });
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

const updateOrderToDelivered = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);
        if (order) {
            order.isDelivered = true;
            order.deliveredAt = Date.now();

            // Mark as paid on delivery if not already paid
            if (!order.isPaid) {
                order.isPaid = true;
                order.paidAt = Date.now();
            }

            const updatedOrder = await order.save();
            res.json(updatedOrder);
        } else {
            res.status(404).json({ message: 'Order not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

const updateOrderToPaid = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);
        if (order) {
            order.isPaid = true;
            order.paidAt = Date.now();
            const updatedOrder = await order.save();
            res.json(updatedOrder);
        } else {
            res.status(404).json({ message: 'Order not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

const updateOrderTrx = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);
        if (order) {
            order.razorpay = order.razorpay || {};
            order.razorpay.paymentId = req.body.paymentId;
            const updatedOrder = await order.save();
            res.json(updatedOrder);
        } else {
            res.status(404).json({ message: 'Order not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

const requestOrderReturn = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);
        if (order) {
            if (!order.isDelivered) {
                return res.status(400).json({ message: 'Only delivered products can be returned' });
            }
            order.isReturnRequested = true;
            order.returnRequestedAt = Date.now();
            order.returnReason = req.body.reason;
            order.returnStatus = 'Pending';
            const updatedOrder = await order.save();
            res.json(updatedOrder);
        } else {
            res.status(404).json({ message: 'Order not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const updateOrderReturnStatus = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);
        if (order) {
            order.returnStatus = req.body.status;
            const updatedOrder = await order.save();
            res.json(updatedOrder);
        } else {
            res.status(404).json({ message: 'Order not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const trackOrder = async (req, res) => {
    try {
        const idParam = req.params.id;
        let order;

        // Try searching by full ID first
        const mongoose = require('mongoose');
        if (mongoose.Types.ObjectId.isValid(idParam)) {
            order = await Order.findById(idParam).select('isPaid isDelivered deliveredAt createdAt orderItems totalPrice isReturnRequested returnStatus returnRequestedAt shippingDetails');
        }

        // If not found by full ID, try searching by short ID (last 6 characters)
        if (!order) {
            order = await Order.findOne({
                $expr: {
                    $regexMatch: {
                        input: { $toString: "$_id" },
                        regex: idParam.toLowerCase() + "$",
                        options: "i"
                    }
                }
            }).select('isPaid isDelivered deliveredAt createdAt orderItems totalPrice isReturnRequested returnStatus returnRequestedAt shippingDetails');
        }
        
        if (order) {
            res.json({
                _id: order._id,
                isPaid: order.isPaid,
                isDelivered: order.isDelivered,
                deliveredAt: order.deliveredAt,
                createdAt: order.createdAt,
                totalPrice: order.totalPrice,
                isReturnRequested: order.isReturnRequested,
                returnStatus: order.returnStatus,
                returnRequestedAt: order.returnRequestedAt,
                shippingCity: order.shippingDetails?.city,
                status: order.isDelivered ? 'Delivered' : (order.isPaid ? 'Processing' : 'Awaiting Payment'),
                items: order.orderItems.map(item => ({ name: item.name, qty: item.qty }))
            });
        } else {
            res.status(404).json({ message: 'Order not found' });
        }
    } catch (error) {
        console.error('Tracking Error:', error);
        res.status(400).json({ message: 'Invalid Order ID format' });
    }
};

module.exports = {
    addOrderItems,
    getOrderById,
    createRazorpayOrder,
    verifyRazorpayPayment,
    getMyOrders,
    getOrders,
    updateOrderToDelivered,
    updateOrderToPaid,
    updateOrderTrx,
    requestOrderReturn,
    updateOrderReturnStatus,
    trackOrder
};
