# ─── Icecast2 streaming server ───────────────────────────────
FROM debian:bullseye-slim

# Install Icecast2 and envsubst (for env var substitution in config)
RUN apt-get update && \
    DEBIAN_FRONTEND=noninteractive apt-get install -y \
      icecast2 \
      gettext-base \
      curl \
    && apt-get clean && rm -rf /var/lib/apt/lists/*

# Copy config template and entrypoint
COPY icecast.xml.template /etc/icecast2/icecast.xml.template
COPY entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

# Create log directory
RUN mkdir -p /var/log/icecast2 && \
    chown -R icecast2:icecast /var/log/icecast2

EXPOSE 8000

ENTRYPOINT ["/entrypoint.sh"]
