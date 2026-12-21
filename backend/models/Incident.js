const mongoose = require('mongoose')

const incidentSchema = mongoose.Schema({
    monitor:{type: mongoose.Schema.Types.ObjectId , ref:'Monitor', required:true},
    startedAt:{type:Date},
    resolvedAt:{type:Date, default:null},
    cause:{type:String},
    url:{type:String}
},{timestamps:true})

incidentSchema.index({monitor:1, startedAt:-1})
incidentSchema.index(
    { monitor:1},
    { unique:true, partialFilterExpression:{ resolvedAt:{ $type:'null' } } }
)
module.exports = mongoose.model('Incident',incidentSchema)