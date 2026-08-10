const router = require('express').Router();
const { CreateOrder, VerifyPayment } = require('../controllers/paymentController');

router.post('/order', CreateOrder);
router.post('/verify', VerifyPayment);

module.exports = router;