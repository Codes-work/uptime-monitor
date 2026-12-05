const services = require('../services/checkers')

async function runCheck(req,res){
    const result = await services.runCheck(req.params.id,req.user.id)
    return res.status(200).json(result)
}

async function listResult(req,res){
    const result = await services.listResult(req.params.id,req.user.id,req.query.page,req.query.limit)
    return res.status(200).json(result)
}
module.exports = {runCheck, listResult}