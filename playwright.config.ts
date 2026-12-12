import {defineConfig,devices} from '@playwright/test';

// Roda contra o build de produção (npm run build antes), sem banco: o site precisa abrir mesmo com o Neon fora do ar.
export default defineConfig({
 testDir:'tests/e2e',
 fullyParallel:true,
 forbidOnly:!!process.env.CI,
 retries:process.env.CI?1:0,
 reporter:process.env.CI?[['github'],['html',{open:'never'}]]:'list',
 use:{baseURL:'http://localhost:3100',trace:'off'},
 projects:[{name:'celular',use:{...devices['Pixel 7']}}],
 webServer:{command:'npx next start -p 3100',url:'http://localhost:3100',reuseExistingServer:!process.env.CI,
  env:{DATABASE_URL:''}},
});
