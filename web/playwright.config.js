import {defineConfig} from '@playwright/test';
export default defineConfig({testDir:'./browser-tests',timeout:90000,workers:1,use:{baseURL:'http://127.0.0.1:4173',browserName:'chromium',acceptDownloads:true},webServer:{command:'node serve.mjs',url:'http://127.0.0.1:4173',reuseExistingServer:false}});
