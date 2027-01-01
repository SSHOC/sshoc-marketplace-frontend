# syntax=docker/dockerfile:1-labs
# labs version is needed for `COPY --exclude`.
# @see https://docs.docker.com/reference/dockerfile/#copy---exclude

# using alpine base image to avoid `sharp` memory leaks.
# @see https://sharp.pixelplumbing.com/install#linux-memory-allocator

# FIXME: temporarily switching to glibc based image, to investigate memory issues
# image optimisation is also disabled temporarily

# Exact versions resolved from the `devEngines` ranges in package.json.
ARG NODE_VERSION
ARG PNPM_VERSION

# build
FROM node:${NODE_VERSION:?required}-slim AS build

ARG PNPM_VERSION

ENV PNPM_HOME="/pnpm"
ENV PATH="${PNPM_HOME}/bin:${PATH}"
RUN npm install --global "pnpm@${PNPM_VERSION:?required}"

RUN mkdir /app && chown -R node:node /app
WORKDIR /app

USER node

COPY --chown=node:node package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY ./patches ./patches

ENV CI=true
ENV SKIP_INSTALL_SIMPLE_GIT_HOOKS=1

# Node.js is provided by the base image.
ENV PNPM_CONFIG_RUNTIME=false

RUN pnpm fetch

COPY --chown=node:node ./ ./

ARG NEXT_PUBLIC_API_BASE_URL
ARG NEXT_PUBLIC_APP_BASE_URL
ARG NEXT_PUBLIC_BOTS
ARG NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
# ARG NEXT_PUBLIC_IMPRINT_SERVICE_BASE_URL
ARG NEXT_PUBLIC_MATOMO_BASE_URL
ARG NEXT_PUBLIC_MATOMO_ID
# ARG NEXT_PUBLIC_REDMINE_ID
ARG NEXT_PUBLIC_GITHUB_REPOSITORY
ARG NEXT_PUBLIC_GITHUB_REPOSITORY_BRANCH

# disable validation for runtime environment variables
ENV ENV_VALIDATION=public

RUN pnpm install --frozen-lockfile --offline

ENV BUILD_MODE=standalone
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# to mount secrets which need to be available at build time
# @see https://docs.docker.com/build/building/secrets/
RUN --mount=type=secret,id=GITHUB_TOKEN,uid=1000 \
		GITHUB_TOKEN=$(cat /run/secrets/GITHUB_TOKEN) \
		pnpm run build

# serve
FROM node:${NODE_VERSION}-slim AS serve

RUN mkdir /app && chown -R node:node /app
WORKDIR /app

USER node

COPY --from=build --chown=node:node /app/next.config.ts ./
COPY --from=build --chown=node:node /app/public ./public
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
# content and media are read from here, unless the cms is enabled.
COPY --from=build --chown=node:node /app/content ./content

# ensure folder is owned by node:node when mounted as volume
RUN mkdir -p /app/.next/cache/images

ENV NODE_ENV=production

# by default, content is read-only, and only changes with a new image. to enable the cms, set
# `CMS_MODE="github"`, and provide its credentials, at runtime.
# @see `.env.local.example`
ENV CMS_MODE=local
ENV CMS_GITHUB_REPOSITORY=SSHOC/sshoc-marketplace-frontend

EXPOSE 3000

CMD ["node", "server.js"]
