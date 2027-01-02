# kics-scan disable=b03a748a-542d-44f4-bb86-9199ab4fd2d5
FROM ghcr.io/gitleaks/gitleaks:v8.30.1@sha256:c00b6bd0aeb3071cbcb79009cb16a60dd9e0a7c60e2be9ab65d25e6bc8abbb7f AS gitleaks

FROM node:26.14.0-trixie-slim@sha256:0266f6c9d930c7e62881a56f737231ea23fc02b0e96703da0784a09032f71389

LABEL org.opencontainers.image.authors="trowaflo"
LABEL org.opencontainers.image.source="https://github.com/trowaflo/docker-custom-images"
LABEL org.opencontainers.image.description="Pi coding agent with git, python3, jinja2, yamllint, psql and gitleaks"

RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates git postgresql-client \
        python3 python3-jinja2 python3-yaml tzdata yamllint \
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
RUN pi --version && gitleaks version && git --version && psql --version && yamllint --version \
    && python3 -c "import jinja2, yaml, zoneinfo; zoneinfo.ZoneInfo('Europe/Paris'); print(jinja2.__version__, yaml.__version__)"

CMD ["pi", "--version"]
