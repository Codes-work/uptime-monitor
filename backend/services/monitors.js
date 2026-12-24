const { AppError } = require('../errors/AppError')
const {validateName,validateUrl,validateInterval,validateActive} = require('../utils/validators')
const Monitor = require('../models/Monitor')
const CheckResult = require('../models/CheckResult')
const Incident = require('../models/Incident')
const mongoose = require('mongoose')
const {assertPublicUrl} = require('../utils/ssrf')

const MAX_MONITORS_PER_USER = 20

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
        await assertPublicUrl(data.url)
        if(data.intervalSeconds !== undefined)
            validateInterval(data.intervalSeconds)
        if(data.isActive !== undefined)
            validateActive(data.isActive)
        const total = await Monitor.countDocuments({ owner: userId })
        if(total >= MAX_MONITORS_PER_USER) throw new AppError("the maximum monitor per user is 20",403)
        const monitor = await Monitor.create({
            name:data.name, 
            url: new URL(data.url).href, 
            owner:userId, 
            intervalSeconds:data.intervalSeconds,
            isActive:data.isActive
        })
        return monitor
}

async function update(id,data={},userId){
    if(!mongoose.isValidObjectId(id)) throw new AppError("id doesn't exist", 404)
    const result = await Monitor.findOne({_id:id, owner:userId})
    if(!result){
        throw new AppError("id doesn't exist",404)
    }

    if( data.name === undefined &&
        data.url === undefined &&
        data.isActive === undefined && 
        data.intervalSeconds === undefined){
        throw new AppError("no fields provided",400)
    }

    if(data.name !== undefined) validateName(data.name)
    if(data.url !== undefined){
        validateUrl(data.url)
        await assertPublicUrl(data.url)
    } 
    if(data.intervalSeconds !== undefined) validateInterval(data.intervalSeconds)
    if(data.isActive !== undefined) validateActive(data.isActive)

    if(data.name !== undefined) result.name = data.name.trim()
    if(data.url !== undefined)  result.url = new URL(data.url).href
    if(data.intervalSeconds !== undefined)  result.intervalSeconds = data.intervalSeconds
    if(data.isActive !== undefined)  result.isActive = data.isActive

    await result.save()
    return result
}

async function remove(id,userId){
    if(!mongoose.isValidObjectId(id)) throw new AppError("id doesn't exist", 404)
    const deleted = await Monitor.findOneAndDelete({_id:id, owner:userId})
    await CheckResult.deleteMany({monitor: id})
    await Incident.deleteMany({ monitor: id })
    if(!deleted) throw new AppError("id doesn't exist", 404)
}

module.exports = {getAll,getById,create,update,remove}