# ─── Liquidsoap Auto-DJ ─────────────────────────────────────
FROM debian:bullseye-slim

RUN apt-get update && \
    DEBIAN_FRONTEND=noninteractive apt-get install -y \
      liquidsoap \
      liquidsoap-plugin-lame \
      liquidsoap-plugin-icecast \
      gettext-base \
      curl \
    && apt-get clean && rm -rf /var/lib/apt/lists/*

COPY autodj.liq.template /etc/liquidsoap/autodj.liq.template
COPY entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

EXPOSE 8001

ENTRYPOINT ["/entrypoint.sh"]
