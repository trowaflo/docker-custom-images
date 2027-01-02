# kics-scan disable=b03a748a-542d-44f4-bb86-9199ab4fd2d5
FROM ghcr.io/gitleaks/gitleaks:v8.30.1@sha256:c00b6bd0aeb3071cbcb79009cb16a60dd9e0a7c60e2be9ab65d25e6bc8abbb7f AS gitleaks
# Only the minimal variant may be used in FROM: the standard image stops such a build on purpose.
FROM ghcr.io/opentofu/opentofu:1.13.11-minimal@sha256:e7cb7de7e0da44750e7023987ce7a9792c32965a538d21427dce33015fdb607e AS opentofu
FROM ghcr.io/terraform-linters/tflint:v0.66.0@sha256:65b9944a9274c4989492c1d79998c2801664bf8a55fddb4bd3a9e6d73a006ddc AS tflint
FROM ghcr.io/aquasecurity/trivy:0.77.0@sha256:6c905f47039ccead7e05e9c452b9a880e02d5a410d7eb6b70fa71fd9f7f54a36 AS trivy
FROM mvdan/shfmt:v3.15.0@sha256:4c931dbe323812524e4ca7bd8d845eca0733067ad89123d518d2a4aa5c886a25 AS shfmt

FROM node:24.24.0-trixie-slim@sha256:fc3d17e5f2086c620cceb5410af6a7b1e44e6e3079865fbd991101784c896fe6

LABEL org.opencontainers.image.authors="trowaflo"
LABEL org.opencontainers.image.source="https://github.com/trowaflo/docker-custom-images"
LABEL org.opencontainers.image.description="CI jobs without Docker: git, node, python3, OpenTofu, linters, gitleaks and trivy"

RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates curl git jq \
        python3 python3-jinja2 python3-json5 python3-yaml shellcheck tzdata yamllint \
    && apt-get clean

COPY --from=gitleaks /usr/bin/gitleaks /usr/local/bin/gitleaks
COPY --from=opentofu /usr/local/bin/tofu /usr/local/bin/tofu
COPY --from=tflint /usr/local/bin/tflint /usr/local/bin/tflint
COPY --from=trivy /usr/local/bin/trivy /usr/local/bin/trivy
COPY --from=shfmt /bin/shfmt /usr/local/bin/shfmt

# The lock file pins every dependency; install scripts never run.
COPY package.json package-lock.json /opt/ci/
RUN npm ci --prefix /opt/ci --omit=dev --ignore-scripts --no-audit --no-fund \
    && npm cache clean --force \
    && ln -s /opt/ci/node_modules/.bin/markdownlint-cli2 /usr/local/bin/markdownlint-cli2

USER node
WORKDIR /home/node

# The build fails, and publishes nothing, if a tool does not start as this user.
RUN gitleaks version && tofu version && tflint --version && trivy --version && shfmt --version \
    && shellcheck --version && yamllint --version && jq --version && git --version && curl --version \
    && printf '# ok\n' > ok.md && markdownlint-cli2 ok.md && rm ok.md \
    && python3 -c "import jinja2, json5, yaml; print(jinja2.__version__, yaml.__version__)"

CMD ["bash"]
