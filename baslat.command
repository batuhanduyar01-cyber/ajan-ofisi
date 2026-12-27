#!/bin/bash
cd "$(dirname "$0")" || exit 1
export PATH="$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"
[ -s "$HOME/.nvm/nvm.sh" ] && . "$HOME/.nvm/nvm.sh"
if ! command -v node >/dev/null; then echo "Node.js kurulu değil. https://nodejs.org adresinden LTS sürümünü kurun."; read -r -p "Kapatmak için Enter"; exit 1; fi
node server.js --ac || read -r -p "Kapatmak için Enter"
