import * as fs from 'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const DIV='#DIV/0!',VAL='#VALUE!',NA='#N/A',NUM='#NUM!';
const isE=(v)=>typeof v==='string'&&v[0]==='#';
const th=(v)=>{if(isE(v))throw v;return v;};
function parse(src){
const ts=[...src.matchAll(/(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![A-Za-z0-9_.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/g)];
let i=0;
const op=(v)=>ts[i]!==undefined&&ts[i][5]===v;
const bin=(nx,os)=>()=>{let a=nx();while(ts[i]&&os.includes(ts[i][5]))a=['b',ts[i++][5],a,nx()];return a;};
const prim=()=>{
const t=ts[i++];
if(t[1]!==undefined)return['l',+t[1]];
if(t[2]!==undefined)return['l',t[2].slice(1,-1).replaceAll('""','"')];
if(t[3]!==undefined){const ps=t[3].replaceAll('$','').split(':').map((s)=>[s.charCodeAt(0)-64,+s.slice(1)]),p=ps[0],q=ps[1]??p;return['g',[p[0],p[1],q[0],q[1]],ps[1]===undefined];}
if(t[4]!==undefined){
const w=t[4].toUpperCase();
if(!op('('))return w==='TRUE'?['l',true]:w==='FALSE'?['l',false]:['m',w];
i++;
const args=[];
if(!op(')')){args.push(cmp());while(op(',')){i++;args.push(cmp());}}
i++;
return['f',w,args];
}
const e=cmp();i++;return e;
};
const un=()=>{if(op('-')){i++;return['n',un()];}if(op('+')){i++;return un();}return prim();};
const pct=()=>{let a=un();while(op('%')){i++;a=['p',a];}return a;};
const cmp=bin(bin(bin(bin(bin(pct,['^']),['*','/']),['+','-']),['&']),['=','<>','<','>','<=','>=']);
return cmp();
}
const NRE=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const toNum=(v)=>typeof v==='number'?v:v===null?0:isE(v)?v:typeof v==='boolean'?(v?1:0):NRE.test(v)?parseFloat(v)/(v.includes('%')?100:1):VAL;
const toText=(v)=>typeof v==='string'?v:v===null?'':typeof v==='boolean'?(v?'TRUE':'FALSE'):v===0?'0':String(Number(v.toPrecision(15)));
const toBool=(v)=>typeof v==='boolean'?v:isE(v)?v:v===null?false:typeof v==='number'?v!==0:v.toUpperCase()==='TRUE'?true:v.toUpperCase()==='FALSE'?false:VAL;
const rank=(v)=>typeof v==='number'?0:typeof v==='string'?1:2;
const order=(a,b)=>{if(a===null||b===null){const z=(t)=>typeof t==='number'?0:typeof t==='string'?'':false;if(a===null)a=b===null?0:z(b);else b=z(a);}const ra=rank(a),rb=rank(b);if(ra!==rb)return ra<rb?-1:1;if(ra===1){a=a.toLowerCase();b=b.toLowerCase();}else{a=Number(a);b=Number(b);}return a<b?-1:a>b?1:0;};
const fin=(x)=>Number.isFinite(x)?x:NUM;
function book(text){
const cells=new Map();
for(const line of text.split('\n')){
if(!line)continue;
const tab=line.indexOf('\t'),ref=line.slice(0,tab),s=line.slice(tab+1),c=ref.charCodeAt(0)-64,r=+ref.slice(1);
if(s[0]==='=')cells.set(r*32+c,{f:1,ast:parse(s.slice(1)),c,r,ref});
else cells.set(r*32+c,{v:s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s});
}
const get=(c,r)=>{const x=cells.get(r*32+c);if(!x)return null;if(!x.f)return x.v;if(x.busy)return'#CIRC!';if(x.v===undefined){x.busy=1;try{const v=ev(x.ast);x.v=v===null?0:v;}catch(e){x.busy=0;if(!isE(e))throw e;x.v=e;}x.busy=0;}return x.v;};
const rectOf=(n)=>n[0]==='g'?n[1]:null;
const each=(q,fn)=>{for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)fn(get(c,r));};
const nums=(args)=>{const o=[];for(const a of args){const q=rectOf(a);if(q)each(q,(v)=>{th(v);if(typeof v==='number')o.push(v);});else o.push(th(toNum(ev(a))));}return o;};
const lookup=(v,q,t)=>{let f=-1,k=0;for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++,k++){const x=get(c,r);if(x===null||isE(x)||rank(x)!==rank(v))continue;const o=order(x,v);if(t===0){if(o===0)return k;}else if(t===1?o<=0:o>=0)f=k;else return f;}return f;};
const agg=(a,m)=>{const x=nums(a);if(m===1&&!x.length)return DIV;let s=x.length&&m>1?x[0]:0;for(const y of x)s=m===2?Math.min(s,y):m===3?Math.max(s,y):s+y;return m===0?fin(s):m===1?fin(s/x.length):s;};
const side=(a,left)=>{const t=th(toText(ev(a[0])));const n=a.length===2?Math.trunc(th(toNum(ev(a[1])))):1;if(n<0)return VAL;return left?t.slice(0,n):n===0?'':t.slice(-n);};
const part=(a,k)=>{const n=Math.floor(th(toNum(ev(a[0]))));if(n<61||n>2958465)return NUM;const d=new Date((n-25569)*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k];};
const F={
SUM:(a)=>agg(a,0),AVERAGE:(a)=>agg(a,1),MIN:(a)=>agg(a,2),MAX:(a)=>agg(a,3),
COUNT:(a)=>{let n=0;for(const g of a){const q=rectOf(g);if(q)each(q,(v)=>{if(typeof v==='number')n++;});else{const v=ev(g);if(typeof v==='number')n++;else if(typeof v==='boolean'||(typeof v==='string'&&!isE(toNum(v))))n++;}}return n;},
IF:(a)=>{const c=th(toBool(ev(a[0])));return c?ev(a[1]):a.length===3?ev(a[2]):false;},
VLOOKUP:(a)=>{const v=th(ev(a[0]));if(v===null)return NA;const q=rectOf(a[1]);if(!q)return VAL;const col=Math.trunc(th(toNum(ev(a[2]))));const ap=a.length===4?th(toBool(ev(a[3]))):true;if(col<1)return VAL;if(col>q[2]-q[0]+1)return'#REF!';const k=lookup(v,[q[0],q[1],q[0],q[3]],ap?1:0);return k<0?NA:get(q[0]+col-1,q[1]+k);},
INDEX:(a)=>{const q=rectOf(a[0]);if(!q)return VAL;let row=Math.trunc(th(toNum(ev(a[1]))));let col=1;if(a.length===3)col=Math.trunc(th(toNum(ev(a[2]))));else if(q[1]===q[3]&&q[2]>q[0]){col=row;row=1;}if(row<1||col<1)return VAL;if(row>q[3]-q[1]+1||col>q[2]-q[0]+1)return'#REF!';return get(q[0]+col-1,q[1]+row-1);},
MATCH:(a)=>{const v=th(ev(a[0]));if(v===null)return NA;const q=rectOf(a[1]);if(!q)return VAL;let t=1;if(a.length===3)t=Math.sign(Math.trunc(th(toNum(ev(a[2])))));if(q[1]!==q[3]&&q[0]!==q[2])return NA;const k=lookup(v,q,t);return k<0?NA:k+1;},
CONCAT:(a)=>{let s='';for(const g of a){const q=rectOf(g);if(q)each(q,(v)=>{s+=th(toText(v));});else s+=th(toText(ev(g)));}return s;},
LEFT:(a)=>side(a,true),RIGHT:(a)=>side(a,false),
LEN:(a)=>th(toText(ev(a[0]))).length,
DATE:(a)=>{const p=[];for(const g of a)p.push(Math.trunc(th(toNum(ev(g)))));if(p[0]<1900||p[0]>9999)return NUM;const mo=p[0]*12+p[1]-1,yy=Math.floor(mo/12),s=Date.UTC(yy,mo-yy*12,1)/864e5+25569+p[2]-1;return s<61||s>2958465?NUM:s;},
YEAR:(a)=>part(a,0),MONTH:(a)=>part(a,1),DAY:(a)=>part(a,2)};
function ev(n){switch(n[0]){case'l':return n[1];case'g':return n[2]?get(n[1][0],n[1][1]):VAL;case'm':return'#NAME?';case'n':{const x=th(toNum(ev(n[1])));return x===0?0:-x;}case'p':return th(toNum(ev(n[1])))/100;case'f':return F[n[1]]?F[n[1]](n[2]):'#NAME?';default:return bin(n[1],ev(n[2]),ev(n[3]));}}
function bin(op,a,b){if(op==='&')return th(toText(a))+th(toText(b));if('=<>'.includes(op[0])){th(a);th(b);const o=order(a,b);return{'=':o===0,'<>':o!==0,'<':o<0,'>':o>0,'<=':o<=0,'>=':o>=0}[op];}const x=th(toNum(a)),y=th(toNum(b));if(op==='+')return fin(x+y);if(op==='-')return fin(x-y);if(op==='*')return fin(x*y);if(op==='/')return y===0?DIV:fin(x/y);if(x===0&&y===0)return NUM;if(x===0&&y<0)return DIV;const p=Math.pow(x,y);return Number.isNaN(p)?NUM:fin(p);}
const fmt=(v)=>isE(v)?v:typeof v==='boolean'?(v?'TRUE':'FALSE'):typeof v==='string'?JSON.stringify(v):v===null?'0':String(v);
return[...cells.values()].filter((x)=>x.f).map((x)=>x.ref+'\t'+fmt(get(x.c,x.r))+'\n').join('');
}
for(const id of fs.readdirSync(I).sort()){fs.mkdirSync(O+'/'+id,{recursive:true});fs.writeFileSync(O+'/'+id+'/values.txt',book(fs.readFileSync(I+'/'+id+'/workbook.txt','utf8')));}
