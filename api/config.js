module.exports=(req,res)=>{
 const id=(process.env.GOOGLE_CLIENT_ID||'').trim()
 res.setHeader('Cache-Control','no-store')
 res.json({clientId:/^[\w-]+\.apps\.googleusercontent\.com$/.test(id)?id:''})
}
