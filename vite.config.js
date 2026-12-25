import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

const page = (file) => fileURLToPath(new URL(file, import.meta.url));

export default defineConfig({
  base: '/',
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
