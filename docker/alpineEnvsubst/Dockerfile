# kics-scan disable=b03a748a-542d-44f4-bb86-9199ab4fd2d5
FROM alpine:3.24@sha256:f59abe656b692d901e184be3445e084786602108599d2a51d229c0f5a48c71bf

LABEL org.opencontainers.image.authors="trowaflo"
LABEL org.opencontainers.image.url="https://github.com/trowaflo/docker-custom-images"
LABEL org.opencontainers.image.description="Alpine with envsubst utility"

RUN apk add --no-cache gettext=1.0-r0 \
    && adduser -D appuser

USER appuser

ENTRYPOINT ["/bin/sh"]
