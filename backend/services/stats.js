const CheckResult = require('../models/CheckResult')
const {getById} = require('../services/monitors')
const { AppError } = require('../errors/AppError')

function getSince(range){
    const now = Date.now()
    if(range === '24h') return new Date(now - 60 * 60 * 24 * 1000)
    if(range === '7d') return  new Date(now - 60 * 60 * 24 * 7 * 1000)
    if(range === '30d') return new Date(now - 60 * 60 * 24 * 30 * 1000)
}

async function getStats(range,monitorId,userId){
    range = range ?? '24h'
    if( !['24h','7d','30d'].includes(range) ){
        throw new AppError("range must be either of these 24h,7d,30d",400)
    }
    const monitor = await getById(monitorId,userId)
    const id = monitor._id
    const since = getSince(range)
    const result = await CheckResult.aggregate([
        { $match:{ monitor: id, checkedAt:{$gte: since } } },
        { $group:{
            _id:    null,
            total: { $sum: 1},
            up:    { $sum: { $cond: ['$ok',1,0] } },
            avgMs: { $avg: { $cond: ['$ok','$responseTimeMs', null] } }
        } }
    ])
    const stats = result[0] || {
        total:0,
        up:0,
        avgMs:0
    }
    const uptimePercent = stats.total > 0 ? Math.round((stats.up / stats.total) * 10000 / 100) : null
    return {
        "range": range, 
        "totalChecks": stats.total, 
        "upChecks": stats.up, 
        "uptimePercent": uptimePercent, 
        "avgResponseMs": Math.round(stats.avgMs) 
    }
}
module.exports = {getStats}