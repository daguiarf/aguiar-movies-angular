#!/bin/sh

cat <<EOF > /usr/share/nginx/html/env.js
window.__env = {
  API_URL: "${API_URL}"
};
EOF