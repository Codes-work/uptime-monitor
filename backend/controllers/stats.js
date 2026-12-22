const services = require('../services/stats')

async function getStats(req,res){
    const stats = await services.getStats(req.query.range,req.params.id,req.user.id)
    return res.status(200).json(stats)
}

module.exports = {getStats}