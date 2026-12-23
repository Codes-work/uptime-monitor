const express = require('express')
const router = express.Router()
const {getAll, getById, create, update, remove} = require('../controllers/monitors')
const asyncHandler = require('../utils/asyncHandler')
const {auth} = require('../middleware/auth')
const {runCheck,listResult} = require('../controllers/checkers')
const {getStats, timeline, getIncidents} = require('../controllers/stats')

router.use(auth)
router.get('/',asyncHandler(getAll))
router.post('/',asyncHandler(create))
router.get('/:id',asyncHandler(getById))
router.patch('/:id',asyncHandler(update))
router.delete('/:id',asyncHandler(remove))

router.post('/:id/check',asyncHandler(runCheck))
router.get('/:id/results',asyncHandler(listResult))

router.get('/:id/stats',asyncHandler(getStats))
router.get('/:id/timeline',asyncHandler(timeline))
router.get('/:id/incidents',asyncHandler(getIncidents))

module.exports = router