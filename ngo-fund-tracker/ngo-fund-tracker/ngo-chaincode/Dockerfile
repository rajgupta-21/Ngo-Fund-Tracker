FROM node:20-alpine

WORKDIR /app

RUN npm install -g hardhat

COPY package*.json ./
RUN npm ci --only=production && npm cache clean --force

COPY . .

RUN hardhat compile

EXPOSE 8545

CMD ["hardhat", "node", "--network", "localhost", "--host", "0.0.0.0"]
