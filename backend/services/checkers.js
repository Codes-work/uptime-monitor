const CheckResult = require('../models/CheckResult')
const {getById} = require('../services/monitors')
const {parsePagination} = require('../utils/pagination')
const {assertPublicUrl} = require('../utils/ssrf')
const TIMEOUT_MS = 10000

async function checkUrl(url) {
    const start = Date.now()
    try {
        await assertPublicUrl(url)
        const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) })
        return { ok: res.ok, statusCode: res.status, responseTimeMs: Date.now() - start }
    } catch (error) {
        const message = error.name === 'TimeoutError' ? `timed out after ${TIMEOUT_MS}ms` : error.message
        return { ok: false, responseTimeMs: Date.now() - start, error: message }
    }
}

async function findResult(id,page,limit){
    const pagination = parsePagination(page,limit)
    const data = await CheckResult.find({monitor:id})
        .sort({checkedAt:-1})
        .skip(pagination.skip)
        .limit(pagination.limit)
        .lean()
    const total = await CheckResult.countDocuments({monitor:id})
    return {data, page: pagination.page, limit: pagination.limit, total}
}

async function runCheck(monitorId, userId) {
    const monitor = await getById(monitorId, userId)
    const outcome = await checkUrl(monitor.url)
    return await CheckResult.create({ monitor: monitor._id, ...outcome })
}

async function listResult(monitorId,userId,page=1,limit=20){
    const monitor = await getById(monitorId, userId)
    const outcome = await findResult(monitor._id,page,limit)
    return outcome
}

module.exports = {runCheck, listResult, checkUrl}