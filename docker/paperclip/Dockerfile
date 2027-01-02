# The official image ships only the source of the Kubernetes plugin, and the server skips it
# without an error. This image adds the plugin as published on npm, at the same version.
FROM ghcr.io/paperclipai/paperclip:2026.1221.0@sha256:44a97d91f39f463c365e251a331a5a0f31e69c098ecebaeda621f3494bb52470

LABEL org.opencontainers.image.authors="trowaflo"
LABEL org.opencontainers.image.source="https://github.com/trowaflo/docker-custom-images"
LABEL org.opencontainers.image.description="Paperclip with its Kubernetes plugin, one pod per agent run"

# The lock file pins every dependency; install scripts never run.
COPY package.json package-lock.json /opt/paperclip-plugin/
RUN npm ci --prefix /opt/paperclip-plugin --omit=dev --ignore-scripts --no-audit --no-fund \
    && npm cache clean --force

ENV PAPERCLIP_KUBERNETES_PLUGIN_PATH=/opt/paperclip-plugin/node_modules/@paperclipai/plugin-kubernetes

# The plugin asks for agents.x-k8s.io/v1alpha1, which agent-sandbox dropped in v1.0.0, and misses a
# failed pod. The fields it uses are the same in v1beta1. The build stops if the plugin changes, so
# the patch is read again.
COPY patch-plugin.mjs /opt/paperclip-plugin/
RUN node /opt/paperclip-plugin/patch-plugin.mjs "$PAPERCLIP_KUBERNETES_PLUGIN_PATH"

# Never root, and by number: Kubernetes checks runAsNonRoot on a number only. The official
# entrypoint then changes no owner and ignores USER_UID and USER_GID. The pod may set another
# user: the server wants the files it writes on /paperclip to belong to the user it runs as, and an
# NFS export may give them all to one account.
USER 1000:1000
