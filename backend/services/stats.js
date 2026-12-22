const CheckResult = require('../models/CheckResult')
const {getById} = require('../services/monitors')
const { AppError } = require('../errors/AppError')

const RANGES = { '24h': 24 * 3600 * 1000, '7d': 7 * 24 * 3600 * 1000, '30d': 30 * 24 * 3600 * 1000 }

function parseRange(range = '24h') {
    const ms = RANGES[range]
    if (!ms) throw new AppError("range must be one of 24h, 7d, 30d", 400)
    return { range, since: new Date(Date.now() - ms), unit: range === '24h' ? 'hour' : 'day' }
}

function percent(up, total) {
    return total > 0 ? Math.round((up / total) * 10000) / 100 : null
}

async function getStats(rawRange,monitorId,userId){
    const { range, since } = parseRange(rawRange)
    const monitor = await getById(monitorId,userId)
    const id = monitor._id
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
        avgMs:null
    }
    return {
        range: range, 
        totalChecks: stats.total, 
        upChecks: stats.up, 
        uptimePercent: percent(stats.up,stats.total), 
        avgResponseMs: stats.avgMs == null 
            ? null 
            : Math.round(stats.avgMs) 
    }
}

async function timeline(rawRange,monitorId,userId){
    const { since, unit } = parseRange(rawRange)
    const monitor = await getById(monitorId,userId)
    const id = monitor._id
    const result = await CheckResult.aggregate([
        { $match:{ monitor: id, checkedAt:{$gte: since } } },
        { $group:{
            _id:   { $dateTrunc: { date: '$checkedAt', unit: unit, timezone: 'Asia/Kolkata' } },
            total: { $sum: 1},
            up:    { $sum: { $cond: ['$ok',1,0] } },
            avgMs: { $avg: { $cond: ['$ok','$responseTimeMs', null] } }
        } },
        { $sort: { _id: 1 } }   
    ])
    return result.map(stats => ({
        time: stats._id,
        totalChecks: stats.total,
        uptimePercent: percent(stats.up,stats.total),
        avgResponseMs: stats.avgMs == null
            ? null
            : Math.round(stats.avgMs)
    }));
}
module.exports = {getStats,timeline}