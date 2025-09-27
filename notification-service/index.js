const amqp = require('amqplib');

async function start() {
    while(retries){
        try{
            connection = await amqp.connect('amqp://rabbitmq_node');
            channel = await connection.createChannel();
            await channel.assertQueue('task-created');
            console.log("notificatiion service is listening to message");
            channel.consume('task-created',(msg) => {
                const taskData = JSON.parse(msg.content.toString());
                console.log("notification : new task:", taskData.title);
                console.log("notification : new task:",taskData)
                channel.ack(msg);
            })
            
            
            
        }
        catch(error){
            console.error("error connecting to rabbitmq",error);
           


        }
    }
    
}
start();
module.exports=start;