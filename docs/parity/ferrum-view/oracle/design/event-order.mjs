// The order in which Chromium gives the events that follow from a pointer's move and from a change of focus, which
// docs/parity/ferrum-view/design.md §9.7 has the core derive. Real input through the DevTools protocol.
//   node docs/parity/ferrum-view/oracle/design/event-order.mjs <an empty directory for the profile>
import {spawn} from 'node:child_process'
const page = `<!doctype html><body style="margin:0"><style>div{box-sizing:border-box}</style>
<div id=out style="width:300px;height:100px"><div id=a style="width:100px;height:100px;float:left"><button id=a1 style="width:50px;height:50px">a</button></div>
<div id=b style="width:100px;height:100px;float:left"><input id=b1 style="width:50px;height:50px"></div></div><script>
window.log=[];const names='mousemove mouseover mouseout mouseenter mouseleave mousedown mouseup click dblclick focus blur focusin focusout keydown keyup'.split(' ')
for(const id of ['out','a','a1','b','b1'])for(const n of names)document.getElementById(id).addEventListener(n,e=>{
 if(e.eventPhase==2||n=='mouseenter'||n=='mouseleave')log.push(n+' '+id+(e.relatedTarget?' <'+(e.relatedTarget.id||e.relatedTarget.nodeName)+'>':'')+(e.bubbles?'':' (no bubble)'))})
</script>`
const chrome = spawn('/usr/bin/chromium', ['--headless', '--no-sandbox', '--disable-gpu', '--remote-debugging-port=0', '--user-data-dir=' + process.argv[2], 'about:blank'])
const url = await new Promise(ok => { let s = ''; chrome.stderr.on('data', d => { s += d; const m = /ws:\/\/\S+/.exec(s); if (m) ok(m[0]) }) })
const ws = new WebSocket(url); await new Promise(ok => ws.onopen = ok)
let n = 0; const wait = {}
ws.onmessage = m => { const r = JSON.parse(m.data); if (r.id) wait[r.id](r.result ?? r.error) }
const send = (method, params = {}, sessionId) => new Promise(ok => { wait[++n] = ok; ws.send(JSON.stringify({id: n, method, params, sessionId})) })
const {targetId} = await send('Target.createTarget', {url: 'data:text/html;charset=utf-8,' + encodeURIComponent(page)})
const {sessionId} = await send('Target.attachToTarget', {targetId, flatten: true})
const s = (m, p) => send(m, p, sessionId)
await s('Emulation.setFocusEmulationEnabled', {enabled: true}); await new Promise(ok => setTimeout(ok, 500))
const mouse = (type, x, y, more = {}) => s('Input.dispatchMouseEvent', {type, x, y, ...more})
const read = async what => console.log(what + ':\n  ' + JSON.parse((await s('Runtime.evaluate', {expression: 'JSON.stringify(log.splice(0))'})).result.value).join('\n  '))
await mouse('mouseMoved', 25, 25); await read('pointer enters over #a1')
await mouse('mouseMoved', 125, 25); await read('pointer from #a1 to #b1')
await mouse('mouseMoved', 500, 400); await read('pointer leaves #out')
await s('Runtime.evaluate', {expression: 'a1.focus()'}); await read('focus to #a1')
await s('Runtime.evaluate', {expression: 'b1.focus()'}); await read('focus from #a1 to #b1')
await s('Runtime.evaluate', {expression: 'b1.blur()'}); await read('blur of #b1')
await mouse('mousePressed', 25, 25, {button: 'left', clickCount: 1}); await mouse('mouseReleased', 25, 25, {button: 'left', clickCount: 1}); await read('press and release on #a1')
await mouse('mousePressed', 25, 25, {button: 'left', clickCount: 2}); await mouse('mouseReleased', 25, 25, {button: 'left', clickCount: 2}); await read('second press and release on #a1')
ws.close(); chrome.kill()
