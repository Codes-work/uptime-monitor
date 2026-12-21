require('dotenv').config()
const dns = require('dns')
dns.setServers(['8.8.8.8', '1.1.1.1'])

const {Worker} = require('bullmq')
const connection= require('./config/redis')
const Monitor = require('./models/Monitor')
const CheckResult = require('./models/CheckResult')
const {checkUrl} = require('./services/checkers')
const mongoose = require('mongoose')
const Incident = require('./models/Incident')
const emailQueue = require('./queues/emailQueue')
const FAILURE_THRESHOLD = 3
async function worker() {
    try{
        await mongoose.connect(process.env.MONGODB_URI)
    }catch(error){
        console.error("DB connection failed",error)
        process.exit(1)
    }
    const worker = new Worker('checks',async(job)=>{
        const monitor = await Monitor.findById(job.data.monitorId)
        if (!monitor || !monitor.isActive) return

        const check = await checkUrl(monitor.url)
        await CheckResult.create({monitor: monitor._id, ...check})

        if(check.ok){
            const before = await Monitor.findOneAndUpdate(
                {_id:monitor._id},
                {consecutiveFailures: 0,status:'up'})
            if(before && before.status === 'down'){
                const resolvedIncident = await Incident.findOneAndUpdate(
                    {monitor:monitor._id, resolvedAt: null},
                    {resolvedAt: new Date() },
                    {returnDocument: 'after'})
                if(resolvedIncident){
                    await emailQueue.add('emails',{incidentId:resolvedIncident._id,type:'recovered'},{
                        jobId:`email-${resolvedIncident._id}-recovered`,
                        attempts:5,
                        backoff:{type: 'exponential',delay: 10000},
                        removeOnComplete:{ count: 1000 },
                        removeOnFail:{ count: 1000 },
                    })
                }    
                console.log('incident resolved for', monitor.name)
            }
        }
        else{
            const updated = await Monitor.findOneAndUpdate(
                    {_id:monitor._id},
                    {$inc: {consecutiveFailures: 1} },
                    {returnDocument:'after'})  
            if(updated && updated.consecutiveFailures >= FAILURE_THRESHOLD ){
                const flipped = await Monitor.findOneAndUpdate(
                    {_id:monitor._id, status: { $ne: 'down' } },
                    {status:'down'}
                )
                if(flipped){
                    try{
                        const incident = await Incident.create({
                            monitor:monitor._id,
                            startedAt:new Date(),
                            resolvedAt:null,
                            cause: check.error ?? `HTTP ${check.statusCode}`,
                            url:monitor.url })
                        await emailQueue.add('emails',{incidentId:incident._id, type:'down'},{
                            jobId:`email-${incident._id}-down`,
                            attempts:5,
                            backoff:{type: 'exponential',delay: 10000},
                            removeOnComplete:{ count: 1000 },
                            removeOnFail:{ count: 1000 },    
                        })    
                    }catch(error){
                        if (error.code !== 11000) throw error //11000 = an incident is already open
                    }
                    console.log('incident opened for', monitor.name)
                }
            }
        }
        console.log('got job',job.id,job.data)
    },{connection, concurrency:10})

    worker.on('failed',(job,err)=> console.error('job failed',job?.id,err.message))
    console.log('worker started')
}
worker()