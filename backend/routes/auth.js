const express = require('express')
const router = express.Router()
const {register,login} = require('../controllers/auth')
const asyncHandler = require('../utils/asyncHandler')
const {registerLimiter,loginLimiter} = require('../middleware/rateLimiters')

router.post('/register',registerLimiter,asyncHandler(register))
router.post('/login',loginLimiter,asyncHandler(login))
module.exports = router