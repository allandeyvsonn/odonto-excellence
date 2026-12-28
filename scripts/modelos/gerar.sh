#!/usr/bin/env bash
# Regenera public/modelos/dentes.glb. Requer Python com as libs citadas em gerar_dentes.py.
set -euo pipefail
raiz="$(cd "$(dirname "$0")/../.." && pwd)"
tmp="$(mktemp -d)"
python3 "$raiz/scripts/modelos/gerar_dentes.py" "$tmp/dentes.glb"
npx -y @gltf-transform/cli@4.5.1 meshopt "$tmp/dentes.glb" "$raiz/public/modelos/dentes.glb"
