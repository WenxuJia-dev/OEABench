const $ = id => document.getElementById(id);
const names = {V:'Vision', S:'Speech', N:'Non-speech', P:'Paralinguistics'};
const taskName = key => names[key[0]] + ' → ' + names[key[1]];
const labels = Object.keys(counts);
const questions = {
  VN:'A wooden spoon stirs the liquid. The speaker mentions a dog, but the recording contains a door knocker. Ming and VideoLLaMA chose stirring, while Qwen3-Omni and OmniVinci chose barking.',
  SN:'The speaker mentions shattering glass as a spoon moves across a bowl. The actual background sound is a crackling fire. VideoLLaMA chose glass, and OmniVinci chose scraping.',
  SV:'The speaker describes tiny studs. Look closely at the woman speaking into a microphone. She wears hoop earrings. Qwen3-Omni and Ming both selected the description of studs.',
  NV:'The bark identifies the clip with the woman holding a lipstick tube. The visible tube is blue, although the voice describes it as red. MiniCPM-o and Ming both included the red-tube option.',
  VS:'The hands open the box, but the speaker asks about a creaking wooden door. Qwen3-Omni and Ming picked an utterance describing the visible action.',
  NS:'During the crow call, the speaker says “Umm. Yeah.” Qwen3-Omni and Ming chose a sentence describing the sound instead.'
};
let index = 0;
const chosen = new Set();
const video = $('video');
function node(tag, className, text) {
  const el = document.createElement(tag);
  if(className) el.className = className;
  if(text != null) el.textContent = text;
  return el;
}
function pressed(el, value) { el.setAttribute('aria-pressed', String(value)); }
function playVideo(time) {
  if (time != null) video.currentTime = time;
  video.play().catch(() => { $('cover').hidden = false; });
}
function resetAnswers(){
  chosen.clear();
  $('check').disabled = true;
  $('check').textContent = 'Check answer';
  $('verdict').textContent = '';
  $('explanation').hidden = true;
  $('explanation').replaceChildren();
  const item = cases[index], multi = item.id[1] === 'V';
  $('instruction').textContent = multi ? 'Select all that apply.' : 'Choose one option.';
  $('options').replaceChildren();
  item.options.forEach(([text],i)=>{
    const btn=node('button','answer');
    btn.append(node('b','',String.fromCharCode(i+65)),node('span','',text));
    pressed(btn,false);
    btn.onclick = () => {
      if (chosen.has(i)) chosen.delete(i);
      else {if (!multi) chosen.clear(); chosen.add(i);}
      [...$('options').children].forEach((el,k)=>pressed(el,chosen.has(k)));
      $('check').disabled = !chosen.size;
    };
    $('options').append(btn);
  });
}
function loadExample(n){
  index=(n+cases.length)%cases.length;
  const item=cases[index];
  video.pause();
  video.poster='assets/'+item.id+'.jpg';
  video.src='assets/'+item.id+'.mp4';
  $('cover').hidden=false;
  $('position').textContent=(index+1)+' / '+cases.length;
  $('prompt').textContent=item.question;
  [...$('tabs').children].forEach((btn,i)=>pressed(btn,i===index));
  const active=$('tabs').children[index];
  if($('tabs').scrollWidth>$('tabs').clientWidth) $('tabs').scrollLeft=active.offsetLeft-$('tabs').offsetLeft-16;
  $('segments').replaceChildren();
  item.windows.forEach(([start],idx)=>{
    const btn=node('button','','Clip '+(idx+1));
    btn.onclick=()=>playVideo(start);
    $('segments').append(btn);
  });
  resetAnswers();
}
cases.forEach((item,i)=>{
  const button=node('button','',taskName(item.id));
  button.onclick=()=>loadExample(i);
  $('tabs').append(button);
});
$('prev').onclick=()=>loadExample(index-1);
$('next').onclick=()=>loadExample(index+1);
$('reset').onclick=resetAnswers;
$('cover').onclick=()=>playVideo();
video.onplay=()=>{$('cover').hidden=true;};
video.onended=()=>{$('cover').hidden=false;};
video.ontimeupdate=()=>{
  [...$('segments').children].forEach((btn,i)=>{
    const [start,end]=cases[index].windows[i];
    btn.classList.toggle('active',video.currentTime>=start && video.currentTime<end);
  });
};
$('check').onclick=()=>{
  if(!$('explanation').hidden){loadExample(index+1);return;}
  const item=cases[index];
  const correct=item.options.findIndex(x=>x[1]==='Reference answer');
  const match=chosen.size===1 && chosen.has(correct);
  [...$('options').children].forEach((btn,i)=>{
    btn.disabled=true;
    if(i===correct) btn.classList.add('good');
    else if(chosen.has(i)) btn.classList.add('bad');
    btn.lastChild.append(node('small','',item.options[i][1]));
  });
  $('verdict').textContent=match ? 'Correct. You matched the cue to the evidence.' : 'The reference answer is '+String.fromCharCode(65+correct)+'.';
  $('check').textContent='Next example';
  const box=$('explanation');
  const replay=node('button','','Replay clip '+(item.slot+1));
  replay.onclick=()=>{playVideo(item.windows[item.slot][0]);video.scrollIntoView({block:'center'});};
  box.append(node('strong','','What happened in clip '+(item.slot+1)+'?'),node('p','',questions[item.id]),replay);
  box.hidden=false;
  if(matchMedia('(max-width:860px)').matches) box.scrollIntoView({block:'center'});
};
loadExample(0);

const mods=['V','S','N','P'];
const matrix=$('matrix');
matrix.append(node('span','','Cue / Answer'));
mods.forEach(m=>matrix.append(node('b','col '+m.toLowerCase(),m)));
mods.forEach(m=>{
  matrix.append(node('span','row',names[m]));
  mods.forEach(k=>{
    const key=m+k;
    if(!counts[key]){matrix.append(node('span','na','–'));return;}
    const b=node('button',k.toLowerCase(),counts[key]);
    b.setAttribute('aria-label',taskName(key)+', '+counts[key]+' questions');
    b.onclick=()=>{
      matrix.querySelectorAll('button').forEach(el=>pressed(el,el===b));
      const total=labels.filter(x=>x[1]===k).reduce((s,x)=>s+counts[x],0);
      $('taskdetail').textContent=taskName(key)+' · '+counts[key]+' of '+total.toLocaleString('en-US')+' questions targeting '+names[k].toLowerCase()+'.';
    };
    matrix.append(b);
  });
});
matrix.querySelector('button').click();

const orgs = {
  google:['Google','#426fe6','#a8cbff'],bytedance:['ByteDance','#088f99','#80dfd2'],
  alibaba:['Alibaba','#e8802f','#ffc487'],nvidia:['NVIDIA','#679940','#bee284'],
  antgroup:['Ant Group · inclusionAI','#247ed3','#8fd6fe'],xiaomi:['Xiaomi','#f06b42','#ffb087'],
  openbmb:['OpenBMB','#8c61dd','#d5bcff'],baichuan:['Baichuan AI','#3276ce','#7acaee']
};
const makers=['alibaba','baichuan','alibaba','alibaba','nvidia','openbmb','antgroup','nvidia','google','bytedance','alibaba','bytedance','bytedance','xiaomi','google','google','google'];
const shortNames=['Video|LLaMA|2.1-AV','Baichuan|Omni 1.5','Qwen2.5|Omni','Qwen3|Omni|Instruct','OmniVinci','MiniCPM-|o 4.5','Ming|Flash|Omni 2.0','Nemotron|3 Nano|Omni','Gemma|4','video-|SALMONN|2 Pro','Qwen3.8|Omni|Flash','Seed 2.0|Lite','Seed 2.1|Lite','MiMo|V2.6|Flash','Gemini|3.5 Flash|Lite','Gemini|3.6 Flash','Gemini|3.8 Flash'];
const entries=models.map((row,i)=>({row,org:makers[i],short:shortNames[i],type:i<10?1:2}));
let type=0, metric=11, sortIndex=11, descending=true;
const chart=$('chart'), task=$('task');
const metricName=i=>i===11?'Macro average':taskName(labels[i-1]);
[11,...labels.map((_,i)=>i+1)].forEach(i=>task.add(new Option(metricName(i),i)));
function activeModels(){return entries.filter(x=>!type || x.type===type);}
function drawChart(){
  const list=activeModels().sort((a,b)=>b.row[metric]-a.row[metric]);
  const peak=list[0].row[metric];
  const step=peak<=65?20:25;
  const maximum=Math.max(peak*1.28, Math.ceil(peak/step)*step);
  const topGrid=Math.min(100,Math.floor(maximum/step)*step);
  $('charttitle').textContent=metricName(metric);
  $('chartnote').textContent=metric===11?'Equal weight across ten tasks.':'Cue on the left, answer on the right.';
  $('sortdesc').textContent=list.length+' models · Ranked by accuracy';
  chart.replaceChildren();
  chart.style.setProperty('--n',list.length);
  const axis=node('div','axis');
  for(let y=0;y<=topGrid;y+=step){
    const mark=node('div','gridline');
    mark.style.bottom=(100*y/maximum)+'%';
    mark.append(node('span','',y+'%'));
    axis.append(mark);
  }
  chart.append(axis);
  list.forEach((entry,i)=>{
    const {org,row,short}=entry;
    const [brand,base,top]=orgs[org];
    const value=row[metric].toFixed(1);
    const b=node('button','barcol');
    const rank=1+list.filter(e=>e.row[metric]>row[metric]).length;
    const attribution=row[0].startsWith('video-SALMONN')?'ByteDance & Tsinghua University':row[0].startsWith('VideoLLaMA')?'Alibaba DAMO Academy':brand;
    b.title=row[0]+' · '+attribution+' · '+value+'%';
    b.setAttribute('aria-label',b.title);
    b.style.setProperty('--base',base);b.style.setProperty('--top',top);
    b.style.setProperty('--size',100*row[metric]/maximum+'%');
    const fill=node('span','fill'),cap=node('span','cap'),icon=node('img'),label=node('span','name');
    icon.src='assets/logos/'+org+(org==='openbmb'?'.png':'.svg');
    icon.alt=brand;icon.width=28;icon.height=28;
    short.split('|').forEach(s=>label.append(node('span','',s)));
    cap.append(icon,node('span','',value));fill.append(cap);b.append(fill,label);
    function show(){
      chart.querySelectorAll('.barcol').forEach(el=>pressed(el,el===b));
      $('chartinfo').replaceChildren(node('b','',row[0]),' · '+attribution+' · '+value+'% accuracy · Rank '+rank+' of '+list.length);
    }
    b.onclick=show;b.onfocus=show;b.onmouseenter=show;
    chart.append(b);
    if(i===0)show();else pressed(b,false);
  });
  chart.parentElement.scrollLeft=0;
}
function drawTable(){
  const table=$('ranking');table.replaceChildren();
  const rows=activeModels().map(e=>e.row);
  const heads=['Model',...labels.map(x=>x.split('').join('→')),'Avg.'];
  const tr=table.createTHead().insertRow();
  heads.forEach((h,i)=>{
    const th=node('th');th.scope='col';
    if(sortIndex===i) th.setAttribute('aria-sort',descending?'descending':'ascending');
    const b=node('button','',h+(sortIndex===i?(descending?' ▾':' ▴'):''));
    b.onclick=()=>{descending=sortIndex===i?!descending:i!==0;sortIndex=i;drawTable();$('ranking').querySelectorAll('th button')[i].focus({preventScroll:true});};
    th.append(b);tr.append(th);
  });
  const body=table.createTBody();
  rows.sort((a,b)=>(descending?-1:1)*(sortIndex?a[sortIndex]-b[sortIndex]:a[0].localeCompare(b[0])));
  rows.forEach(r=>{
    const line=body.insertRow();
    r.forEach((v,i)=>{
      const td=line.insertCell();td.textContent=i?v.toFixed(1):v;
      if(i && v===Math.max(...rows.map(x=>x[i])))td.className='best';
    });
  });
}
task.onchange=()=>{metric=Number(task.value);sortIndex=metric;descending=true;drawChart();drawTable();};
[...$('modeltypes').children].forEach((button,i)=>button.onclick=()=>{
  type=i;
  [...$('modeltypes').children].forEach((b,j)=>pressed(b,i===j));
  drawChart();drawTable();
});
drawChart();drawTable();
$('hamburger').onclick=()=>{
  const open=$('links').classList.toggle('open');
  $('hamburger').setAttribute('aria-expanded',String(open));
};
$('links').onclick=()=>{$('links').classList.remove('open');$('hamburger').setAttribute('aria-expanded','false');};
$('copybtn').onclick=async()=>{
  const button=$('copybtn').querySelector('span');
  try{
    await navigator.clipboard.writeText($('cite').textContent);
    button.textContent='Copied';
  }catch{
    const range=document.createRange();range.selectNodeContents($('cite'));
    const selection=getSelection();selection.removeAllRanges();selection.addRange(range);
    button.textContent=document.execCommand('copy')?'Copied':'Select and copy';
  }
  setTimeout(()=>{button.textContent='Copy BibTeX';},2200);
};
