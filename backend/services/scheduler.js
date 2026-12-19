const Monitor = require('../models/Monitor')
const checkQueue = require('../queues/checkQueue')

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
            await checkQueue.add('checks',{monitorId : claimed._id.toString()},{
                jobId:`check-${claimed._id}`,
                attempts:3,
                backoff:{type:'exponential', delay:5000},
                removeOnComplete:true,
                removeOnFail:true
            })
            })    
    )
    result.forEach(r =>{
        if(r.status === 'rejected') console.error("scheduler check failed:", r.reason)
    })
}

module.exports = {runDueChecks}