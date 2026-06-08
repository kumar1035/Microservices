const express = require('express')
const mongoose = require('mongoose')
const bodyParser = require('body-parser')
const cors = require('cors')
const amqp = require('amqplib');


const app = express()
const port = process.env.PORT || 3002
const mongoUri = process.env.MONGO_URI || 'mongodb://mongo:27017/tasks'
const rabbitmqUrl = process.env.RABBITMQ_URL || 'amqp://rabbitmq_node'

app.use(cors())
app.use(bodyParser.json())




mongoose.connect(mongoUri)
.then(() => console.log("connect to mongodb"))
.catch(err => console.log("mongodb connection error:",err));


const TaskSchema = new mongoose.Schema({
  title:String,
  description:String,
  userId:String,
  createdAt:(
    {
      type:Date,
      default:Date.now
    }
  )

  
});

const Task = mongoose.model('Task',TaskSchema);


let channel,connection;
async function connectionRabbitMQWithRetry(retries =5,delay = 3000) {
    while(retries){
        try{
            connection = await amqp.connect(rabbitmqUrl);
            channel = await connection.createChannel();
            await channel.assertQueue('task-created');
            console.log("connected to rabbitmq");
            return;
            
            
        }
        catch(error){
            console.error("error connecting to rabbitmq",error);
            retries--;
            console.error("retrying again",retries);
            await new Promise(resolve => setTimeout(resolve,delay));


        }
    }
    
}

app.get('/task',async (req,res) => {
  const tasks = await Task.find();
  res.json(tasks);
});

app.post('/tasks',async (req,res) => {
  const {title,description,userId} = req.body;
  try{
    const task = new Task({title,description,userId});
    await task.save()

    const message = {taskId: task._id, userId, title};
    if (!channel){
        return res.status(503).json({error:"rabbitmq is not connected unavailable"}  );

     
    }
    channel.sendToQueue("task-created",Buffer.from(JSON.stringify(message)));
    console.log("message sent to rabbitmq")
    res.status(201).json(task);
    

  }catch(error){
    console.error("error saving",error);
    res.status(500).json({
      error:"internal server error"

    })

  }

});

app.listen(port, () => {
  console.log(`task servicing  listening on port ${port}`)
  connectionRabbitMQWithRetry();
  
})
module.exports=app;