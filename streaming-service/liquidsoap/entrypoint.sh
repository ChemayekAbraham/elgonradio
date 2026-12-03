#!/bin/sh
# Substitute env vars into liquidsoap script and start
set -e

echo "🔧 Configuring Liquidsoap Auto-DJ..."
envsubst < /etc/liquidsoap/autodj.liq.template > /etc/liquidsoap/autodj.liq

echo "🎵 Starting Liquidsoap..."
exec liquidsoap /etc/liquidsoap/autodj.liq
