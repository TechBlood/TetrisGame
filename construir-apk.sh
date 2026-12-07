#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"
npm install
npm run apk
echo "Listo. El APK esta en esta carpeta: Tetris.apk"
