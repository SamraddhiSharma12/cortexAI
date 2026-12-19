FROM node:22-slim
WORKDIR /app
COPY . .
RUN npm install --omit=dev && for s in gateway services/auth services/chat services/agent services/billing; do (cd $s && npm install --omit=dev) || exit 1; done
CMD ["node", "start.mjs"]