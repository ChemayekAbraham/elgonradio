#!/bin/sh
# Substitute environment variables into icecast.xml template and start Icecast2
set -e

echo "🔧 Configuring Icecast2..."
envsubst < /etc/icecast2/icecast.xml.template > /etc/icecast2/icecast.xml

echo "🚀 Starting Icecast2 on port 8000..."
exec icecast2 -c /etc/icecast2/icecast.xml
