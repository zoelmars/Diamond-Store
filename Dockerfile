# syntax=docker/dockerfile:1

FROM node:22-alpine AS deps
WORKDIR /app
RUN apk add --no-cache libc6-compat openssl
COPY package.json package-lock.json ./
RUN npm ci

FROM node:22-alpine AS builder
WORKDIR /app
RUN apk add --no-cache libc6-compat openssl

COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Build-time placeholders only. Runtime values are injected by the orchestrator.
ARG DATABASE_URL="mysql://build:build@localhost:3306/build"
ARG AUTH_SECRET="build-only-placeholder-secret-please-change"
ARG AUTH_TRUST_HOST="true"
ARG NEXTAUTH_URL="http://localhost:3000"
ARG ADMIN_NAME="Store Admin"
ARG ADMIN_EMAIL="build@example.com"
ARG ADMIN_PASSWORD="build-only-password"
ARG PAYMENT_BANK_NAME="BCA"
ARG PAYMENT_BANK_ACCOUNT_NUMBER="0000000000"
ARG PAYMENT_BANK_ACCOUNT_NAME="Build Placeholder"
ARG PAYMENT_EWALLET_NAME="DANA"
ARG PAYMENT_EWALLET_NUMBER="0000000000"
ARG PAYMENT_EWALLET_ACCOUNT_NAME="Build Placeholder"
ARG UPLOAD_DIR="./storage/proofs"
ARG APP_NAME="Diamond Store"
ARG APP_URL="http://localhost:3000"

ENV DATABASE_URL=$DATABASE_URL \
    AUTH_SECRET=$AUTH_SECRET \
    AUTH_TRUST_HOST=$AUTH_TRUST_HOST \
    NEXTAUTH_URL=$NEXTAUTH_URL \
    ADMIN_NAME=$ADMIN_NAME \
    ADMIN_EMAIL=$ADMIN_EMAIL \
    ADMIN_PASSWORD=$ADMIN_PASSWORD \
    PAYMENT_BANK_NAME=$PAYMENT_BANK_NAME \
    PAYMENT_BANK_ACCOUNT_NUMBER=$PAYMENT_BANK_ACCOUNT_NUMBER \
    PAYMENT_BANK_ACCOUNT_NAME=$PAYMENT_BANK_ACCOUNT_NAME \
    PAYMENT_EWALLET_NAME=$PAYMENT_EWALLET_NAME \
    PAYMENT_EWALLET_NUMBER=$PAYMENT_EWALLET_NUMBER \
    PAYMENT_EWALLET_ACCOUNT_NAME=$PAYMENT_EWALLET_ACCOUNT_NAME \
    UPLOAD_DIR=$UPLOAD_DIR \
    APP_NAME=$APP_NAME \
    APP_URL=$APP_URL \
    NEXT_TELEMETRY_DISABLED=1

RUN npx prisma generate && npm run build

FROM node:22-alpine AS runner
WORKDIR /app
RUN apk add --no-cache libc6-compat openssl \
    && npm install -g prisma@6.19.3 \
    && addgroup -S nodejs -g 1001 \
    && adduser -S nextjs -u 1001

ENV NODE_ENV=production \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    NEXT_TELEMETRY_DISABLED=1 \
    UPLOAD_DIR=/app/storage/proofs

COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder --chown=nextjs:nodejs /app/node_modules/@prisma ./node_modules/@prisma
COPY --from=builder --chown=nextjs:nodejs /app/prisma ./prisma
COPY --from=builder --chown=nextjs:nodejs /app/scripts ./scripts
COPY --from=builder --chown=nextjs:nodejs /app/docker/entrypoint.sh ./docker/entrypoint.sh

RUN mkdir -p /app/storage/proofs \
    && chmod +x /app/docker/entrypoint.sh \
    && chown -R nextjs:nodejs /app/storage

USER nextjs
EXPOSE 3000

ENTRYPOINT ["/app/docker/entrypoint.sh"]
