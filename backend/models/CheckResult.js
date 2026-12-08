const mongoose = require('mongoose')

const CheckResultSchema = new mongoose.Schema({
    monitor :{type : mongoose.Schema.Types.ObjectId, ref : 'Monitor', required : true},
    ok :{type: Boolean, required: true},
    statusCode : Number,
    responseTimeMs : Number,
    error : String,
    checkedAt : {type: Date, default: Date.now}
})

CheckResultSchema.index({monitor:1, checkedAt:-1})
CheckResultSchema.index({checkedAt:1},{expireAfterSeconds: 60 * 60 * 24 * 30 })

module.exports = mongoose.model('CheckResult',CheckResultSchema)