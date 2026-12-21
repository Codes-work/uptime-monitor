require('dotenv').config()
const dns = require('dns')
dns.setServers(['8.8.8.8', '1.1.1.1'])

const {Worker} = require('bullmq')
const connection = require('./config/redis')
const User = require('./models/User')
const Monitor = require('./models/Monitor')
const Incident = require('./models/Incident')
const {sendMail} = require('./services/mailer')
const mongoose = require('mongoose')

function formatDuration(ms) {
    const minutes = Math.round(ms / 60000)
    if (minutes < 1) return `${Math.round(ms / 1000)} seconds`
    if (minutes < 60) return `${minutes} minutes`
    return `${Math.floor(minutes / 60)}h ${minutes % 60}m`
}

async function emailWorker(){
    try{
        await mongoose.connect(process.env.MONGODB_URI)
    }catch(err){
        console.error("db failed to connect",err)
        process.exit(1)
    }
    const emailWroker = new Worker('emails',async(job)=>{
        const incident = await Incident.findById(job.data.incidentId)
        if(!incident) return
        const monitor = await Monitor.findById(incident.monitor)
        if(!monitor) return
        const user = await User.findById(monitor.owner)
        if(!user) return

        const isDown = job.data.type === 'down'
        const url = incident.url ?? monitor.url
        const subject = isDown ? `[DOWN] ${monitor.name} is down` : `[RECOVERED] ${monitor.name} is back up`
        const text = (isDown
            ? [`${monitor.name} is DOWN`, '', `URL: ${url}`, `Reason: ${incident.cause}`, `Since: ${incident.startedAt.toISOString()} (UTC)`]
            : [`${monitor.name} is back UP`, '', `URL: ${url}`, `Was down for: ${formatDuration(incident.resolvedAt - incident.startedAt)}`, `Original reason: ${incident.cause}`]
        ).join('\n')

        await sendMail({to: user.email,subject,text})
    },{connection,concurrency:10})

    emailWroker.on('failed',(job,err)=>{console.error('email job failed',job?.id,err.message)})
    console.log('email worker started')
}
emailWorker()