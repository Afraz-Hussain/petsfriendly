#base image

FROM node:22-alpine 

# workingDIR

WORKDIR /app

# COPY CMD
COPY package*.json ./

# RUN COMMAND
RUN npm install
# Copy all project files
COPY . .
#PORTS EXPOSE
EXPOSE 3000

# COMMAND TO RUN THE APP
CMD ["npm", "run", "dev", "--", "--hostname", "0.0.0.0"]