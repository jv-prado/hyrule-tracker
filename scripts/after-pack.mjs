// electron-builder hook. On Linux the app's executable becomes scripts/linux-launcher.sh, which picks X11 or
// Wayland and then starts the real one, renamed to <name>-bin. Other systems are left alone.
import { readFileSync, renameSync, writeFileSync } from 'node:fs';
import path from 'node:path';

export default function afterPack({ electronPlatformName, appOutDir, packager }) {
  if (electronPlatformName !== 'linux') return;
  const executable = path.join(appOutDir, packager.executableName);
  renameSync(executable, executable + '-bin');
  // A Windows checkout has CRLF line endings, which sh can't run.
  const launcher = readFileSync(new URL('./linux-launcher.sh', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  writeFileSync(executable, launcher, { mode: 0o755 });
}
