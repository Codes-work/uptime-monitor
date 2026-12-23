const {AppError} = require('../errors/AppError')
function parsePagination(page=1,limit=20){
    page = Number(page); limit = Number(limit)
    if(!Number.isInteger(page) || !Number.isInteger(limit) || page < 1 || limit < 1 || limit > 100)
        throw new AppError("invalid page or limit",400)
    return { page, limit, skip: (page - 1) * limit }
}
module.exports = {parsePagination}