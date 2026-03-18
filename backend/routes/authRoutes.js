const express = require('express');
const router = express.Router();
const {
    registerUser,
    authUser,
    googleAuth,
    getUserProfile,
    updateUserProfile,
    getWishlist,
    addToWishlist,
    removeFromWishlist,
    verifyOTP,
    resendOTP
} = require('../controllers/authController');
const { protect } = require('../middlewares/authMiddleware');

router.post('/register', registerUser);
router.post('/login', authUser);
router.post('/google', googleAuth);
router.post('/verify-otp', verifyOTP);
router.post('/resend-otp', resendOTP);

router.route('/profile')
    .get(protect, getUserProfile)
    .put(protect, updateUserProfile);

router.route('/wishlist')
    .get(protect, getWishlist);

router.route('/wishlist/:id')
    .post(protect, addToWishlist)
    .delete(protect, removeFromWishlist);

module.exports = router;
