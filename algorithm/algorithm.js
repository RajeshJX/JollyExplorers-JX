(()=>{'use strict';
const $=s=>document.querySelector(s);
const catalogue=[
['ALG-001','Draw by Instructions','✏️','Follow a sequence of commands to draw a picture on a grid.','AVAILABLE'],
['ALG-002','Find the Correct Path','🤖','Guide a robot through a maze and around obstacles.','COMING NEXT'],
['ALG-003','Repeat the Pattern','🔁','Discover repeated steps and build your first loops.','PLANNED'],
['ALG-004','Make Decisions','🚦','Help a character choose what to do when something changes.','PLANNED'],
['ALG-005','Find and Fix the Mistake','🛠️','Debug a set of instructions and make it work.','PLANNED'],
['ALG-006','Pixel Art Algorithms','🎨','Use grid positions and instructions to create pixel pictures.','PLANNED'],
['ALG-007','Build Your Own Algorithm','🧠','Design a challenge, write the steps and test your idea.','PLANNED']
];
const presets={
young:{size:5,start:[1,3],path:['right','right','up','up'],hint:'Start by moving right two squares. Then move up two squares.',concept:'A sequence means doing steps in the correct order.'},
builder:{size:7,start:[1,5],path:['right','right','up','up','right','right','down','down'],hint:'Try two steps right, two steps up, two steps right, then two steps down.',concept:'An algorithm is a clear set of steps. The order changes the result.'},
inventor:{size:9,start:[1,7],path:['right','right','right','up','up','right','up','up','left','left','down','down'],hint:'Break the route into small sections. Check each turn before adding the next commands.',concept:'Plan, execute, observe and debug. Coordinates describe a position on the grid.'}
};
let age='builder',mode='learn',challenge=0,commands=[],position=[],running=false;
const names={up:'⬆️ Up',down:'⬇️ Down',left:'⬅️ Left',right:'➡️ Right'};
function config(){return presets[age]}
function pathFor(p){let [x,y]=p.start,points=[[x,y]];p.path.forEach(d=>{if(d==='up')y--;if(d==='down')y++;if(d==='left')x--;if(d==='right')x++;points.push([x,y])});return points}
function target(){return config().path}
function draw(){const p=config(),n=p.size,points=position.length?position:[[...p.start]],visited=new Set(points.map(q=>q.join(','))),end=pathFor(p).at(-1);$('#grid').style.setProperty('--size',n);$('#grid').innerHTML=Array.from({length:n*n},(_,i)=>{let x=i%n,y=Math.floor(i/n),key=x+','+y,isStart=x===p.start[0]&&y===p.start[1],isRobot=points.at(-1)[0]===x&&points.at(-1)[1]===y,isTarget=x===end[0]&&y===end[1],isVisited=visited.has(key);return '<div class="cell '+(isVisited?'path ':'')+(isRobot?'robot ':'')+(isTarget?'target ':'')+'">'+(isRobot?'🤖':isStart?'S':isTarget?'⭐':isVisited?'•':'')+'</div>'}).join('');$('#step-count').textContent=commands.length+' steps'}
function renderSequence(){const box=$('#sequence');box.innerHTML=commands.length?commands.map((c,i)=>'<span class="step">'+(i+1)+'. '+names[c]+'</span>').join(''):'<span class="empty">Your steps will appear here.</span>'}
function move(point,d){let [x,y]=point;if(d==='up')y--;if(d==='down')y++;if(d==='left')x--;if(d==='right')x++;return [x,y]}
function resetPath(){position=[[...config().start]];draw()}
function add(d){if(running||commands.length>=30)return;commands.push(d);renderSequence();$('#status').textContent='Step added. What should happen next?'}
function undo(){if(running||!commands.length)return;commands.pop();renderSequence();$('#status').textContent='Last instruction removed. You can change your plan.';resetPath()}
function reset(){if(running)return;commands=[];renderSequence();resetPath();$('#status').textContent='Grid reset. Build a new instruction sequence.'}
async function run(){if(running||!commands.length)return;running=true;$('#run').disabled=true;position=[[...config().start]];draw();for(let i=0;i<commands.length;i++){await new Promise(r=>setTimeout(r,age==='young'?550:380));let next=move(position.at(-1),commands[i]),n=config().size;if(next[0]<0||next[1]<0||next[0]>=n||next[1]>=n){$('#status').textContent='Oops! The robot reached the edge. Undo a step and try again.';running=false;$('#run').disabled=false;draw();return}position.push(next);draw()}const expected=target(),same=commands.length===expected.length&&commands.every((c,i)=>c===expected[i]);if(same){$('#status').textContent='🎉 Wonderful! Your instructions drew the correct path. You made an algorithm!';$('#status').classList.add('success')}else{$('#status').textContent='Good try! Compare your path with the goal. Use Undo or Hint to improve it.';$('#status').classList.remove('success')}running=false;$('#run').disabled=false}
function hint(){const p=config();$('#status').textContent=mode==='learn'?p.hint:'Hint: '+p.hint}
function next(){if(running)return;const order=['young','builder','inventor'];age=order[(order.indexOf(age)+1)%order.length];$('#age').value=age;commands=[];renderSequence();resetPath();$('#concept').textContent=config().concept;$('#mission').textContent=age==='young'?'Follow the short path. Add one arrow for each square.':age==='builder'?'Build the route in the right order to reach the star.':'Plan the full route. Break it into sections and test your sequence.';$('#status').textContent='New level loaded. Build your instruction sequence.'}
function open(){ $('#modal').hidden=false;commands=[];position=[];renderSequence();resetPath();$('#concept').textContent=config().concept;$('#mission').textContent=age==='young'?'Follow the short path. Add one arrow for each square.':age==='builder'?'Build the route in the right order to reach the star.':'Plan the full route. Break it into sections and test your sequence.';$('#status').textContent='Add commands to begin.';$('#close').focus()}
function close(){if(running)return;$('#modal').hidden=true}
$('#start').addEventListener('click',open);$('#close').addEventListener('click',close);$('#modal').addEventListener('click',e=>{if(e.target===$('#modal'))close()});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#modal').hidden)close()});
document.querySelectorAll('[data-command]').forEach(b=>b.addEventListener('click',()=>add(b.dataset.command)));
$('#undo').addEventListener('click',undo);$('#reset').addEventListener('click',reset);$('#run').addEventListener('click',run);$('#hint').addEventListener('click',hint);$('#next').addEventListener('click',next);
$('#age').addEventListener('change',e=>{if(running)return;age=e.target.value;commands=[];renderSequence();resetPath();$('#concept').textContent=config().concept;$('#status').textContent='Level changed. Start planning your route.'});
$('#mode').addEventListener('change',e=>{mode=e.target.value;$('#status').textContent=mode==='learn'?'Learn mode: use the hint and follow the steps.':mode==='practice'?'Practice mode: try, test and improve your path.':'Challenge mode: plan first, then run your instructions.'});
$('#catalogue').innerHTML=catalogue.map((c,i)=>'<article class="catalogue-card"><span class="emoji">'+c[2]+'</span><h3>'+c[0]+' · '+c[1]+'</h3><p>'+c[3]+'</p><small>'+(i===0?'INTERACTIVE PROJECT':c[4])+'</small></article>').join('');
})();
