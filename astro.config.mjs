import {defineConfig} from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
export default defineConfig({prefetch:{prefetchAll:true,defaultStrategy:'hover'},vite:{plugins:[tailwindcss()]},site:process.env.SITE||'https://ndata.abdulazizhu.com',base:process.env.BASE??'/NData'});
