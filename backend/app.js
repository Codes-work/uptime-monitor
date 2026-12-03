require('dotenv').config()
if(!process.env.JWT_SECRET){
    console.log("JWT_SECRET is missing")
    process.exit(1)
}
const dns = require('dns')
dns.setServers(['8.8.8.8', '1.1.1.1'])

const monitorRouter = require('./routes/monitors')
const authRouter = require('./routes/auth')
const express = require('express')
const mongoose = require('mongoose')
const app = express()

app.use(express.json())

app.use('/monitors',monitorRouter)
app.use('/auth',authRouter)

app.use((req,res)=>{
    res.status(404).json({error:"route not found"})
})
app.use((err,req,res,next)=>{
    const status = err.statusCode || 500
    const message = err.statusCode ? err.message : "internal server error"
    if(!err.statusCode) console.error(err)
    return res.status(status).json({error:message})
})

async function startServer() {
    try{
        await mongoose.connect(process.env.MONGODB_URI)
        console.log("connected")
        app.listen(process.env.PORT || 8080,()=>{
            console.log(`Server running on port ${process.env.PORT}`)
        })
    }catch(error){
        console.error("DB connection failed",error)
        process.exit(1)
    }
}

startServer()

