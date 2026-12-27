// Install dialog: web app (PWA) or the desktop app from GitHub releases
import {tr} from './i18n';

const API='https://api.github.com/repos/Abdulaziz-hu/NData-Studio-Releases/releases?per_page=10';
const KEY='ndata:releases',TTL=10*60*1000;

type Asset={name:string,size:number,browser_download_url:string};
type Release={tag_name:string,draft:boolean,prerelease:boolean,assets:Asset[]};
type Os='Windows'|'macOS'|'Linux'|'Android';

const $=<T extends HTMLElement=HTMLElement>(s:string)=>document.querySelector<T>('#get '+s)!;
const el=(tag:string,text='',cls='')=>{const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e};

// Checksums, signatures and updater files are not downloads for people
const SKIP=/\.(sig|asc|sha\d+|md5|blockmap|ya?ml|json|txt)$|checksum|sha\d+sums/i;

// macOS is tested before Windows because "darwin" contains "win"
function osOf(name:string):Os|undefined{
 const n=name.toLowerCase();
 if(SKIP.test(n))return;
 if(/\.apk$/.test(n))return'Android';
 if(/\.(dmg|pkg)$|\.app\.(zip|tar\.gz)$|mac|darwin|osx/.test(n))return'macOS';
 if(/\.(appimage|deb|rpm|flatpak|snap)$|linux/.test(n))return'Linux';
 if(/\.(exe|msi|msix|appx)$|windows|(^|[-_. ])win(32|64)?[-_. ]/.test(n))return'Windows';
}
function myOs():Os|undefined{
 const u=navigator.userAgent;
 if(/android/i.test(u))return'Android';
 if(/iphone|ipad|ipod/i.test(u)||(/mac/i.test(u)&&navigator.maxTouchPoints>1))return;
 if(/win/i.test(u))return'Windows';
 if(/mac/i.test(u))return'macOS';
 if(/linux/i.test(u))return'Linux';
}
const detail=(a:Asset)=>{
 const n=a.name.toLowerCase();
 const arch=/arm64|aarch64/.test(n)?'ARM64':/x86[-_]64|x64|amd64/.test(n)?'x64':/universal/.test(n)?'Universal':/ia32|i386|i686|x86/.test(n)?'x86':'';
 const mb=a.size/1048576;
 return[arch,mb<1?`${Math.ceil(a.size/1024)} KB`:`${mb.toFixed(1)} MB`].filter(Boolean).join(', ');
};

async function releases():Promise<Release[]>{
 try{const c=JSON.parse(sessionStorage[KEY]);if(Date.now()-c.at<TTL)return c.data}catch{}
 const res=await fetch(API,{headers:{Accept:'application/vnd.github+json'}});
 if(!res.ok)throw new Error(String(res.status));
 const data:Release[]=await res.json();
 try{sessionStorage[KEY]=JSON.stringify({at:Date.now(),data})}catch{}
 return data;
}

function render(list:Release[]){
 const usable=list.filter(r=>!r.draft&&r.assets.some(a=>osOf(a.name)));
 const rel=usable.find(r=>!r.prerelease)??usable[0];
 const status=$('[data-get-status]');
 if(!rel){status.textContent=tr('get.empty','No downloads are available yet.');return}
 status.textContent=`${tr('get.version','Version')} ${rel.tag_name}${rel.prerelease?` (${tr('get.pre','pre-release')})`:''}`;
 const mine=myOs();
 const order:Os[]=['Windows','macOS','Linux','Android'];
 order.sort((a,b)=>Number(b===mine)-Number(a===mine));
 $('[data-get-files]').replaceChildren(...order.flatMap(os=>{
  const files=rel.assets.filter(a=>osOf(a.name)===os);
  if(!files.length)return[];
  const ul=el('ul','','get-list');
  ul.append(...files.map(f=>{
   const li=el('li'),a=el('a','','get-opt') as HTMLAnchorElement,info=el('span');
   a.href=f.browser_download_url;a.rel='noopener noreferrer';
   info.append(el('b',f.name),el('small',detail(f)));
   const icon=document.querySelector('#get [data-get="app"] .ic')!.cloneNode(true);
   a.append(info,icon);li.append(a);return li;
  }));
  return[el('h3',os===mine?`${os} (${tr('get.yours','Your system')})`:os,'get-os'),ul];
 }));
}

let busy=false;
async function showApp(){
 view('app');
 if(busy)return;
 busy=true;
 $('[data-get-files]').replaceChildren();
 $('[data-get-status]').textContent=tr('get.loading','Loading releases...');
 try{render(await releases())}
 catch{$('[data-get-status]').textContent=tr('get.error','Could not load the releases. Get them on GitHub instead.')}
 busy=false;
}
function view(v:'choose'|'app'){
 $('[data-view="choose"]').hidden=v!=='choose';
 $('[data-view="app"]').hidden=v!=='app';
 $('[data-get-hint]').textContent='';
}

// The browser can offer the install prompt early, so listen as soon as this loads
let ask:any;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e});
addEventListener('appinstalled',()=>{ask=null;$('[data-get-hint]').textContent=tr('get.done','Installed.')});

async function installPwa(){
 if(ask){const p=ask;ask=null;await p.prompt();return}
 const ua=navigator.userAgent,ios=/iphone|ipad|ipod/i.test(ua)||(/mac/i.test(ua)&&navigator.maxTouchPoints>1);
 $('[data-get-hint]').textContent=ios?tr('x.ios','Tap Share, then Add to Home Screen.'):tr('get.manual','Open your browser menu and choose Install app or Add to Home screen. If you do not see it, your browser may not support it or the app is already installed.');
}

document.addEventListener('click',e=>{
 const t=e.target as HTMLElement;
 // Every time the dialog is opened, start on the first screen
 if(t.closest('[data-open="get"]'))return view('choose');
 const a=t.closest<HTMLElement>('#get [data-get]')?.dataset.get;
 if(a==='pwa')installPwa();
 else if(a==='app')showApp();
 else if(a==='back')view('choose');
});
