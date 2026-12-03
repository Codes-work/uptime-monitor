const {AppError} = require('../errors/AppError')
const {validatePassword,validateEmail,validateName} = require('../utils/validators')
const bcrypt = require('bcrypt')
const User = require('../models/User')
const jwt = require('jsonwebtoken')
async function register(data={}) {
    if(data.name === undefined || data.email === undefined || data.password === undefined){
        throw new AppError("missing data",400)
    }
    validateName(data.name)
    validateEmail(data.email)
    validatePassword(data.password)

    const hash = await bcrypt.hash(data.password,10)
    try{
        const user = await User.create({name:data.name,email:data.email,password:hash})
        const result = {"name":user.name,"email":user.email}
        return result
    }
    catch(error){
        if(error.code === 11000){
            throw new AppError("email already registered", 409)
        }
        console.log(error)
        throw error
    }
}
async function login(data={}){
    if(data.email === undefined || data.password === undefined){
        throw new AppError("missing data",400)
    }
    if(typeof(data.email) !== "string" || typeof(data.password) !== "string")
        throw new AppError("email and password are required",400)

    const user = await User.findOne({email:data.email.trim().toLowerCase()})
    if(user === null) throw new AppError("invalid email or password",401)
    const match = await bcrypt.compare(data.password,user.password)
    if(!match) throw new AppError("invalid email or password",401)
    
    const token = jwt.sign({userId:user._id},process.env.JWT_SECRET,{expiresIn:'1h'})
    return {token,user:{_id:user._id, name: user.name, email: user.email}}
}
module.exports = {register,login}