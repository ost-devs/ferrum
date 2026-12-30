// D7's evidence (design.md section 5): every theme, baseTheme, StyleModule and HighlightStyle spec of mirrors/cm6/*/src,
// read from the TypeScript syntax tree. Prints the sites, the properties with their values, the selectors and the
// at-rules, and writes the specs as JSON for coverage.py and cascade.mjs.
//   node docs/parity/ferrum-view/oracle/d7/specs.cjs <out.json>
const fs=require('fs'),path=require('path'),REPO=path.resolve(__dirname,'../../../../..')
const ts=require(REPO+'/.harness/view/node_modules/typescript')
const root=REPO+'/mirrors/cm6'
const out=[]
function strOf(n,sf,env){ if(!n) return null
  if(ts.isStringLiteralLike(n)) return n.text
  if(ts.isNumericLiteral(n)) return +n.text
  if(n.kind==ts.SyntaxKind.NullKeyword) return null
  if(ts.isObjectLiteralExpression(n)){const o=[];for(const p of n.properties){ if(!p.name){let e=p.expression;while(ts.isParenthesizedExpression(e))e=e.expression;if(ts.isConditionalExpression(e))e=e.whenTrue;const x=strOf(e,sf,env);if(x&&x.o)o.push(...x.o);else throw new Error('spread '+p.getText(sf));continue}
     const k=ts.isComputedPropertyName(p.name)?'['+p.name.expression.getText(sf)+']':(p.name.text!==undefined?p.name.text:p.name.getText(sf)); o.push([k,strOf(p.initializer||p.name,sf,env)])} return {o}}
  if(ts.isIdentifier(n)&&env[n.text]!==undefined) return env[n.text]
  return {expr:n.getText(sf)}}
for(const pkg of fs.readdirSync(root)){const d=path.join(root,pkg,'src'); if(!fs.existsSync(d))continue
 for(const f of fs.readdirSync(d,{recursive:true})){ if(!/\.ts$/.test(f))continue
  const file=path.join(d,f),sf=ts.createSourceFile(file,fs.readFileSync(file,'utf8'),ts.ScriptTarget.Latest,true),env={}
  const v=n=>{ if(ts.isVariableDeclaration(n)&&ts.isIdentifier(n.name)&&n.initializer&&ts.isStringLiteralLike(n.initializer)) env[n.name.text]=n.initializer.text
   let args=null,name=null
   if(ts.isCallExpression(n)||ts.isNewExpression(n)){name=n.expression.getText(sf)
     if(/(^|\.)(theme|baseTheme|buildTheme|StyleModule)$/.test(name)&&!/^this/.test(name)) args=n.arguments}
   if(args) for(const a of args) if(ts.isObjectLiteralExpression(a)&&a.properties.length&&!/^(finish|dark)$/.test((a.properties[0].name||{}).text||'')) out.push({file:path.relative(REPO,file),line:sf.getLineAndCharacterOfPosition(n.getStart(sf)).line+1,name,spec:strOf(a,sf,env)})
   if(args&&!args.some(a=>ts.isObjectLiteralExpression(a))) out.push({file:path.relative(REPO,file),line:sf.getLineAndCharacterOfPosition(n.getStart(sf)).line+1,name,nonliteral:n.getText(sf).slice(0,200)})
   if(ts.isCallExpression(n)&&n.expression.getText(sf)=='HighlightStyle.define') out.push({file:path.relative(REPO,file),line:sf.getLineAndCharacterOfPosition(n.getStart(sf)).line+1,name:'HighlightStyle.define',list:n.arguments[0].elements.map(e=>strOf(e,sf,env))})
   ts.forEachChild(n,v)}
  v(sf)}}
fs.writeFileSync(process.argv[2],JSON.stringify(out,null,1))
const props={},sels={},ats={}
function split(s){return s}
function walk(o,ctx,site){for(const [k,x] of o.o){ if(x&&x.o){ (k[0]=='@'?ats:sels)[ctx+' '+k]=(((k[0]=='@'?ats:sels)[ctx+' '+k])||[]).concat(site); walk(x,(ctx+' › '+k),site)} else {(props[k]=props[k]||new Map); const val=x&&x.expr?'EXPR '+x.expr:JSON.stringify(x); props[k].set(val,(props[k].get(val)||new Set).add(site))}}}
for(const e of out){ const site=e.file.replace('mirrors/cm6/','').replace('/src','')+':'+e.line
 if(e.spec) walk(e.spec,'',site); if(e.list) for(const i of e.list) walk({o:i.o.filter(p=>p[0]!='tag')},'HL',site); if(e.nonliteral) console.log('NONLIT',site,e.name,e.nonliteral)}
console.log('SITES'); for(const e of out) console.log(' ',e.file+':'+e.line,e.name)
console.log('\nPROPS',Object.keys(props).length); for(const k of Object.keys(props).sort()) console.log(k,'=',[...props[k].keys()].join(' | '))
console.log('\nSELECTORS',Object.keys(sels).length); for(const k in sels) console.log(k,'   ['+[...new Set(sels[k])].join(',')+']')
console.log('\nATS'); for(const k in ats) console.log(k,ats[k].join())
