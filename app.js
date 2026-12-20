import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';
const supabase=createClient('https://dahqhlvnhxsxydxpekax.supabase.co','sb_publishable_43SbqueivWx_9ipbjdFVdw_clb_1AgY');
const q=new URLSearchParams(location.search),room=q.get('room')||'DEMO',player=q.get('player')||'P-'+crypto.randomUUID().slice(0,6),name=q.get('name')||'Player',host=q.get('host')==='1',mode=q.get('mode')||'competitive';
const colors=[{name:'CYAN',hex:'#38d9ff'},{name:'PINK',hex:'#ff4fa3'},{name:'YELLOW',hex:'#ffd447'},{name:'PURPLE',hex:'#a78bfa'},{name:'GREEN',hex:'#5ce0a0'},{name:'ORANGE',hex:'#ff9855'}];
const $=id=>document.getElementById(id);let channel,score=0,time=30,running=false,target=null,roundTimer=null,scores={},round=0;
$('room').textContent=room;$('roomLabel').textContent='ROOM '+room+' · '+name;
function newRound(){target=colors[Math.floor(Math.random()*colors.length)];$('targetName').textContent=target.name;$('targetName').style.color=target.hex;const picks=[target,...colors.filter(c=>c!==target).sort(()=>Math.random()-.5).slice(0,3)].sort(()=>Math.random()-.5);$('tiles').innerHTML=picks.map(c=>`<button class="tile" aria-label="${c.name}" data-color="${c.name}" style="background:${c.hex}"></button>`).join('');document.querySelectorAll('.tile').forEach(b=>b.onclick=()=>{if(!running)return;if(b.dataset.color===target.name){score++;$('score').textContent=score;sendScore();$('message').textContent='Nice! +1 point';}else $('message').textContent='Not quite — try the next one!';newRound();});}
function renderScores(){$('scores').innerHTML=Object.entries(scores).sort((a,b)=>b[1]-a[1]).map(([n,s])=>`<span>${n}: ${s}</span>`).join('');}
async function sendScore(){scores[name]=score;renderScores();await channel.send({type:'broadcast',event:'score',payload:{player,name,score}});}
function startGame(){if(running)return;running=true;time=30;$('message').textContent='Go! Find the matching color.';newRound();$('timer').textContent=time;roundTimer=setInterval(()=>{time--;$('timer').textContent=time;if(time<=0)finish();},1000);}
function finish(){running=false;clearInterval(roundTimer);$('tiles').innerHTML='';$('targetName').textContent='ROUND OVER';$('message').textContent='Your score: '+score+' · '+(mode==='co-op'?'Team up next round!':'Great game!');sendScore();}
function launch(payload){if(payload?.player===player)return;startGame();}
channel=supabase.channel('cws-room:'+room,{config:{broadcast:{self:false},presence:{key:player}}});
channel.on('broadcast',{event:'start-color-dash'},({payload})=>launch(payload));
channel.on('broadcast',{event:'score'},({payload})=>{if(payload.player!==player){scores[payload.name]=payload.score;renderScores();}});
function updateLobbyMessage(){const people=Object.values(channel.presenceState()).flat();$('message').textContent=people.length+' players connected. '+(host?'You are host. Start when ready.':'Waiting for host…');}
channel.on('presence',{event:'sync'},updateLobbyMessage);
channel.on('presence',{event:'join'},updateLobbyMessage);
channel.on('presence',{event:'leave'},updateLobbyMessage);
$('startRoundBtn').hidden=!host;
$('startRoundBtn').addEventListener('click',async()=>{if(!host||!channel)return;const result=await channel.send({type:'broadcast',event:'start-color-dash',payload:{player}});if(result==='ok')startGame();else $('message').textContent='Could not start round. Please try again.';});
channel.subscribe(async status=>{if(status==='SUBSCRIBED'){try{await channel.track({player,name});updateLobbyMessage();}catch(err){$('message').textContent='Could not join the live room. Refresh and rejoin.';console.error(err);}}else if(status==='CHANNEL_ERROR'||status==='TIMED_OUT'){$('message').textContent='Multiplayer connection failed. Refresh and rejoin.';console.error('Color Dash channel:',status);}});