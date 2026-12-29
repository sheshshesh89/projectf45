module.exports = (req,res) => {
 const id=process.env.GOOGLE_CLIENT_ID||''
 res.json({clientId:/^[\w-]+\.apps\.googleusercontent\.com$/.test(id)?id:''})
}
