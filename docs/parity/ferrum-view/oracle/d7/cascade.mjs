// D7's selectors and cascade (design.md sections 5.3 and 5.4) against Chromium. A prototype of the selector language and of
// the order "importance, specificity, place" picks a declaration per element and property; the page picks its own through
// registered custom properties whose values name the rule. First over every theme of mirrors/cm6/*/src on trees built from
// their selectors, then over random selectors of the language on random trees. Prints, too, what order alone would give,
// and the browser facts section 5 rests on.
//   node docs/parity/ferrum-view/oracle/d7/cascade.mjs <specs.json of specs.cjs> <a directory for the page> [trees] [seed]
import fs from 'fs'
import {execFileSync} from 'child_process'
import path from 'path'
import {StyleModule} from '../../../../../mirrors/marijn/style-mod/src/style-mod.js'
const specs=JSON.parse(fs.readFileSync(process.argv[2],'utf8')), D=path.resolve(process.argv[3])
const obj=s=>{const o={};for(const [k,v] of s.o){o[k]=v&&v.o?obj(v):v&&v.expr?'0':v}return o}
const L={'&light':'.LL','&dark':'.DD'}
const build=(main,spec,scopes)=>new StyleModule(spec,main?{finish(sel){return /&/.test(sel)?sel.replace(/&\w*/,m=>m=='&'?main:scopes&&scopes[m]||(()=>{throw new RangeError(m)})()):main+' '+sel}}:undefined)
let mods=[]
for(const e of specs){ if(!e.spec)continue; const n=e.name
  if(n=='buildTheme') mods.unshift({src:e.file,m:build('.BB',obj(e.spec),L)})
  else if(n=='EditorView.baseTheme') mods.push({src:e.file,m:build('.BB',obj(e.spec),L)})
  else if(n=='EditorView.theme') mods.push({src:e.file,m:build('.TT',obj(e.spec)),late:1})
  else mods.push({src:e.file,m:build('',obj(e.spec))})}
mods=[...mods.filter(m=>!m.late),...mods.filter(m=>m.late)]
const rules=[]; for(const m of mods) for(const r of m.m.rules){ if(r[0]=='@'){continue} const i=r.indexOf(' {'); rules.push({sel:r.slice(0,i),decl:r.slice(i+2,-1).split(/;(?=\s|$)/).map(s=>s.trim()).filter(Boolean).map(d=>{const j=d.indexOf(':');return [d.slice(0,j),/!important/.test(d)]}),src:m.src})}
const page=`<!doctype html><meta charset=utf8><body><script>
window.onerror=(m,u,l,c,e)=>{document.body.innerHTML='';const pre=document.createElement('pre');pre.id='o';pre.textContent='ERROR '+m+' line '+l+' '+(e&&e.stack);document.body.append(pre)}
addEventListener('load',()=>{
const rules=${JSON.stringify(rules)};
const out=[]
// --- the language of design.md section 5
function parse(text){let i=0;const fail=m=>{throw new Error(m+' at '+i+' in '+text)}
 const ws=()=>{let s=i;while(/\\s/.test(text[i]||''))i++;return i>s}
 const ident=()=>{let s='';for(;i<text.length;){const c=text[i];if(c=='\\\\'){s+=text[i+1];i+=2}else if(/[-\\w]/.test(c)||c>'\\u007f'){s+=c;i++}else break}if(!s)fail('ident');return s}
 function compound(){const c={type:null,parts:[]};let any=false
  if(text[i]=='*'){i++;any=true}else if(/[-_a-zA-Z\\\\]/.test(text[i]||'')||text[i]>'\\u007f'){c.type=ident().toLowerCase();any=true}
  for(;;){const ch=text[i]
   if(ch=='.'){i++;c.parts.push({k:'class',v:ident()})}
   else if(ch=='['){i++;ws();const n=ident().toLowerCase();ws();let v=null;if(text[i]=='='){i++;ws();if(/["']/.test(text[i])){const q=text[i++];v='';while(text[i]!=q){if(i>=text.length)fail('str');v+=text[i++]}i++}else v=ident();ws()}if(text[i++]!=']')fail(']');c.parts.push({k:'attr',n,v})}
   else if(ch==':'){i++;let el=false;if(text[i]==':'){i++;el=true}const n=ident().toLowerCase()
     if(['before','after'].includes(n)||(el&&n=='selection')){c.pseudo=n}
     else if(el)fail('pseudo '+n)
     else if(['hover','active','focus','first-child','last-child'].includes(n))c.parts.push({k:'ps',n})
     else if(['not','is','nth-child'].includes(n)){if(text[i++]!='(')fail('(');if(n=='nth-child'){let a='';while(text[i]!=')')a+=text[i++];i++;c.parts.push({k:'nth',a:a.trim()})}else{const l=list(')');i++;c.parts.push({k:n,l})}}
     else fail('pseudo '+n)}
   else break;any=true}
  if(!any)fail('empty');return c}
 function complex(end){const s=[{c:compound()}];for(;;){const sp=ws();const ch=text[i];if(ch===undefined||ch==','||ch==end)return s;if(ch=='>'){i++;ws();s.push({comb:'>',c:compound()})}else if(sp)s.push({comb:' ',c:compound()});else fail('char '+ch)}}
 function list(end){const r=[];for(;;){ws();r.push(complex(end));ws();if(text[i]==','){i++;continue}if(text[i]===end||(end===undefined&&i>=text.length))return r;fail('end')}}
 return list(undefined)}
const add=(a,b)=>[a[0]+b[0],a[1]+b[1]],cmp=(a,b)=>a[0]-b[0]||a[1]-b[1]
const spec=s=>s.reduce((t,{c})=>{t=add(t,[0,c.type?1:0]);if(c.pseudo)t=add(t,[0,1]);for(const p of c.parts)t=add(t,p.l?p.l.map(spec).sort(cmp).pop():[1,0]);return t},[0,0])
function path(el){const p=[];for(;el;el=el.parentElement)p.unshift({name:el.localName,cls:el.className.split(' '),attr:Object.fromEntries([...el.attributes].map(a=>[a.name,a.value])),idx:el.parentElement?[...el.parentElement.children].indexOf(el)+1:1,n:el.parentElement?el.parentElement.children.length:1});return p}
function mc(c,p,i){const e=p[i];if(c.type&&c.type!=e.name)return false;return c.parts.every(q=>q.k=='class'?e.cls.includes(q.v):q.k=='attr'?q.n in e.attr&&(q.v===null||e.attr[q.n]===q.v):q.k=='is'?q.l.some(s=>ms(s,p,i)):q.k=='not'?!q.l.some(s=>ms(s,p,i)):q.k=='ps'?(q.n=='first-child'?e.idx==1:q.n=='last-child'?e.idx==e.n:false):nth(q.a,e.idx))}
function nth(t,i){t=t.toLowerCase().replace(/\\s/g,'');let a,b;if(t=='odd'){a=2;b=1}else if(t=='even'){a=2;b=0}else{const m=/^([-+]?\\d*)n([-+]\\d+)?$/.exec(t);if(m){a=m[1]==''||m[1]=='+'?1:m[1]=='-'?-1:+m[1];b=+(m[2]||0)}else{a=0;b=+t}}return a==0?i==b:(i-b)%a==0&&(i-b)/a>=0}
function ms(s,p,i,j=s.length-1){if(!mc(s[j].c,p,i))return false;if(!j)return true;if(s[j].comb=='>')return i>0&&ms(s,p,i-1,j-1);for(let k=i-1;k>=0;k--)if(ms(s,p,k,j-1))return true;return false}
// ---
const st=t=>t.replace(/:active|:focus/g,m=>'.__'+m.slice(1))
let bad=[];rules.forEach((r,n)=>{r.sel=st(r.sel);try{r.ast=parse(r.sel)}catch(e){bad.push(String(e))}})
const props=[...new Set(rules.flatMap(r=>r.decl.map(d=>d[0])))].filter(p=>!p.startsWith('--')),pid=p=>'--w-'+p
for(const p of props)CSS.registerProperty({name:pid(p),syntax:'*',inherits:false,initialValue:'none'})
const s=document.createElement('style');s.textContent=rules.map((r,n)=>r.sel+' {'+r.decl.filter(d=>!d[0].startsWith('--')).map(d=>pid(d[0])+': r'+n+(d[1]?' !important':'')).join(';')+'}').join('\\n');document.head.append(s)
let seed=${+(process.argv[5]||7)};const rnd=n=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return Math.floor(((t^t>>>14)>>>0)/4294967296*n)}
const pool=[];for(const r of rules)if(r.ast)for(const sel of r.ast)pool.push(sel)
function mk(c){const e=document.createElement(c.type||'div');for(const p of c.parts){if(p.k=='class')e.classList.add(p.v);if(p.k=='attr')e.setAttribute(p.n,p.v||'')}return e}
const els=[]
for(let t=0;t<${process.argv[4]||400};t++){const root=document.createElement('div');root.className='BB '+(rnd(2)?'LL':'DD')+' TT'+(rnd(2)?' cm-focused':'')+['',' cm-merge-a',' cm-merge-b'][rnd(3)];document.body.append(root);let at=root
 for(let d=0,n=1+rnd(2);d<n;d++){const sel=pool[rnd(pool.length)];for(const {c} of sel){if(c.parts.some(p=>p.k=='class'&&/^(BB|LL|DD|TT)$/.test(p.v)))continue;if(rnd(4)==0)at.append(document.createElement('div'));const e=mk(c);if(rnd(3)==0){const o=pool[rnd(pool.length)];for(const p of o[o.length-1].c.parts)if(p.k=='class'&&!/^(BB|LL|DD|TT)$/.test(p.v))e.classList.add(p.v)}at.append(e);at=e;els.push(e)}}}
let n=0,diff=0,orderOnly=0,ex=[],exo={},multi=0
for(const e of els)for(const pseudo of [null,'before','after','selection']){const p=path(e);const cs=getComputedStyle(e,pseudo&&'::'+pseudo);if(pseudo=='selection')continue
 const win={},ord={},cnt={};rules.forEach((r,k)=>{if(!r.ast)return;let best=null;for(const sel of r.ast){if((sel[sel.length-1].c.pseudo||null)!==pseudo)continue;if(ms(sel,p,p.length-1)){const q=spec(sel);if(!best||cmp(q,best)>0)best=q}}if(!best)return
  for(const [d,imp] of r.decl){if(d.startsWith('--'))continue;cnt[d]=(cnt[d]||0)+1;const w=win[d];if(!w||(imp-w.imp||cmp(best,w.q)||1)>0)win[d]={k,q:best,imp};const o=ord[d];if(!o||imp>=o.imp)ord[d]={k,imp}}})
 for(const d of props){const truth=cs.getPropertyValue(pid(d)).trim();const mine=win[d]?'r'+win[d].k:'none';if(truth==''||truth=='none'&&mine=='none')continue;n++;if(cnt[d]>1)multi++;if(truth!=mine){diff++;if(ex.length<5)ex.push([d,truth,mine,e.outerHTML.slice(0,100),pseudo])}
  const o=ord[d]?'r'+ord[d].k:'none';if(truth!=o){orderOnly++;const key=(truth=='none'?'none':rules[+truth.slice(1)].sel)+' BEATS '+(ord[d]?rules[ord[d].k].sel:'none')+' on '+d;exo[key]=(exo[key]||0)+1}}}
out.push('rules '+rules.length+', selectors not accepted: '+JSON.stringify(bad),'elements '+els.length+', values with a declaration '+n+' (two or more rules: '+multi+'), differing from Chromium: '+diff+' '+JSON.stringify(ex),'order alone differs: '+orderOnly,...Object.entries(exo).sort((a,b)=>b[1]-a[1]).slice(0,12).map(x=>'   '+x[1]+' '+x[0]))
// random selectors of the language over random trees
{const R=[],P=['fa','fb','fc','fd'];for(const p of P)CSS.registerProperty({name:'--'+p,syntax:'*',inherits:false,initialValue:'none'})
 const pick=a=>a[rnd(a.length)],T=['div','em','section'],simple=d=>pick([()=>'.'+pick(['a','b','C','é','x\\\\.y']),()=>'.'+pick(['a','b','c']),()=>'['+pick(['t','T','name'])+']',()=>'[t='+pick(['v','w','"v w"',"'v'"])+']',()=>':'+pick(['first-child','last-child']),()=>':nth-child('+pick(['odd','even','2','3','2n+1','-n+2','n','3n - 1','n+2'])+')',()=>d?'.a':':not('+lst(1)+')',()=>d?'.b':':is('+lst(1)+')'])()
 function comp(d){let r=rnd(4)==0?pick([...T,'*','DIV']):'';for(let k=0,n=rnd(3)+(r?0:1);k<n;k++)r+=simple(d);return r}
 function cplx(d){let r=comp(d);for(let k=rnd(3);k>0;k--)r+=pick([' ',' > ','>'])+comp(d);return r}
 function lst(d){let r=cplx(d);while(rnd(3)==0)r+=pick([',',' , '])+cplx(d);return r}
 for(let k=0;k<600;k++){const t=lst(0)+(rnd(6)==0?pick([':before','::before',':after','::after']):'');R.push({t,ast:parse(t),decl:P.filter(()=>rnd(2)).map(p=>[p,rnd(6)==0])})}
 const f=document.createElement('style');f.textContent=R.map((r,k)=>r.t+' {'+r.decl.map(([p,i])=>'--'+p+': f'+k+(i?' !important':'')).join(';')+'}').join('\\n')+'\\n*::before,*::after{content:"x"}';document.head.append(f)
 const host=document.createElement('div');document.body.append(host);const E=[];
 const grow=(at,d)=>{for(let k=0,n=1+rnd(4);k<n;k++){const e=document.createElement(pick(T));for(const c of ['a','b','c','C','é','x.y'])if(rnd(4)==0)e.classList.add(c);if(rnd(3)==0)e.setAttribute('t',pick(['v','w','v w','V']));if(rnd(5)==0)e.setAttribute('name','');at.append(e);E.push(e);if(d)grow(e,d-1)}}
 for(let k=0;k<12;k++)grow(host,3)
 let n=0,bad=0,multi=0,ord=0,ex=[];for(const e of E)for(const ps of [null,'before','after']){const p=path(e),cs=getComputedStyle(e,ps&&'::'+ps),w={},o={},c={}
  R.forEach((r,k)=>{let b=null;for(const s of r.ast){if((s[s.length-1].c.pseudo||null)!==ps)continue;if(ms(s,p,p.length-1)){const q=spec(s);if(!b||cmp(q,b)>0)b=q}}if(b)for(const [d,i] of r.decl){c[d]=(c[d]||0)+1;const x=w[d];if(!x||(i-x.i||cmp(b,x.q)||1)>0)w[d]={k,q:b,i};if(!o[d]||i>=o[d].i)o[d]={k,i}}})
  for(const d of P){const t=cs.getPropertyValue('--'+d).trim(),m=w[d]?'f'+w[d].k:'none';if(t=='none'&&m=='none')continue;n++;if(c[d]>1)multi++;if(t!=(o[d]?'f'+o[d].k:'none'))ord++;if(t!=m){bad++;if(ex.length<4)ex.push([t,m,R[+t.slice(1)]?.t,R[+m.slice(1)]?.t,e.outerHTML.slice(0,80),ps])}}}
 out.push('random selectors: '+R.length+' rules, '+E.length+' elements, '+n+' values with a declaration ('+multi+' with two or more), differing from Chromium: '+bad+' '+JSON.stringify(ex)+'; order alone differs: '+ord)}
// facts
const f=document.createElement('style');f.textContent='@media all {color: red;}\\n@media all {.q1 {left: 1px}}\\n.q2, .q3:has2(x) {left: 2px}\\n.q4 & {left: 3px}\\n.q5, \\'a\\' .q6 {left: 4px}\\n.q7:is(.q7, :has2(x)) {left:5px}';document.head.append(f)
out.push('sheet kept: '+[...f.sheet.cssRules].map(r=>r.cssText.replace(/\\s+/g,' ')).join(' | '),'body color '+getComputedStyle(document.body).color)
for(const t of ['strong','b','em','i','u','ins','s','del','strike','code','kbd','samp','tt','small','big','sub','sup','mark','a','cite','var','dfn','q','abbr','span']){const h=document.createElement('div');h.style.fontSize='100px';h.innerHTML='<'+t+'>x</'+t+'>';document.body.append(h);const c=getComputedStyle(h.firstChild);out.push(t+': weight '+c.fontWeight+' style '+c.fontStyle+' deco '+c.textDecorationLine+' family '+c.fontFamily+' size '+c.fontSize+' valign '+c.verticalAlign+' color '+c.color+' bg '+c.backgroundColor)}
for(const t of ['div','section','article','aside','header','footer','nav','main','x']){const h=document.createElement(t);h.textContent='x';document.body.append(h);const c=getComputedStyle(h);out.push(t+': display '+c.display+' margin '+c.margin+' padding '+c.padding)}
const nb=document.createElement('div');nb.innerHTML='<b><b>x</b></b><code><code>x</code></code>';document.body.append(nb);out.push('b b '+getComputedStyle(nb.querySelector('b b')).fontWeight,'code code '+getComputedStyle(nb.querySelector('code code')).fontSize)
for(const d of ['rtl','ltr','auto','RTL','x']){const h=document.createElement('div');h.innerHTML='<span dir='+d+'>\\u05d0</span>';document.body.append(h);const c=getComputedStyle(h.firstChild);out.push('dir='+d+' direction '+c.direction+' unicode-bidi '+c.unicodeBidi)}
document.body.innerHTML='';const pre=document.createElement('pre');pre.id='o';pre.textContent=out.join('\\n');document.body.append(pre)})
</script>`
fs.writeFileSync(D+'/cascade.html',page)
const r=execFileSync('/usr/bin/chromium',['--headless','--no-sandbox','--disable-gpu','--virtual-time-budget=60000','--dump-dom','file://'+D+'/cascade.html'],{maxBuffer:1e8,stdio:['ignore','pipe','ignore']}).toString()
console.log(r.replace(/^[\s\S]*<pre id="o">/,'').replace(/<\/pre>[\s\S]*/,'').replace(/&gt;/g,'>').replace(/&amp;/g,'&').replace(/&lt;/g,'<'))
