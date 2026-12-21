const nodemailer = require('nodemailer')

let transpoterPromise = null
async function createTranspoter() {
    console.log('creating account')
    if(process.env.SMTP_HOST){
        return nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: Number(process.env.SMTP_PORT) || 587,
            secure: Number(process.env.SMTP_PORT) === 465,
            auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }    
        })
    }
    const account = await nodemailer.createTestAccount()
    return nodemailer.createTransport({
        host: account.smtp.host,
        port: account.smtp.port,
        secure: account.smtp.secure,
        auth: { user: account.user, pass: account.pass }
    })
}
function getTranspoter(){
    if(!transpoterPromise){
        transpoterPromise = createTranspoter().catch(err=>{
            transpoterPromise = null
            throw err
        })
    }
    return transpoterPromise
}

async function sendMail({ to, subject, text }) {
    const transpoter = await getTranspoter()
    const info = await transpoter.sendMail({
        from: process.env.MAIL_FROM || '"Uptime Monitor" <alerts@example.com>',
        to,
        subject,
        text
    })
    const preview =nodemailer.getTestMessageUrl(info)
    if(preview) console.log('mail preview:', preview)
    return info    
}

module.exports = {sendMail}
