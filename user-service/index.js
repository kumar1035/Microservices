const express = require('express')
const mongoose = require('mongoose')
const bodyParser = require('body-parser')
const cors = require('cors')


const app = express()

const port = process.env.PORT || 3001
const mongoUri = process.env.MONGO_URI || 'mongodb://mongo:27017/users'

app.use(cors())
app.use(bodyParser.json())

app.get('/', (req, res) => {
  res.send('Hello World!')
})

mongoose.connect(mongoUri)
.then(() => console.log("connect to mongodb"))
.catch(err => console.log("mongodb connection error:",err));


const UserSchema = new mongoose.Schema({
  name:String,
  email:String
  
});


const User = mongoose.model('User',UserSchema);

app.get('/users',async (req,res) => {
  const users = await User.find();
  res.json(users);
});


app.post('/users',async (req,res) => {
  const {name,email} = req.body;
  try{
    const user = new User({name,email});
    await user.save()
    res.status(201).json(user);

  }catch(error){
    console.error("error saving",error);
    res.status(500).json({
      error:"internal server error"

    })

  }

});



 
app.listen(port, () => {
  console.log(`user services  listening on port ${port}`)
})
module.exports=app;