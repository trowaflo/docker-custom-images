# kics-scan disable=b03a748a-542d-44f4-bb86-9199ab4fd2d5
FROM ghcr.io/gitleaks/gitleaks:v8.30.1@sha256:c00b6bd0aeb3071cbcb79009cb16a60dd9e0a7c60e2be9ab65d25e6bc8abbb7f AS gitleaks

FROM node:24.24.0-trixie-slim@sha256:fc3d17e5f2086c620cceb5410af6a7b1e44e6e3079865fbd991101784c896fe6

LABEL org.opencontainers.image.authors="trowaflo"
LABEL org.opencontainers.image.source="https://github.com/trowaflo/docker-custom-images"
LABEL org.opencontainers.image.description="Pi coding agent with git, python3, psql and gitleaks"

RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates git postgresql-client python3 \
    && apt-get clean

COPY --from=gitleaks /usr/bin/gitleaks /usr/local/bin/gitleaks

# The lock file pins every dependency; install scripts never run.
COPY package.json package-lock.json /opt/pi/
RUN npm ci --prefix /opt/pi --omit=dev --ignore-scripts --no-audit --no-fund \
    && npm cache clean --force \
    && ln -s /opt/pi/node_modules/.bin/pi /usr/local/bin/pi

# Usable without network access to pi.dev.
ENV PI_OFFLINE=1

USER node
WORKDIR /home/node

# The build fails, and publishes nothing, if a tool does not start as this user.
RUN pi --version && gitleaks version && git --version && psql --version && python3 --version

CMD ["pi", "--version"]
