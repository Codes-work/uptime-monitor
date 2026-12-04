const CheckResult = require('../models/CheckResult')
const {getById} = require('../services/monitors')
const TIMEOUT_MS = 10000

async function checkUrl(url) {
    const start = Date.now()
    try {
        const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) })
        return { ok: res.ok, statusCode: res.status, responseTimeMs: Date.now() - start }
    } catch (error) {
        const message = error.name === 'TimeoutError' ? `timed out after ${TIMEOUT_MS}ms` : error.message
        return { ok: false, responseTimeMs: Date.now() - start, error: message }
    }
}

async function runCheck(monitorId, userId) {
    const monitor = await getById(monitorId, userId)
    const outcome = await checkUrl(monitor.url)
    return await CheckResult.create({ monitor: monitor._id, ...outcome })
}

module.exports = {runCheck}