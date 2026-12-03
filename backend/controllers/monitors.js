const services = require('../services/monitors')

async function getById(req,res){
    const monitor =await services.getById(req.params.id,req.user.id)
    return res.status(200).json(monitor)
}

async function getAll(req,res){
    const monitors = await services.getAll(req.user.id)
    return res.status(200).json(monitors)
}

async function create(req,res){
    const new_monitor = await services.create(req.body,req.user.id)
    return res.status(201).json(new_monitor)
}
async function update(req,res){
    const monitor = await services.update(req.params.id,req.body,req.user.id)
    return res.status(200).json(monitor)
}

async function remove(req,res){
    await services.remove(req.params.id,req.user.id)
    return res.status(204).send()
}

module.exports = {getAll,getById,create,update,remove}