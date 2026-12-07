const {AppError} = require('../errors/AppError') 
const validator = require('validator')
function validateUrl(url){
    try{
        if (typeof url !== 'string') {
            throw new AppError("invalid url",400)
        }
        const parsedUrl = new URL(url)
        if(!['http:','https:'].includes(parsedUrl.protocol)){
            throw new AppError("invalid url",400)
        }
    }
    catch{
        throw new AppError("invalid url",400)
    }    
}

function validateName(name){
    if(typeof(name) !== 'string' || name.trim() ===""){
        throw new AppError("incorrect name",400) 
    }
}

function validateEmail(email){
    if( typeof(email) !== "string" || !validator.isEmail(email)) throw new AppError("invalid email",400)
}
function validatePassword(password){
    if( typeof(password) !== "string" ||!validator.isStrongPassword(password)) 
        throw new AppError("password must be 8+ characters with upper, lower, number and symbol",400)
}

function validateInterval(intervelSeconds){
    if( !Number.isInteger(intervelSeconds) || intervelSeconds < 60 || intervelSeconds > 3600){
        throw new AppError("interval seconds must be a number within range(60,3600)",400)
    }
}
function validateActive(isActive){
    if(typeof(isActive)!== 'boolean')
        throw new AppError("only accepts boolean",400)
}
module.exports = {validateName,validateUrl,validateEmail,validatePassword,validateInterval,validateActive}