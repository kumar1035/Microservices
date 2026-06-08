const express = require('express');
const cors = require('cors');
const amqp = require('amqplib');

const app = express();
const port = process.env.PORT || 3003;
const rabbitmqUrl = process.env.RABBITMQ_URL || 'amqp://rabbitmq_node';

app.use(cors());

// in-memory ring buffer of the most recent notifications
const MAX_NOTIFICATIONS = 50;
const notifications = [];

function recordNotification(taskData) {
  notifications.unshift({ ...taskData, receivedAt: new Date().toISOString() });
  if (notifications.length > MAX_NOTIFICATIONS) {
    notifications.length = MAX_NOTIFICATIONS;
  }
}

app.get('/', (req, res) => {
  res.send('notification service is up');
});

app.get('/notifications', (req, res) => {
  res.json(notifications);
});

let channel, connection;
async function connectRabbitMQWithRetry(retries = 5, delay = 3000) {
  while (retries) {
    try {
      connection = await amqp.connect(rabbitmqUrl);
      channel = await connection.createChannel();
      await channel.assertQueue('task-created');
      console.log('connected to rabbitmq');

      channel.consume('task-created', (msg) => {
        const taskData = JSON.parse(msg.content.toString());
        console.log('notification: new task created:', taskData.title);
        recordNotification(taskData);
        channel.ack(msg);
      });

      console.log('notification service is listening for task-created messages');
      return;
    } catch (error) {
      console.error('error connecting to rabbitmq', error);
      retries--;
      console.error('retrying again', retries);
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
}

app.listen(port, () => {
  console.log(`notification service listening on port ${port}`);
  connectRabbitMQWithRetry();
});

module.exports = app;
