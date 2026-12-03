FROM node:22-alpine
WORKDIR /app
COPY kernel.mjs server.mjs ./
USER node
ENV PORT=8080 BIND_HOST=0.0.0.0
EXPOSE 8080
CMD ["node","server.mjs"]
