const express = require('express');
const router = express.Router();
const {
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
} = require('../controllers/orderController');
const { protect, admin } = require('../middlewares/authMiddleware');

// 1. PUBLIC tracking routes
router.get('/status-tracking', (req, res) => res.status(400).json({ message: 'Order ID is required' }));
router.get('/status-tracking/:id', trackOrder);

// 2. PROTECTED routes
router.route('/').post(protect, addOrderItems).get(protect, admin, getOrders);

router.route('/myorders').get(protect, getMyOrders);
router.route('/:id').get(protect, getOrderById);
router.route('/:id/pay').post(protect, createRazorpayOrder);
router.route('/:id/verify').post(protect, verifyRazorpayPayment);
router.route('/:id/deliver').put(protect, admin, updateOrderToDelivered);
router.route('/:id/paid').put(protect, admin, updateOrderToPaid);
router.route('/:id/trx').put(protect, admin, updateOrderTrx);
router.route('/:id/return').post(protect, requestOrderReturn);
router.route('/:id/returnstatus').put(protect, admin, updateOrderReturnStatus);

module.exports = router;
