import { defineConfig, searchForWorkspaceRoot } from 'vite';
import { dirname, resolve } from 'node:path';
import { realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const page = (file) => fileURLToPath(new URL(file, import.meta.url));

export default defineConfig({
  base: '/',
  server: {
    fs: {
      // A worktree can link node_modules to the main checkout; Phosphor's fonts live under that real path.
      allow: [searchForWorkspaceRoot(process.cwd()), dirname(realpathSync(resolve('node_modules')))],
    },
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    // One HTML entry per route: the Worker and GitHub Pages both serve
    // /<project>/ from <project>/index.html, so a project landing page is a
    // new entry here plus a data file in src/data/landingPages/.
    rollupOptions: {
      input: {
        main: page('index.html'),
        conductor: page('conductor/index.html'),
        conductorDownload: page('conductor/download/index.html'),
        countoff: page('countoff/index.html'),
        pomodoroOverlay: page('pomodoro-overlay/index.html'),
        serverSupervisor: page('server-supervisor/index.html'),
        taskbarWidgets: page('taskbar-widgets/index.html'),
        modUpdater: page('mod-updater/index.html'),
        joesTabs: page('joes-tabs/index.html'),
        noSleep: page('no-sleep/index.html'),
        mcSkinToRobloxClothing: page('mc-skin-to-roblox-clothing/index.html'),
        assetVault: page('asset-vault/index.html'),
        cueline: page('cueline/index.html'),
        sirjobsalot: page('sirjobsalot/index.html'),
        sirsay: page('sirsay/index.html'),
        sirsayDownload: page('sirsay/download/index.html'),
        hubbub: page('hubbub/index.html'),
        hubbubSdk: page('hubbub/sdk/index.html'),
        sirPiggyPrivacy: page('sir-piggy/privacy/index.html'),
        warOClockPrivacy: page('waroclock/privacy/index.html'),
      },
    },
  },
});
