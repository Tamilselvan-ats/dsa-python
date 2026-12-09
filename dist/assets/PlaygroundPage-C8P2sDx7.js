import{c as d,u as f,r as s,j as e}from"./index-63sXJa9A.js";import{P as y}from"./PythonRunnerPanel-BPjKvGRX.js";import{L as g,G as v,B as j,O as k,C as N,R as S,b as C}from"./OopDesignLab-D-LUhrD1.js";import"./pythonRunner-C212ykin.js";import"./trash-2-BcYgNG3_.js";import"./circle-alert-DWDvS8aF.js";/**
 * @license lucide-react v0.475.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const w=[["path",{d:"m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z",key:"1fy3hk"}],["line",{x1:"12",x2:"12",y1:"7",y2:"13",key:"1cppfj"}],["line",{x1:"15",x2:"9",y1:"10",y2:"10",key:"1gty7f"}]],z=d("BookmarkPlus",w);/**
 * @license lucide-react v0.475.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const P=[["rect",{width:"16",height:"16",x:"4",y:"4",rx:"2",key:"14l7u7"}],["rect",{width:"6",height:"6",x:"9",y:"9",rx:"1",key:"5aljv4"}],["path",{d:"M15 2v2",key:"13l42r"}],["path",{d:"M15 20v2",key:"15mkzm"}],["path",{d:"M2 15h2",key:"1gxd5l"}],["path",{d:"M2 9h2",key:"1bbxkp"}],["path",{d:"M20 15h2",key:"19e6y8"}],["path",{d:"M20 9h2",key:"19tzq7"}],["path",{d:"M9 2v2",key:"165o2o"}],["path",{d:"M9 20v2",key:"i2bqo8"}]],q=d("Cpu",P),n=[{id:"aliasing",label:"Aliasing Check (Ch 1.1)",code:`a = [1, 2, 3]
b = a
b.append(4)
print(a)
`},{id:"bfs",label:"Grid BFS (Ch 6.7)",code:`from collections import deque

def shortest_path(grid, start, goal):
    rows, cols = len(grid), len(grid[0])
    q = deque([(start[0], start[1], 0)])
    seen = {start}
    while q:
        r, c, d = q.popleft()
        if (r, c) == goal:
            return d
        for dr, dc in ((1,0), (-1,0), (0,1), (0,-1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] != '#' and (nr, nc) not in seen:
                seen.add((nr, nc))
                q.append((nr, nc, d + 1))
    return -1

maze = ["..#.", "..#.", "....", "#.#."]
print("Shortest steps:", shortest_path(maze, (0, 0), (0, 3)))
`},{id:"heap-tie",label:"Heap Tie-Breaker (Ch 6.8)",code:`import heapq, itertools

class Node:
    def __init__(self, val):
        self.val = val

counter = itertools.count()
h = []
heapq.heappush(h, (5, next(counter), Node(1)))
heapq.heappush(h, (5, next(counter), Node(2)))
print("Popped node val:", heapq.heappop(h)[2].val)
`},{id:"stdin-demo",label:"Fast stdin Demo (Ch 8.3)",code:`import sys
data = sys.stdin.read().split()
if data:
    nums = list(map(int, data))
    print("Read ints:", nums, "Sum:", sum(nums))
else:
    print("Open stdin above and enter e.g. '10 20 30'")
`},{id:"infinite-loop",label:"Infinite Loop Timeout Test",code:`# Test worker termination on infinite loops:
while True:
    pass
`}],D=()=>{const{saveNote:p}=f(),[o,i]=s.useState(n[0].code),[r,l]=s.useState(""),[h,c]=s.useState(!1),[a,x]=s.useState("refs"),m=()=>{const t=r.trim()||`Snippet (${new Date().toLocaleTimeString()})`;p({targetType:"snippet",targetId:`snip-${Date.now()}`,title:t,content:"Saved from Python Playground",codeSnippet:o}),l(""),c(!0),setTimeout(()=>c(!1),2e3)};return e.jsxs("div",{className:"space-y-6",children:[e.jsxs("div",{className:"flex flex-wrap items-center justify-between gap-4",children:[e.jsxs("div",{children:[e.jsx("h1",{className:"text-2xl font-bold text-zinc-100",children:"Python Playground & Visualizer"}),e.jsx("p",{className:"text-sm text-zinc-400",children:"Execute Python 3.12 safely in a dedicated Pyodide Web Worker and step through visualizers"})]}),e.jsxs("div",{className:"flex flex-wrap items-center gap-2",children:[e.jsx("input",{type:"text",value:r,onChange:t=>l(t.target.value),placeholder:"Snippet title...","aria-label":"Snippet title",className:"rounded-lg border border-charcoal-600 bg-charcoal-900 px-3 py-1.5 text-xs text-zinc-100 focus:border-amberlab-400 focus:outline-none"}),e.jsxs("button",{type:"button",onClick:m,className:"inline-flex items-center gap-1.5 rounded-lg border border-charcoal-600 bg-charcoal-850 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:border-amberlab-400",children:[e.jsx(z,{className:"h-3.5 w-3.5 text-amberlab-400"}),e.jsx("span",{children:h?"Saved!":"Save Snippet"})]})]})]}),e.jsxs("div",{className:"flex flex-wrap items-center gap-2",children:[e.jsx("span",{className:"text-xs font-semibold text-zinc-400",children:"Presets:"}),n.map(t=>e.jsx("button",{type:"button",onClick:()=>i(t.code),className:"rounded-md border border-charcoal-700 bg-charcoal-900 px-2.5 py-1 text-xs text-zinc-300 hover:border-amberlab-400/60 hover:text-amberlab-300",children:t.label},t.id))]}),e.jsx(y,{initialCode:o,starterCode:n[0].code,onCodeChange:i,minHeight:"260px",showStdinByDefault:!1}),e.jsxs("div",{className:"space-y-3 pt-2",children:[e.jsxs("div",{className:"flex flex-wrap items-center justify-between gap-2",children:[e.jsx("h2",{className:"text-base font-bold text-zinc-100",children:"Interactive State Visualizers"}),e.jsx("div",{className:"flex flex-wrap gap-1.5",children:[{id:"refs",label:"References & Copying",icon:q},{id:"collections",label:"Collections Lab",icon:g},{id:"recursion",label:"Recursion & Backtracking",icon:v},{id:"oop",label:"OOP Design Lab",icon:j}].map(({id:t,label:b,icon:u})=>e.jsxs("button",{type:"button",onClick:()=>x(t),className:`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium ${a===t?"bg-amberlab-400 text-charcoal-950 font-bold":"border border-charcoal-700 bg-charcoal-900 text-zinc-300 hover:bg-charcoal-800"}`,children:[e.jsx(u,{className:"h-3.5 w-3.5"}),e.jsx("span",{children:b})]},t))})]}),a==="refs"&&e.jsx(k,{kind:"object-references"}),a==="collections"&&e.jsx(N,{}),a==="recursion"&&e.jsx(S,{}),a==="oop"&&e.jsx(C,{})]})]})};export{D as PlaygroundPage};
