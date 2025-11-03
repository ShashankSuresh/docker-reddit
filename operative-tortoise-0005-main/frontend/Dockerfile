FROM node:18-alpine

# Receive build argument
ARG NEXT_PUBLIC_API_URL
# Set environment variable
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .


RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]