// HFF derivative registration sensitivity audit, 2026-12-04. AI-assisted.
// Run node scripts/hff_registration_sensitivity.mjs.
// Catalog blob 67af4071813858d9863a590babf83d97ee62fc64; base 7ccb16028741893ba75333ca25b6f7a690709d52.
// Input derivative blobs ee1f7685a6bb6a30192baf173a08a522dc9aeea7, f35a1160ff5bcdc1f92956d88f55a0b974f932ff, 48abf1e41152370c422f1d5856c8e70986c9ffb9, a16634585095a61e636447c4116c64a718bed8d2, 99833fec3c51357676b3e804bffe7b05ae674467, a6d0aaf15c9369dbe1a78b04b08f126ca43345ce.
// Literature search 2026-12-04: Hubble Frontier Fields mass light spatial
// morphology and cross-team systematic uncertainty. Johnson et al.
// https://doi.org/10.1088/0004-637X/797/1/48 already compare mass and light;
// Raney et al. https://doi.org/10.1093/mnras/staa1020 (see also https://arxiv.org/abs/2004.05952)
// discuss cross-model uncertainty; archive https://archive.stsci.edu/prepds/frontier/lensmodels/.
// This is a local registration stress test of display derivatives, NOT a
// physical mass-light offset or independent model comparison.
// Predefined: central 96x96 fixed domain, footprint >= .99 at every tested
// position; shift displayed light in cardinal directions by 4,8,16 cells,
// compare Pearson correlation with fixed convergence. No wraparound,
// no edge-domain changes, no optimization, no p-values, no angular conversion.
// Light is transformed intensity, not stellar mass. Footprint all ones
// does not establish validity of all pixels. Spatially dependent cells,
// same model team, possible light-informed lens priors; no FITS/WCS recheck.
import {readFileSync} from 'node:fs';
function pearson(a,b){const n=a.length;if(n!==b.length||n<2)throw Error("bad sample");const ma=a.reduce((s,x)=>s+x,0)/n,mb=b.reduce((s,x)=>s+x,0)/n;let aa=0,bb=0,ab=0;for(let i=0;i<n;i++){const x=a[i]-ma,y=b[i]-mb;aa+=x*x;bb+=y*y;ab+=x*y}return aa>0&&bb>0?ab/Math.sqrt(aa*bb):null}
function audit(p,margin=16,shifts=[0,4,8,16]){const {width:w,height:h,light:l,kappa:k,footprint:f}=p;const n=w*h;if(!Number.isInteger(w)||!Number.isInteger(h)||w<=2*margin||h<=2*margin||[l,k,f].some(a=>a.length!==n)||!l.every(Number.isFinite)||!k.every(Number.isFinite)||!f.every(v=>Number.isFinite(v)&&v>=0&&v<=1)||shifts.some(s=>!Number.isInteger(s)||s<0||s>margin))throw Error("invalid grid");const offsets=shifts.flatMap(s=>s===0?[[0,0]]:[[s,0],[-s,0],[0,s],[0,-s]]);const indices=[];for(let y=margin;y<h-margin;y++)for(let x=margin;x<w-margin;x++){const i=y*w+x;if(f[i]>=.99&&offsets.every(([dx,dy])=>f[(y+dy)*w+x+dx]>=.99))indices.push([x,y])}const a=indices.map(([x,y])=>k[y*w+x]);const rows=offsets.map(([dx,dy])=>({dx,dy,r:pearson(a,indices.map(([x,y])=>l[(y+dy)*w+x+dx]))}));return {id:p.id,pixels:indices.length,zero_shift_r:rows[0].r,shifts:rows}}
function test(){const p={id:"fixture",width:5,height:5,light:Array.from({length:25},(_,i)=>i*i),kappa:Array.from({length:25},(_,i)=>i*i),footprint:Array(25).fill(1)};const a=audit(p,1,[0,1]);if(a.pixels!==9||Math.abs(a.zero_shift_r-1)>1e-12||a.shifts.length!==5||pearson([1,1],[2,3])!==null)throw Error("fixture");p.footprint[6]=0;if(audit(p,1,[0,1]).pixels>=9)throw Error("mask fixture")}
test();
const root=new URL('../web/public/data/',import.meta.url);
const cat=JSON.parse(readFileSync(new URL('catalog.json',root),'utf8'));
const result=cat.targets.map(t=>audit(JSON.parse(readFileSync(new URL(t.filename,root),'utf8'))));
console.log(JSON.stringify(result,null,2));
// Identical functions and fixture executed in JS on pinned data.
// Summary: [{"id":"abell2744-sharon-v4cor","pixels":9216,"zero":0.6206524038013506,"shift4":[0.4287997758203622,0.4210692667050228,0.4493480470739974,0.4139704213282306],"shift16":[0.14632898771997013,0.15617412030852068,0.2849922698867868,0.18573649313897986]},{"id":"macs0416-sharon-v4cor","pixels":9216,"zero":0.5405990081749859,"shift4":[0.4012673648999521,0.4087202342772733,0.4338063584541212,0.40572897823870563],"shift16":[0.1292959957509319,0.20412129549627075,0.2156291343098156,0.27056814921731803]},{"id":"macs0717-sharon-v4cor","pixels":9216,"zero":0.4026272475874558,"shift4":[0.2873987150585681,0.3504819156810678,0.30078820399032075,0.3099169537487413],"shift16":[0.09635061402521904,0.2212616357448937,0.1355902083831761,0.20216513224729563]},{"id":"macs1149-sharon-v4cor","pixels":9216,"zero":0.37866056644367024,"shift4":[0.2544363038170748,0.22582541071755302,0.22849413528131476,0.2834721402066861],"shift16":[0.18229989959762363,0.08863258409500534,0.09455206843317383,0.20624787049715487]},{"id":"abells1063-sharon-v4","pixels":9216,"zero":0.5628968052833345,"shift4":[0.48903974097620634,0.4794476079375634,0.4657841077479556,0.4988364776323401],"shift16":[0.259638231104716,0.26142508777719287,0.2138060408856614,0.2568559239004676]},{"id":"abell370-sharon-v4","pixels":9216,"zero":0.48414055540308837,"shift4":[0.3659878347428758,0.3536722686057619,0.3609205038849345,0.3842087617459269],"shift16":[0.22786270075067236,0.17490997026516633,0.25371681989281264,0.27684386409053746]}]
