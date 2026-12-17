FROM node:22-bookworm-slim
WORKDIR /app
COPY --chown=node:node package.json package-lock.json server.mjs ./
RUN npm ci --omit=dev --ignore-scripts && npm cache clean --force
COPY --chown=node:node lib ./lib
COPY --chown=node:node knowledge/corpus.json ./knowledge/corpus.json
COPY --chown=node:node public ./public
USER node
ENV PORT=8000
EXPOSE 8000
HEALTHCHECK --interval=10s --timeout=3s CMD node -e "fetch('http://127.0.0.1:8000/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node","server.mjs"]
