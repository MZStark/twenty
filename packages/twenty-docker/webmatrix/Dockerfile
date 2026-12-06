# WEBMATRIX: image Twenty 2.65 sur mesure (webmatrix/twenty:2.65-wm1).
# = image officielle twentycrm/twenty:v2.65.0 (serveur strictement inchangé, épinglée par empreinte)
#   + interface twenty-front recompilée depuis ce dépôt (branche webmatrix-custom, modifications « WEBMATRIX »).
# Les étapes node-base, front-deps et twenty-front-build sont celles du Dockerfile officiel
# (packages/twenty-docker/twenty/Dockerfile de la v2.65.0), seule la mémoire du build passe de 8 à 6 Go.
#
# Construction, à la racine du dépôt :
#   docker build -f packages/twenty-docker/webmatrix/Dockerfile -t webmatrix/twenty:2.65-wm1 .

FROM node:26.13.1-alpine3.23@sha256:39d8c143e60e99ae98f014bebea1e72fc96d3c9bdf9504bc3a27af5c05bfa39f AS node-base

# Node 26 images no longer bundle Yarn; run the release pinned in .yarnrc.yml.
RUN printf '%s\n' '#!/bin/sh' 'exec node "/app/$(sed -n "s/^yarnPath: //p" /app/.yarnrc.yml)" "$@"' \
      > /usr/local/bin/yarn && \
    chmod +x /usr/local/bin/yarn

FROM node-base AS front-deps

WORKDIR /app

COPY ./package.json ./yarn.lock ./.yarnrc.yml ./tsconfig.base.json ./nx.json /app/
COPY ./.yarn/releases /app/.yarn/releases
COPY ./.yarn/patches /app/.yarn/patches

COPY ./packages/twenty-ui/package.json /app/packages/twenty-ui/
COPY ./packages/twenty-shared/package.json /app/packages/twenty-shared/
COPY ./packages/twenty-front/package.json /app/packages/twenty-front/
COPY ./packages/twenty-front-component-renderer/package.json /app/packages/twenty-front-component-renderer/
COPY ./packages/twenty-sdk/package.json /app/packages/twenty-sdk/
COPY ./packages/twenty-client-sdk/package.json /app/packages/twenty-client-sdk/

RUN yarn workspaces focus twenty-monorepo twenty-front twenty-front-component-renderer twenty-ui twenty-shared twenty-sdk twenty-client-sdk && yarn cache clean && npx nx reset


FROM front-deps AS twenty-front-build

COPY ./packages/twenty-front /app/packages/twenty-front
COPY ./packages/twenty-front-component-renderer /app/packages/twenty-front-component-renderer
COPY ./packages/twenty-ui /app/packages/twenty-ui
COPY ./packages/twenty-shared /app/packages/twenty-shared
COPY ./packages/twenty-sdk /app/packages/twenty-sdk
COPY ./packages/twenty-client-sdk /app/packages/twenty-client-sdk
RUN npx nx run twenty-front:lingui:extract && \
    npx nx run twenty-front:lingui:compile
# To skip the memory-intensive frontend build, pre-build on the host:
#   npx nx build twenty-front
# The check below will use packages/twenty-front/build/ if it already exists.
RUN if [ -d /app/packages/twenty-front/build ]; then \
      echo "Using pre-built frontend from host"; \
    else \
      NODE_OPTIONS="--max-old-space-size=6144" npx nx build twenty-front; \
    fi

# ===========================================================================
# WEBMATRIX: image finale = image officielle v2.65.0 + interface recompilée
# ===========================================================================

FROM twentycrm/twenty:v2.65.0@sha256:12ba515d431a7bc24b843fc7d9f4888ae432969023dea4d5c00c7c19f2545f9f AS twenty-webmatrix

USER root
RUN rm -rf /app/packages/twenty-server/dist/front
COPY --chown=1000 --from=twenty-front-build /app/packages/twenty-front/build /app/packages/twenty-server/dist/front
USER 1000

LABEL org.opencontainers.image.title="webmatrix/twenty"       org.opencontainers.image.version="2.65-wm1"       org.opencontainers.image.description="Twenty 2.65.0 personnalisé Web Matrix (double total OT/MRR du kanban, Home = dashboard Accueil)."       org.opencontainers.image.source="https://github.com/MZStark/twenty/tree/webmatrix-custom"
