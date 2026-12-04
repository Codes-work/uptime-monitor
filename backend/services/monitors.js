const { AppError } = require('../errors/AppError')
const {validateName,validateUrl} = require('../utils/validators')
const Monitor = require('../models/Monitor')
const mongoose = require('mongoose')

async function getAll(userId){
    return await Monitor.find({ owner : userId })
}    

async function getById(id,userId){
    if(!mongoose.isValidObjectId(id)) throw new AppError("id doesn't exist", 404)
    const result = await Monitor.findOne({_id:id,owner:userId})
    if(!result){ throw new AppError("id doesn't exist",404)}
    return result
}

async function create(data={},userId){    
        if(data.name === undefined || data.url === undefined){
            throw new AppError("missing data",400)
        }
        validateName(data.name)
        validateUrl(data.url)

        const monitor = await Monitor.create({name:data.name, url: new URL(data.url).href, owner:userId})
        return monitor
}

async function update(id,data={},userId){
    if(!mongoose.isValidObjectId(id)) throw new AppError("id doesn't exist", 404)
    const result = await Monitor.findOne({_id:id, owner:userId})
    if(!result){
        throw new AppError("id doesn't exist",404)
    }

    if(data.name === undefined && data.url === undefined){
        throw new AppError("no fields provided",400)
    }

    if(data.name !== undefined){
        validateName(data.name)
    }

    if(data.url !== undefined){
        validateUrl(data.url)
    }
    if(data.name !== undefined){
        result.name = data.name.trim()
    }
    if(data.url !== undefined){
        result.url = data.url
    }
    await result.save()
    return result
}

async function remove(id,userId){
    if(!mongoose.isValidObjectId(id)) throw new AppError("id doesn't exist", 404)
    const deleted = await Monitor.findOneAndDelete({_id:id, owner:userId})
    if(!deleted) throw new AppError("id doesn't exist", 404)
}

module.exports = {getAll,getById,create,update,remove}


