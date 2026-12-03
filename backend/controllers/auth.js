const services = require('../services/auth')

async function register(req,res) {
    const user = await services.register(req.body)
    return res.status(201).json(user)
}
async function login(req,res) {
    const user = await services.login(req.body)
    return res.status(200).json(user)
}

module.exports = {register,login}