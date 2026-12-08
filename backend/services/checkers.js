const {AppError} = require('../errors/AppError')
const CheckResult = require('../models/CheckResult')
const {getById} = require('../services/monitors')
const TIMEOUT_MS = 10000

async function checkUrl(url) {
    const start = Date.now()
    try {
        const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) })
        return { ok: res.ok, statusCode: res.status, responseTimeMs: Date.now() - start }
    } catch (error) {
        const message = error.name === 'TimeoutError' ? `timed out after ${TIMEOUT_MS}ms` : error.message
        return { ok: false, responseTimeMs: Date.now() - start, error: message }
    }
}

async function findResult(id,page,limit){
    page = Number(page)
    limit = Number(limit)   
    if(
        !Number.isInteger(page) || 
        !Number.isInteger(limit) ||
        page<1 || limit <1 || limit >100
    ){
        throw new AppError("invalid data",400)
    } 
    const skip = (page-1)*limit
    const data = await CheckResult.find({monitor:id})
        .sort({checkedAt:-1})
        .skip(skip)
        .limit(limit)
    const total = await CheckResult.countDocuments({monitor:id})
    return {data, page, limit, total}    
}

async function runCheck(monitorId, userId) {
    const monitor = await getById(monitorId, userId)
    const outcome = await checkUrl(monitor.url)
    return await CheckResult.create({ monitor: monitor._id, ...outcome })
}

async function listResult(monitorId,userId,page=1,limit=20){
    const monitor = await getById(monitorId, userId)
    const outcome = await findResult(monitor._id,page,limit)
    return outcome
}

module.exports = {runCheck, listResult, checkUrl}