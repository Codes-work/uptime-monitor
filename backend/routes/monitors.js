const express = require('express')
const router = express.Router()
const {getAll, getById, create, update, remove} = require('../controllers/monitors')
const asyncHandler = require('../utils/asyncHandler')
const {auth} = require('../middleware/auth')
const {runCheck,listResult} = require('../controllers/checkers')

router.use(auth)
router.get('/',asyncHandler(getAll))
router.post('/',asyncHandler(create))
router.get('/:id',asyncHandler(getById))
router.patch('/:id',asyncHandler(update))
router.delete('/:id',asyncHandler(remove))

router.post('/:id/check',asyncHandler(runCheck))
router.get('/:id/results',asyncHandler(listResult))
module.exports = router