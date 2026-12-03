const {AppError} = require('../errors/AppError')
const jwt = require('jsonwebtoken')

function auth(req,res,next){
    const header = req.headers.authorization
    if(!header || !header.startsWith("Bearer "))
        throw new AppError("authentication required",401)
    
    const token = header.slice("Bearer ".length)
    let payload
    try{
        payload = jwt.verify(token,process.env.JWT_SECRET)
    }
    catch(error){
        throw new AppError("invalid token",401)
    }
    req.user = {id: payload.userId}
    next()
}
module.exports = {auth}