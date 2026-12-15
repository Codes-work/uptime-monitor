require('dotenv').config()
const dns = require('dns')
dns.setServers(['8.8.8.8', '1.1.1.1'])

const {Worker} = require('bullmq')
const connection= require('./config/redis')
const Monitor = require('./models/Monitor')
const CheckResult = require('./models/CheckResult')
const {checkUrl} = require('./services/checkers')
const mongoose = require('mongoose')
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
        console.log('got job',job.id,job.data)
    },{connection, concurrency:10})

    worker.on('failed',(job,err)=> console.error('job failed',job?.id,err.message))
    console.log('worker started')
}
worker()
