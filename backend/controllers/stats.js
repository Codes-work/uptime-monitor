const services = require('../services/stats')

async function getStats(req,res){
    const stats = await services.getStats(req.query.range,req.params.id,req.user.id)
    return res.status(200).json(stats)
}
async function timeline(req,res) {
    const stats = await services.timeline(req.query.range,req.params.id,req.user.id)
    return res.status(200).json(stats)
}
async function getIncidents(req,res) {
    const paginatedResults = await services.getIncidents(req.params.id,req.user.id,req.query.page,req.query.limit)
    return res.status(200).json(paginatedResults)
}
module.exports = {getStats, timeline, getIncidents}