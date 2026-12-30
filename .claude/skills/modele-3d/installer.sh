#!/bin/bash
# Installe Blender 5.3 (paquet Python « bpy », sans écran) dans un dossier à part, une fois par conteneur.
# Usage : PY=$(bash .claude/skills/modele-3d/installer.sh) puis "$PY" mon_modele.py …   (seul le chemin de Python sort sur la sortie standard)
set -e
D="${1:-$HOME/.cache/blender53}"
if ! "$D/bin/python" -c 'import bpy, PIL, numpy' >/dev/null 2>&1; then
  P=$(command -v python3.13) || { echo "bpy 5.3.1 demande Python 3.13, absent ici." >&2; exit 1; }
  "$P" -m venv "$D" >&2
  "$D/bin/pip" -q install bpy==5.3.1 numpy pillow scikit-image >&2
fi
"$D/bin/python" -c 'import bpy, sys; print("Blender", bpy.app.version_string, file=sys.stderr)' >&2
echo "$D/bin/python"
