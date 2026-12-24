const ipaddr = require('ipaddr.js')
const dns = require('dns')
const {AppError} = require('../errors/AppError')

async function assertPublicUrl(url) {
    const hostname = new URL(url).hostname.replace('/^\[|\]$/g', '') // [::1] -> ::1
    let addresses
    try{
        addresses = await dns.promises.lookup(hostname, { all: true })
    }catch(error){
        if(error.code === 'ENOTFOUND') return
        throw new AppError("could not verify url", 400)
    }
    for(const {address} of addresses){
        if(ipaddr.process(address).range() !== 'unicast'){
            throw new AppError("url must point to a public address", 400)
        }
    }
}
module.exports = {assertPublicUrl}