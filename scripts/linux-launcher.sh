#!/bin/sh
# Starts Hyrule Tracker on Linux and picks Electron's display backend (after-pack.mjs puts this in the app).
# Electron chooses X11 or Wayland before the app's own code runs. Asking for X11 from main.ts came too late:
# the window opened in Wayland while the GPU process drew to X11, and the window stayed blank (#47, #58).
#
# X11 (XWayland in a Wayland session) is preferred for overlay placement and global shortcuts.
#   --ozone-platform=<name>    wins over everything here
#   HYRULE_TRACKER_WAYLAND=1   lets Electron choose; takes priority over HYRULE_TRACKER_X11=1
#   HYRULE_TRACKER_X11=1       X11
# In a Wayland session on NVIDIA's driver Electron chooses too: XWayland showed an invisible window there (#10).
app="$(dirname "$(readlink -f "$0")")/hyrule-tracker-bin"
nvidia="${HYRULE_TRACKER_NVIDIA_FILE:-/proc/driver/nvidia/version}"

for arg in "$@"; do
  case "$arg" in --ozone-platform=*) exec "$app" "$@" ;; esac
done

if [ -n "$HYRULE_TRACKER_WAYLAND" ]; then x11=
elif [ -n "$HYRULE_TRACKER_X11" ]; then x11=1
elif [ -n "$WAYLAND_DISPLAY" ] && [ -e "$nvidia" ]; then x11=
else x11="$DISPLAY"
fi

[ -n "$x11" ] && set -- --ozone-platform=x11 "$@"
exec "$app" "$@"
