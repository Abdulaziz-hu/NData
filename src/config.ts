// Edit the menus here. Every page, language and layout uses this file.
export const REPO='https://github.com/Abdulaziz-hu/NData';
export const LANGS=[...new Set(['en',...Object.keys(import.meta.glob('./i18n/**/*.json')).map((p)=>p.split('/').pop()!.replace('.json','')).map((c)=>(c==='jp'?'ja':c))])];
// [translation key, English text, path]
export const NAV:[string,string,string][]=[['nav.home','Home',''],['x.news','News','news'],['x.archive','Archive','archive'],['x.stats','Stats','stats'],['nav.about','About','about']];
export const TABS:[string,string,string,string][]=[['nav.home','Home','','house'],['x.archive','Archive','archive','database'],['x.news','News','news','newspaper']];
// Footer columns: [title key, title, links]. A link is [key, text, path or full address].
export const FOOT:[string,string,[string,string,string][]][]=[
 ['footer.project','Project',[['footer.github','GitHub',REPO],['x.news','News','news'],['x.archive','Archive','archive'],['footer.contribute','Contribute',REPO+'/blob/main/CONTRIBUTING.md']]],
 ['footer.legal','Legal',[['footer.privacy','Privacy','privacy'],['footer.terms','Terms of Service','terms-of-service'],['x.license','License','license'],['footer.disclaimers','Disclaimers','disclaimers']]],
 ['footer.other','Other',[['footer.report','Report',REPO+'/issues']]]];
export const CREDITS:[string,string,string][]=[['Astro','https://astro.build','MIT'],['Tailwind CSS','https://tailwindcss.com','MIT'],['Lucide icons','https://lucide.dev','ISC'],['Inter font','https://rsms.me/inter/','OFL 1.1'],['DotGothic16 font','https://fonts.google.com/specimen/DotGothic16','OFL 1.1'],['Ajv','https://ajv.js.org','MIT'],['Exchange Rate API','https://www.exchangerate-api.com','Free tier']];
