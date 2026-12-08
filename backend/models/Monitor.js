const  mongoose  = require("mongoose");

const monitorschema = mongoose.Schema({
    name:{type:String,required:true,trim:true},
    url:{type:String,required:true},
    owner:{type:mongoose.Schema.Types.ObjectId, ref:'User',required:true},
    intervalSeconds: { type: Number, default: 300 },
    isActive: { type: Boolean, default: true },
    nextCheckAt: { type: Date, default: Date.now }
},{timestamps:true})
monitorschema.index({ isActive: 1, nextCheckAt: 1 })

module.exports = mongoose.model('Monitor',monitorschema)