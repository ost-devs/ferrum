"""The four contract rows of `input` that Q201 changes (docs/decisions/ferrum-view.md "2026-12-30 · S5 call 8 (1)"), with
their `corrected` entries: contracts:input:3, 4, 37 and 41, counted among the chunk's rows in file order. Run once, by the
orchestrator (docs/parity/ferrum-view/plan.md, "Runs ordered", *Composition contracts*), from the repository root:
    python3 docs/parity/ferrum-view/oracle/q201/rows.py docs/parity/ferrum-view/raw/contracts.jsonl docs/parity/ferrum-view/raw/contracts.jsonl
A second run on its own output fails: the phrases it replaces are gone."""
import json,sys
p=sys.argv[1]
L=[json.loads(l) for l in open(p,encoding='utf-8') if l.strip()]
I=[i for i,x in enumerate(L) if x['chunk']=='input']
WHY='Q201: the units mirrors/cm6/view/src/input.ts:908 and :926 are DROP (docs/decisions/ferrum-view.md "2026-12-30 · S5 call 8 (1)")'
def edit(n,new,drop=()):
    x=L[I[n-1]]; was={k:x[k] for k in list(new)+list(drop) if k in x}
    for k,v in new.items(): x[k]=v
    for k in drop: x.pop(k,None)
    c=x.pop('corrected',[]); x['corrected']=c+[{'was':was,'fixtures':[],'why':WHY}]
def sub(n,f,*prs):
    s=L[I[n-1]][f]
    for a,b in prs:
        assert s.count(a)==1,(n,f,a,s.count(a)); s=s.replace(a,b)
    return s
U='mirrors/cm6/view/src/input.ts:'
q=sub(3,'question',("The key event's fields: keyCode, isComposing, and on iOS","The key event's fields: keyCode, and on iOS"))
q+=" The core does not read isComposing: the end of a composition by a key (input.ts:149) is not ported (contracts:input:41)."
edit(3,{'question':q,
 'logic':sub(3,'logic',("ends a composition whose key says isComposing false; ",""),("(view.InputState.keydown.B1-B4)","(view.InputState.keydown.B1, B3, B4)")),
 'fake':sub(3,'fake',("{keyCode, isComposing, key,","{keyCode, key,"))})
edit(4,{'units':[U+'230 InputState.ignoreDuringComposition'],
 'question':"Composition: the text-input protocol reports the start and the end of a composition (docs/parity/ferrum-view/design.md §4.1; cm6's EditContext handlers, domobserver.ts:656-668, contracts:input:28). InputState.ignoreDuringComposition asks of each event its type and whether the core made it itself (synthetic, input.ts:231). Its Safari branch (input.ts:239-242: the clock, within 100 ms of a compositionend) is not ported. The DOM path's composition observers (input.ts:908-949) and what they ask of the DOM observer are not ported (contracts:input:41).",
 'logic':"composing counts the composition's changes (-1 none, 0 started) and compositionFirstChange marks the first (view.EditContextManager.constructor.B9, B10, view.applyDOMChangeInner.B6); while composing is above 0, every key event the core did not make itself is ignored (view.InputState.ignoreDuringComposition.B1-B2); view.composing and view.compositionStarted read the counter (view.EditorView.composing.B1, view.EditorView.compositionStarted.B1).",
 'fake':"The scripted protocol of contracts:input:28 ({compositionstart}, {textupdate}, {compositionend}) and key events {type, synthetic}. No clock and no rectangle."},drop=('via',))
edit(37,{'logic':sub(37,'logic',("Key bookkeeping, tab-focus mode and the end of a composition by a key are","Key bookkeeping and tab-focus mode are"),("(view.InputState.keydown.B1-B4)","(view.InputState.keydown.B1, B3, B4)"))})
edit(41,{'units':[U+'143 InputState.keydown',U+'300 computeHandlers'],
 'question':"InputState.keydown calls compositionEnd at a key whose isComposing is false while a composition runs (input.ts:149), and computeHandlers puts the observers of compositionstart, compositionupdate and compositionend last among its table's observers (input.ts:320). Both units (input.ts:908, :926) are disposed DROP: they are the DOM path's, and cm6's EditContext path leaves them at once (input.ts:910, :928). At a start they delete a selection that spans lines; at an end they store composing, compositionFirstChange, the end time and the pending key and change, ask the DOM observer for its pending records (input.ts:932), and flush it at the next frame on Chrome for Android (input.ts:937), flush it in a microtask when records are pending (input.ts:940), or check the DOM composition after 50 ms (input.ts:944). Of the values they store, kept code reads composing and compositionFirstChange, which the core sets from the protocol's start and end (contracts:input:28), and compositionPendingChange (domchange.ts:241, :279), which stays false (docs/parity/ferrum-view/design.md §4.1); only code not ported reads the rest. An extension's own observers and handlers of the three types run from the protocol (raw/decisions.jsonl view.cm6.053.d2).",
 'logic':"None of its own: the composition state is contracts:input:4 and contracts:input:28.",
 'fake':"None: no kept code reads what these observers give.",
 'via':[U+'908 observers.compositionstart.observers.compositionupdate',U+'926 compositionEnd.observers.compositionend']})
open(sys.argv[2],'w',encoding='utf-8').write(''.join(json.dumps(x,ensure_ascii=False)+'\n' for x in L))
