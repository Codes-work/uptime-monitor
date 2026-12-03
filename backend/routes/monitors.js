const express = require('express')
const router = express.Router()
const {getAll, getById, create, update, remove} = require('../controllers/monitors')
const asyncHandler = require('../utils/asyncHandler')
const {auth} = require('../middleware/auth')

router.use(auth)
router.get('/',asyncHandler(getAll))
router.post('/',asyncHandler(create))
router.get('/:id',asyncHandler(getById))
router.patch('/:id',asyncHandler(update))
router.delete('/:id',asyncHandler(remove))

module.exports = router