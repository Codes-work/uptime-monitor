const rateLimit = require('express-rate-limit')

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit:5,
    skipSuccessfulRequests:true,
    message:{error:"too many attempts, try again later"}
})

const registerLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit:10,
    message:{error:"too many attempts, try again later"}
})

module.exports = {loginLimiter, registerLimiter}