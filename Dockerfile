FROM node:20


WORKDIR /usr/src/app
COPY . .
RUN npm install
COPY . .
EXPOSE 3000 5432 6379
CMD ['npm', 'run', 'dev']