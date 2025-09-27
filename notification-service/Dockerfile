# Use official Node.js 18 image as base
FROM node:18        

# Set working directory inside container
WORKDIR /app

# Copy package.json and package-lock.json for dependency installation
COPY package*.json ./  

# Install dependencies
RUN npm install 

# Copy the rest of the application code
COPY . .

# Expose the port your app runs on
EXPOSE 3003

# Command to start the application
CMD ["node", "index.js"]

# baseimage
# working directory
# copy from source to path
# dependencies 
# copy if anything left 
# and the command node index.js to start

# recipe type 
# unwanted things to copied in the docker container
# then delete the node modules , package.json file 


