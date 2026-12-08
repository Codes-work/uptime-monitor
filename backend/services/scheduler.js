const services = require('../services/checkers')
const Monitor = require('../models/Monitor')
const CheckResult = require('../models/CheckResult')

async function runDueChecks() {
    const now = new Date()
    const monitors = await Monitor.find({
        isActive:true, nextCheckAt:{$lte : now}})
        .sort({nextCheckAt:1})
        .limit(50)

    const result = await Promise.allSettled(
        monitors.map(async(monitor)=>{
            const claimed = await Monitor.findOneAndUpdate(
            {_id: monitor._id, isActive: true, nextCheckAt: {$lte: now}},
            {nextCheckAt: new Date(now.getTime() + monitor.intervalSeconds * 1000)}
            )
            if(!claimed) return
        
            const check = await services.checkUrl(claimed.url)
            await CheckResult.create({ monitor: claimed._id, ...check })
            })    
    )
    result.forEach(r =>{
        if(r.status === 'rejected') console.error("scheduler check failed:", r.reason)
    })
}

module.exports = {runDueChecks}