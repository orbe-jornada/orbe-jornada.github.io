"use strict";
/* ORBE — motor original de carreira. Nenhum backend ou conta necessária. */
const $ = id => document.getElementById(id);
const esc = v => String(v ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
const rand=(a,b)=>Math.floor(Math.random()*(b-a+1))+a;
const pick=a=>a[rand(0,a.length-1)];
const cap=s=>String(s).split("-").map(x=>x.charAt(0).toUpperCase()+x.slice(1)).join(" ");
const art=id=>"https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/"+Number(id)+".png";
const sprite=id=>"https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/"+Number(id)+".png";
const img=(p,klass="")=>p?.id?'<img class="'+klass+'" src="'+art(p.id)+'" alt="'+esc(cap(p.name))+'" onerror="this.onerror=null;this.src=\''+sprite(p.id)+'\'">':"";
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const regionData={
 Kanto:{dex:2,range:[1,151],gyms:["Pewter","Cerulean","Vermilion","Celadon","Fuchsia","Saffron","Cinnabar","Viridian"],types:["rock","water","electric","grass","poison","psychic","fire","ground"],aces:[95,121,26,45,110,65,59,112],rare:[144,145,146,150,151]},
 Johto:{dex:3,range:[152,251],gyms:["Violet","Azalea","Goldenrod","Ecruteak","Cianwood","Olivine","Mahogany","Blackthorn"],types:["flying","bug","normal","ghost","fighting","steel","ice","dragon"],aces:[164,123,241,94,62,208,221,230],rare:[243,244,245,249,250,251]},
 Hoenn:{dex:4,range:[252,386],gyms:["Rustboro","Dewford","Mauville","Lavaridge","Petalburg","Fortree","Mossdeep","Sootopolis"],types:["rock","fighting","electric","fire","normal","flying","psychic","water"],aces:[299,296,310,324,289,334,338,350],rare:[377,378,379,380,381,382,383,384,385,386]},
 Sinnoh:{dex:5,range:[387,493],gyms:["Oreburgh","Eterna","Veilstone","Pastoria","Hearthome","Canalave","Snowpoint","Sunyshore"],types:["rock","grass","fighting","water","ghost","steel","ice","electric"],aces:[409,407,448,419,429,411,460,405],rare:[480,481,482,483,484,485,486,487,488,489,490,491,492,493]},
 Unova:{dex:8,range:[494,649],gyms:["Striaton","Nacrene","Castelia","Nimbasa","Driftveil","Mistralton","Icirrus","Opelucid"],types:["grass","normal","bug","electric","ground","flying","ice","dragon"],aces:[512,505,542,523,530,581,614,612],rare:[494,638,639,640,641,642,643,644,645,646,647,648,649]},
 Kalos:{dex:12,range:[650,721],gyms:["Santalune","Cyllage","Shalour","Coumarine","Lumiose","Laverre","Anistar","Snowbelle"],types:["bug","rock","fighting","grass","electric","fairy","psychic","ice"],aces:[666,699,701,673,695,700,678,713],rare:[716,717,718,719,720,721]},
 Alola:{dex:21,range:[722,809],gyms:["Melemele","Akala","Ula'ula","Poni"],types:["fighting","rock","dark","ground"],aces:[740,745,773,750],rare:[785,786,787,788,789,790,791,792,800,801,802,807,808,809]},
 Galar:{dex:27,range:[810,905],gyms:["Turffield","Hulbury","Motostoke","Stow-on-Side","Ballonlea","Circhester","Spikemuth","Hammerlocke"],types:["grass","water","fire","fighting","fairy","rock","dark","dragon"],aces:[830,834,851,865,869,839,862,884],rare:[888,889,890,891,892,893,894,895,896,897,898,905]},
 Paldea:{dex:31,range:[906,1025],gyms:["Cortondo","Artazon","Levincia","Cascarrafa","Medali","Montenevera","Alfornada","Glaseado"],types:["bug","grass","electric","water","normal","ghost","psychic","ice"],aces:[920,930, 939,977,982,972,956,975],rare:[1001,1002,1003,1004,1007,1008,1014,1015,1016,1017,1024,1025]}
};
const typeNames={normal:"Normal",fire:"Fogo",water:"Água",electric:"Elétrico",grass:"Planta",ice:"Gelo",fighting:"Lutador",poison:"Veneno",ground:"Terra",flying:"Voador",psychic:"Psíquico",bug:"Inseto",rock:"Pedra",ghost:"Fantasma",dragon:"Dragão",dark:"Sombrio",steel:"Aço",fairy:"Fada"};
const strongAgainst={fire:["grass","bug","ice","steel"],water:["fire","rock","ground"],grass:["water","ground","rock"],electric:["water","flying"],ice:["grass","ground","flying","dragon"],fighting:["normal","rock","steel","ice","dark"],poison:["grass","fairy"],ground:["fire","electric","poison","rock","steel"],flying:["grass","fighting","bug"],psychic:["fighting","poison"],bug:["grass","psychic","dark"],rock:["fire","ice","flying","bug"],ghost:["psychic","ghost"],dragon:["dragon"],dark:["psychic","ghost"],steel:["ice","rock","fairy"],fairy:["fighting","dragon","dark"]};
const allRare=new Set(Object.values(regionData).flatMap(r=>r.rare));
/* Dados mínimos de contingência: o catálogo completo vem da API. */
const starterLines=[
 [1,"bulbasaur",2,"ivysaur",16,3,"venusaur",32,"grass"],[4,"charmander",5,"charmeleon",16,6,"charizard",36,"fire"],[7,"squirtle",8,"wartortle",16,9,"blastoise",36,"water"],
 [152,"chikorita",153,"bayleef",16,154,"meganium",32,"grass"],[155,"cyndaquil",156,"quilava",14,157,"typhlosion",36,"fire"],[158,"totodile",159,"croconaw",18,160,"feraligatr",30,"water"],
 [252,"treecko",253,"grovyle",16,254,"sceptile",36,"grass"],[255,"torchic",256,"combusken",16,257,"blaziken",36,"fire"],[258,"mudkip",259,"marshtomp",16,260,"swampert",36,"water"],
 [387,"turtwig",388,"grotle",18,389,"torterra",32,"grass"],[390,"chimchar",391,"monferno",14,392,"infernape",36,"fire"],[393,"piplup",394,"prinplup",16,395,"empoleon",36,"water"],
 [495,"snivy",496,"servine",17,497,"serperior",36,"grass"],[498,"tepig",499,"pignite",17,500,"emboar",36,"fire"],[501,"oshawott",502,"dewott",17,503,"samurott",36,"water"],
 [650,"chespin",651,"quilladin",16,652,"chesnaught",36,"grass"],[653,"fennekin",654,"braixen",16,655,"delphox",36,"fire"],[656,"froakie",657,"frogadier",16,658,"greninja",36,"water"],
 [722,"rowlet",723,"dartrix",17,724,"decidueye",34,"grass"],[725,"litten",726,"torracat",17,727,"incineroar",34,"fire"],[728,"popplio",729,"brionne",17,730,"primarina",34,"water"],
 [810,"grookey",811,"thwackey",16,812,"rillaboom",35,"grass"],[813,"scorbunny",814,"raboot",16,815,"cinderace",35,"fire"],[816,"sobble",817,"drizzile",16,818,"inteleon",35,"water"],
 [906,"sprigatito",907,"floragato",16,908,"meowscarada",36,"grass"],[909,"fuecoco",910,"crocalor",16,911,"skeledirge",36,"fire"],[912,"quaxly",913,"quaxwell",16,914,"quaquaval",36,"water"]
];
const localDex={};
for(const [a,an,b,bn,l,c,cn,ll,t] of starterLines){
 localDex[a]={id:a,name:an,types:[t],bst:310,rate:45,legendary:false,mythical:false,evolutions:[{id:b,name:bn,level:l,trigger:"level-up"}]};
 localDex[b]={id:b,name:bn,types:[t],bst:420,rate:45,legendary:false,mythical:false,evolutions:[{id:c,name:cn,level:ll,trigger:"level-up"}]};
 localDex[c]={id:c,name:cn,types:[t],bst:530,rate:45,legendary:false,mythical:false,evolutions:[]};
}
const fallbackExtra=[[10,"caterpie","bug",195,255],[16,"pidgey","flying",251,255],[25,"pikachu","electric",320,190],[133,"eevee","normal",325,45],[147,"dratini","dragon",300,45],[150,"mewtwo","psychic",680,3],[163,"hoothoot","flying",262,255],[183,"marill","water",250,190],[263,"zigzagoon","normal",240,255],[280,"ralts","psychic",198,235],[396,"starly","flying",245,255],[403,"shinx","electric",263,235],[504,"patrat","normal",255,255],[506,"lillipup","normal",275,255],[659,"bunnelby","normal",237,255],[661,"fletchling","flying",278,255],[731,"pikipek","flying",265,255],[734,"yungoos","normal",253,255],[819,"skwovet","normal",275,255],[821,"rookidee","flying",245,255],[915,"lechonk","normal",254,255],[919,"nymble","bug",210,190]];
for(const [id,name,type,bst,rate] of fallbackExtra)localDex[id]={id,name,types:[type],bst,rate,legendary:allRare.has(id),mythical:false,evolutions:[]};
const scenes={
 forest:"https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=1200&auto=format&fit=crop",
 road:"https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=1200&auto=format&fit=crop",
 night:"https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=1200&auto=format&fit=crop",
 arena:"https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?w=1200&auto=format&fit=crop",
 mystery:"https://images.unsplash.com/photo-1478131143081-80f7f84ca84d?w=1200&auto=format&fit=crop"
};
const SAVE="orbe-purple-v4", LEGACY_SAVE="orbe-purple-v3", ARCHIVE="orbe-careers-v4";
let config={region:"Kanto",mode:"normal",difficulty:"normal",goal:"champion"},state=null,current=null,result=null,starters=[],starterIndex=-1,locked=false,screen="home",pending=null;
let catalog=[],pools={},metaCache=new Map(),apiOffline=false,toastTimer;
const names=["Kai","Luna","Dante","Maya","Raven","Noah","Íris","Akira","Nicolas","Sofia","Victor","Éris","Nina","Caio","Zion","Léo"];
const personalities=["Prodígio competitivo","Estrategista paciente","Provocador incansável","Amigo leal","Ambicioso misterioso","Especialista em duelos"];
async function api(url,timeout=6500){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),timeout);
 try{const r=await fetch(url,{signal:controller.signal});if(!r.ok)throw Error("API "+r.status);return await r.json()}finally{clearTimeout(timer)}
}
const base="https://pokeapi.co/api/v2/";
const parseId=url=>Number(url.split("/").filter(Boolean).pop());
async function loadCatalog(){
 if(catalog.length)return;
 try{const d=await api(base+"pokemon-species?limit=1025");catalog=d.results.map(p=>({id:parseId(p.url),name:p.name})).filter(p=>p.id<=1025);apiOffline=false}
 catch{catalog=Object.values(localDex).map(p=>({id:p.id,name:p.name}));apiOffline=true}
}
function nameFor(id){return catalog.find(p=>p.id===id)?.name||localDex[id]?.name||"Espécie "+id}
async function regionalPool(region){
 if(pools[region])return pools[region];
 await loadCatalog();const r=regionData[region];
 const gen=catalog.filter(p=>p.id>=r.range[0]&&p.id<=r.range[1]);
 let regional=[];
 if(!apiOffline)try{const d=await api(base+"pokedex/"+r.dex);regional=d.pokemon_entries.map(e=>({id:parseId(e.pokemon_species.url),name:e.pokemon_species.name})).filter(e=>e.id<=1025)}catch{}
 const pool=[...new Map([...gen,...regional].map(p=>[p.id,p])).values()];
 pools[region]=pool.length?pool:catalog;return pools[region]
}
function evolutionOptions(chain,id){
 let node;const walk=n=>{if(parseId(n.species.url)===id)node=n;else n.evolves_to.forEach(walk)};walk(chain);
 return (node?.evolves_to||[]).flatMap(n=>n.evolution_details.map(d=>({id:parseId(n.species.url),name:n.species.name,level:d.min_level||0,trigger:d.trigger?.name||"",happiness:d.min_happiness||0,item:d.item?.name||"",held:d.held_item?.name||"",special:!!(d.min_affection||d.min_beauty||d.known_move||d.known_move_type||d.location||d.needs_overworld_rain||d.party_species||d.party_type||d.relative_physical_stats!==null&&d.relative_physical_stats!==undefined||d.trade_species||d.turn_upside_down||d.gender||d.time_of_day)})))
}
const evolutionChains=new Map();
async function loadEvolutionChain(url){
 if(evolutionChains.has(url))return evolutionChains.get(url);
 const request=api(url,3500);evolutionChains.set(url,request);
 try{return await request}catch(e){evolutionChains.delete(url);throw e}
}
async function meta(id,fallbackName){
 if(metaCache.has(id))return metaCache.get(id);
 const fallback=localDex[id];
 let m={id,name:fallbackName||nameFor(id),types:["normal"],bst:360,rate:90,legendary:allRare.has(id),mythical:false,evolutions:[]};
 if(fallback)m={...fallback};
 if(!apiOffline){
  try{
   const [s,p]=await Promise.all([api(base+"pokemon-species/"+id),api(base+"pokemon/"+id)]);
   m={id,name:s.name,types:p.types.map(t=>t.type.name),bst:p.stats.reduce((a,b)=>a+b.base_stat,0),rate:s.capture_rate,legendary:s.is_legendary,mythical:s.is_mythical,evolutions:fallback?.evolutions||[],evolutionKnown:false,evolutionUrl:s.evolution_chain?.url||null};
   if(m.evolutionUrl)try{const chain=await loadEvolutionChain(m.evolutionUrl);m.evolutions=evolutionOptions(chain.chain,id);m.evolutionKnown=true}catch{}
  }catch{if(!fallback&&allRare.has(id)){m.rate=3;m.bst=620}}
 }
 if(m.legendary||m.mythical){m.rate=Math.min(m.rate,10)}
 metaCache.set(id,m);return m
}
function makeMon(m,level=5){return {...m,uid:Math.random().toString(36).slice(2,10),level:clamp(level,1,100),xp:0,hp:100,bond:55,shiny:Math.random()<1/512}}
function rarity(p){if(p.mythical)return"Mítico";if(p.legendary)return"Lendário";if(p.rate<=15||p.bst>=570)return"Muito raro";if(p.rate<=55||p.bst>=480)return"Raro";if(p.rate<=120)return"Incomum";return"Comum"}
function difficulty(){return state?.difficulty==="easy"?8:state?.difficulty==="hard"?-9:0}
function odds(n){return clamp(Math.round(n+difficulty()),3,95)}
function partyPower(){const ready=state.team.filter(p=>p.hp>0);if(!ready.length)return 0;const vals=ready.map(p=>p.level*(.65+p.bst/850)*(.55+p.hp/220)*(0.86+p.bond/320)).sort((a,b)=>b-a);return vals[0]+vals.slice(1,4).reduce((a,v)=>a+v*.28,0)}
function battleChance(target,type="normal",bonus=0){if(!state.team.some(p=>p.hp>0))return 0;const usable=state.team.filter(p=>p.hp>0);const adv=usable.some(p=>p.types.some(t=>strongAgainst[t]?.includes(type)))?10:0;const dis=usable.every(p=>p.types.some(t=>strongAgainst[type]?.includes(t)))?7:0;return odds(48+(partyPower()-target)*1.18+adv-dis+bonus+(state.skill-20)*.22)}
const maxLevel=()=>Math.max(1,...state.team.map(p=>p.level));
function captureChance(p,boost=0){
 const rate=clamp(p.rate||45,1,255),baseRate=15+Math.sqrt(rate/255)*52;
 const raw=baseRate+(100-p.hp)*.40+clamp((maxLevel()-p.level)*.6,-9,9)-Math.max(0,(p.bst||360)-360)*.035+boost+difficulty()*.5;
 const cap=p.legendary||p.mythical?(boost>=25?25:18):rate<=15?52:91;
 return clamp(Math.round(raw),3,cap)
}
function save(){if(!state)return;try{localStorage.setItem(SAVE,JSON.stringify({version:4,state,current,result,pending}));$("save-status").textContent="Salvo neste navegador"}catch{$("save-status").textContent="Não foi possível salvar"}updateResume()}
function readSave(){try{const data=JSON.parse(localStorage.getItem(SAVE)||localStorage.getItem(LEGACY_SAVE));if(!data?.state||![3,4].includes(data.version))return null;const st=data.state;Object.assign(st,{health:st.health??100,confidence:st.confidence??50,goal:st.goal||"champion",titles:st.titles||(st.champion?[st.region]:[]),regions:st.regions||[st.region],crisis:st.crisis||0,streak:st.streak||0,news:st.news||[],achievements:st.achievements||[],careerId:st.careerId||crypto.randomUUID?.()||String(Date.now())});delete st.limit;return data}catch{return null}}
function updateResume(){const found=readSave();$("resume-btn").hidden=!found;$("home-resume").hidden=!found}
function showScreen(id){screen=id;document.querySelectorAll(".screen").forEach(e=>e.hidden=e.id!==id);window.scrollTo(0,0)}
function toast(msg){$("toast").textContent=msg;$("toast").classList.add("visible");clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("toast").classList.remove("visible"),3000)}
function selectGroup(id,options,key){$(id).innerHTML=options.map(([value,label,desc])=>'<button class="pick" type="button" data-val="'+esc(value)+'" aria-pressed="'+(config[key]===value)+'">'+(desc?'<strong>'+esc(label)+'</strong><small>'+esc(desc)+'</small>':esc(label))+'</button>').join("");$(id).querySelectorAll("button").forEach(b=>b.onclick=()=>{config[key]=b.dataset.val;selectGroup(id,options,key)})}
function setup(){selectGroup("regions",Object.keys(regionData).map(r=>[r,r]),"region");selectGroup("modes",[["normal","Normal","Capítulos mais rápidos, foco nas conquistas e na Liga."],["epic","Jornada Épica","Mais acontecimentos entre desafios, com a mesma progressão."]],"mode");selectGroup("difficulties",[["easy","Fácil","Margem maior para aprender"],["normal","Normal","Planejamento, risco e progressão"],["hard","Difícil","Menos margem de erro, mas com preparação"]],"difficulty");selectGroup("goals",[["champion","Campeão","Conquistar títulos"],["collector","Colecionador","Capturar espécies variadas"],["explorer","Explorador","Conhecer várias regiões"],["strategist","Estrategista","Vencer com eficiência"],["specialist","Especialista","Desenvolver seus parceiros"]],"goal")}
function newGame(){if(locked)return;showScreen("creation");setup()}
function confirmNew(){if(readSave()&&!state?.ended){openModal("Começar nova jornada?",'<p class="modal-copy">A carreira salva só será substituída quando você confirmar seu novo parceiro.</p><div class="modal-controls"><button class="btn secondary" id="cancel-new">Cancelar</button><button class="btn primary" id="confirm-new">Criar treinador</button></div>');$("cancel-new").onclick=closeModal;$("confirm-new").onclick=()=>{closeModal();newGame()}}else newGame()}
async function drawStarters(e){
 e.preventDefault();if(locked)return;
 const name=$("trainer-name").value.trim();if(!name){$("setup-error").textContent="Digite seu nome.";return}
 locked=true;const button=e.submitter||$("trainer-form").querySelector('[type=submit]');button.disabled=true;button.textContent="Sorteando...";
 try{const pool=await regionalPool(config.region);if(!pool.length)throw Error("Sem espécies");
  const common=pool.filter(p=>!allRare.has(p.id));starters=await Promise.all(Array.from({length:3},async()=>{const p=pick(Math.random()<.02?pool:(common.length?common:pool));return meta(p.id,p.name)}));
  config.name=name;starterIndex=-1;showScreen("starter");renderStarters();$("starter-status").textContent=apiOffline?"Modo offline: catálogo reduzido de contingência.":"Escolha seu primeiro parceiro.";
 }catch(err){$("setup-error").textContent="Não foi possível fazer o sorteio. Tente novamente.";console.error(err)}finally{locked=false;button.disabled=false;button.textContent="Sortear parceiros →"}
}
function renderStarters(){$("starter-cards").innerHTML=starters.map((p,i)=>'<button class="starter-card '+(i===starterIndex?"selected":"")+'" data-index="'+i+'" aria-pressed="'+(i===starterIndex)+'">'+img(p)+'<h3>'+esc(cap(p.name))+'</h3><p>'+esc(p.types.map(t=>typeNames[t]||t).join(" · "))+' • Nv. 5</p><span class="rarity">'+rarity(p)+'</span></button>').join("");$("starter-cards").querySelectorAll("button").forEach(b=>b.onclick=()=>{starterIndex=+b.dataset.index;renderStarters();$("starter-status").textContent=cap(starters[starterIndex].name)+" será seu parceiro."});$("begin-career").disabled=starterIndex<0}
function startCareer(){
 if(locked||starterIndex<0)return;const starter=makeMon(starters[starterIndex]);let rivals=[];const used=new Set();for(let i=0;i<3;i++){let name;do{name=pick(names)}while(used.has(name));used.add(name);rivals.push({name,personality:personalities[(i*2+rand(0,1))%personalities.length],team:[makeMon(starters[(starterIndex+i+1)%3],rand(5,8))],wins:0,losses:0,badges:0,relation:i===0?10:i===1?-15:0})}
 state={...config,age:10,day:1,steps:0,careerId:crypto.randomUUID?.()||String(Date.now()),health:100,confidence:50,crisis:0,streak:0,titles:[],regions:[config.region],news:[],achievements:[],team:[starter],storage:[],lost:[],rivals,money:650,balls:7,great:1,ultra:0,potions:3,stone:0,reputation:20,skill:20,wins:0,losses:0,captures:0,escapes:0,evolutions:0,badges:0,gymStudy:0,league:0,champion:false,championships:0,successes:0,failures:0,history:[],seen:[],flags:{},recent:[],ended:false};
 state.journey=newJourney();result=null;pending=null;history("Sua jornada começou com "+cap(starter.name)+".","good");showScreen("game");generateEvent("meet");
}
function history(text,kind=""){state.history.unshift({day:state.day,text,kind});if(state.history.length>240)state.history.pop()}
function readResume(){if(locked)return;const data=readSave();if(!data)return;({state,current,result,pending}=data);if(state.ended){renderFinal();showScreen("final");window.ORBE_RANKING?.finished(state,false);return}if(!state.journey&&!result&&!current?.committed){current=null;pending=null}ensureJourney();showScreen("game");renderSidebars();if(current){if(!result)prepareBattle(current);renderEvent();if(current.committed&&!result)resolveChoice(current.committed.index)}else generateEvent();if(result)renderResult()}
/* Eventos: escolhas carregam efeitos explícitos e serializáveis. */
const choice=(label,detail,chance,goodText,badText,good={},bad={},kind="roll",cost={})=>({label,detail,chance:clamp(Math.round(chance),0,100),goodText,badText,good,bad,kind,cost});
const event=(id,title,description,scene,choices,extra={})=>({id,title,description,scene,choices,...extra});
const opt=(label,detail,n,goodText,badText,good,bad)=>choice(label,detail,n===100||n===0?n:odds(n),goodText,badText,good,bad);
const safe=(label,text,fx={})=>choice(label,"Sem risco direto",100,text,"",fx,{});
const sceneSymbol={forest:"✦",road:"◇",night:"☾",arena:"◆",mystery:"◎"};
async function getRival(index){const r=state.rivals[index];return r}
function battleOpt(label,detail,n,goodText,badText,good={},bad={},kind="roll",cost={}){return choice(label,detail,n,goodText,badText,{win:1,xp:125,skill:2,damage:12,...good},{loss:1,xp:78,damage:26,rep:-3,...bad},kind,cost)}
async function wildEvent(existing=null,rare=false){
 let p=existing;
 if(!p){const pool=await regionalPool(state.region);let entry;
 if(rare){const regionalRare=regionData[state.region].rare.map(id=>catalog.find(x=>x.id===id)).filter(Boolean);entry=regionalRare.length?pick(regionalRare):pick(pool)}
 else{
  const normal=pool.filter(x=>!allRare.has(x.id)),owned=new Set([...state.team,...state.storage,...state.lost].map(x=>x.id));
  const different=normal.filter(x=>!owned.has(x.id));entry=pick(different.length&&Math.random()<.8?different:normal.length?normal:pool)
 }
 const m=await meta(entry.id,entry.name);
 const natural=Math.max(3,Math.min(maxLevel()+1,6+state.badges*(state.region==="Alola"?5:3)+Math.max(0,maxLevel()-14)*.45));
 const lv=rare?rand(Math.round(natural)+2,Math.round(natural)+5):rand(Math.max(2,Math.round(natural)-3),Math.round(natural)+2);
 p=makeMon(m,lv);p.hp=100;p.attempts=0;
 }
 const n=cap(p.name),tag=rarity(p),attempts=p.attempts||0,canRetry=!rare&&attempts<1;
 const opts=[];
 function throwBall(key,label,bonus){
  if(state[key]>0)opts.push(choice("Lançar "+label,"Usa 1 • "+state[key]+" disponível(is)"+(canRetry?" • há uma segunda chance":""),captureChance(p,bonus),n+" foi capturado!",canRetry?n+" escapou da bola, mas ainda está por perto.":n+" fugiu.",{capture:1,rep:2,xp:55},canRetry?{retryWild:1,attempt:1,xp:18}:{wildEscape:1,xp:22,damage:rare?8:0},"capture",{[key]:1}))
 }
 throwBall("balls","Poké Bola",0);throwBall("great","Great Ball",14);throwBall("ultra","Ultra Ball",25);
 if(p.hp>65&&state.team.some(x=>x.hp>0))opts.push(choice("Enfraquecer "+n,"Reduz o HP e aumenta a chance de captura",battleChance(p.level*(.9+p.bst/700),p.types[0],12),n+" ficou enfraquecido. Aproveite a abertura!",n+" se assustou e saiu do alcance.",{weaken:1,xp:65,damage:7},{wildEscape:1,damage:15,xp:35},"weaken"));
 if(state.balls+state.great+state.ultra===0&&state.money>=80)opts.push(choice("Usar suprimentos de emergência","80 moedas • uma bola; encontro continua",100,"Você preparou mais uma tentativa.","",{money:-80,balls:1,retryWild:1},{}));
 opts.push(safe("Deixar ir","Você respeitou o encontro e seguiu a rota.",{wildEscape:1,bond:1,xp:18}));
 return event(rare?"legend":"wild",rare?"Uma descoberta extraordinária":attempts?"Uma última chance de captura":"Encontro na rota",n+" apareceu perto de "+nextDestination()+". "+tag+" • Nv. "+p.level+" • HP "+p.hp+"%."+(attempts?" Você pode tentar novamente antes que ele fuja.":""),rare?"night":"forest",opts,{mon:p,tag,rare})
}
function meetEvent(){
 const r=state.rivals[0];
 return event("meet","O primeiro desafio",r.name+" acabou de receber um parceiro e já quer provar quem chegará mais longe.","road",[
 battleOpt("Aceitar a primeira batalha","Experiência e respeito, ou uma derrota logo de início",battleChance(10,r.team[0].types[0],5),"Você ganhou o respeito de "+r.name+".",r.name+" venceu e prometeu uma revanche.",{rival:0,relation:8,money:120,rep:7},{rival:0,relation:-3}),
 opt("Propor uma rivalidade amigável","Pode virar um aliado durante a carreira",72,r.name+" aceitou viajar na mesma direção.",r.name+" preferiu seguir sozinho.",{relation:14,rival:0,rep:4},{relation:-3,rival:0}),
 safe("Seguir seu próprio caminho","Você partiu para explorar a região.")],{mon:r.team[0],rival:0,tag:"Rivalidade"})
}
async function rivalEvent(stake=false,forcedIndex=null){
 const index=forcedIndex??(stake?1:rand(0,2)),r=await getRival(index);let source=pick(r.team),enemy={...source,level:Math.min(source.level, maxLevel()+(state.difficulty==="hard"?4:2)),hp:100},name=cap(enemy.name);const target=r.team.reduce((s,p,i)=>s+p.level*(i?.4:1),0)*1.15;
 const my=state.team[0];if(stake&&my){
 return event("stake","Uma batalha valendo parceiros",r.name+" propõe uma disputa: seu "+cap(my.name)+" contra o "+name+" dele. Você decide se aceita.","arena",[
 battleOpt("Aceitar a disputa","Vitória: ganha "+name+" • derrota: perde "+cap(my.name),battleChance(target,enemy.types[0],-7),"Você venceu a disputa e recebeu "+name+".",r.name+" venceu. "+cap(my.name)+" deixou sua equipe.",{rival:index,stakeWin:1,rep:9},{rival:index,stakeLoss:1,rep:-8,damage:24},"stakes"),
 battleOpt("Batalhar sem colocar parceiros em risco","Apenas experiência e rivalidade",battleChance(target,enemy.types[0]),"Você venceu o duelo sem aposta.","O rival venceu o duelo.",{rival:index,rep:5},{rival:index,relation:-5}),
 safe("Recusar a proposta","Você não colocou seus parceiros em risco.",{bond:4,relation:-3,rival:index})],{mon:enemy,rival:index,stakeUid:my.uid,tag:"Alto risco"})
 }
 return event("rival",r.relation>15?"Um reencontro amigável":"Reencontro com "+r.name,r.name+" trouxe "+name+" (Nv. "+enemy.level+") e desafia sua equipe.","arena",[
 battleOpt("Aceitar o duelo","Vitória melhora reputação e experiência",battleChance(target,enemy.types[0]),"Você derrotou "+r.name+"!","Você perdeu para "+r.name+".",{rival:index,money:200,rep:8,relation:2},{rival:index,relation:-4}),
 battleOpt("Preparar uma estratégia defensiva","Menor desgaste; recompensa menor",battleChance(target,enemy.types[0],9),"Sua estratégia funcionou.","O rival quebrou sua defesa.",{rival:index,xp:65,damage:5,rep:4},{rival:index,damage:16}),
 safe("Adiar o confronto","Você decidiu não enfrentar "+r.name+" agora.",{rival:index,relation:-2})],{mon:enemy,rival:index,tag:"Rivalidade"})
}
function stageLevel(league=false){
 const index=league?state.league:state.badges;
 const base=league?(state.region==="Alola"?30:31)+index*3.5:(state.region==="Alola"?8+index*6:8+index*3.4);
 // Milestone, not elapsed calendar; a new region remains a distinct chapter.
 const intended=base+Math.min(6,state.titles.length*3);
 const gap=state.difficulty==="hard"?3:state.difficulty==="easy"?0:2;
 return clamp(Math.round(Math.min(intended,maxLevel()+gap)),4,95)
}
async function gymEvent(){
 const r=regionData[state.region],i=state.badges,city=r.gyms[i];if(!city)return leagueEvent();
 const n=await meta(r.aces[i],nameFor(r.aces[i])),lvl=stageLevel(false),enemy=makeMon(n,lvl);
 const target=lvl*(1.05+Math.min(i,5)*.03),bc=battleChance(target,r.types[i],state.gymStudy);
 const label=state.region==="Alola"?"provação":"ginásio",reward=state.region==="Alola"?"a provação":"a insígnia";
 return event("gym",(ensureJourney().stageLosses?"Revanche em ":"Desafio de ")+city,"O "+label+" é o próximo marco da sua carreira. Seu adversário: "+cap(enemy.name)+" (Nv. "+lvl+"). "+(state.gymStudy?"Preparação acumulada: +"+state.gymStudy+" pontos.":"Escolha a estratégia e o parceiro mais adequado."),"arena",[
 battleOpt("Disputar "+reward,"Vitória: conquista regional • derrota: preparação para revanche",bc,"Você conquistou o desafio de "+city+"!",city+" venceu. Haverá uma revanche após o treino.",{badge:1,rep:10,money:350,xp:170,damage:14},{xp:105,damage:28,rep:-4,money:-60},"badge"),
 battleOpt("Usar uma estratégia defensiva","Mesma conquista; menor prêmio e menor desgaste",battleChance(target,r.types[i],state.gymStudy+7),"Sua leitura do combate garantiu a conquista!","A defesa não foi suficiente. Você poderá voltar mais preparado.",{badge:1,rep:7,money:220,xp:140,damage:7},{xp:100,damage:16,rep:-2,money:-40},"badge"),
 opt("Estudar o adversário antes de voltar","Preparação, experiência e menos risco",82,"Você analisou os movimentos e preparou a revanche.","O estudo revelou pelo menos uma fraqueza.",{study:10,skill:2,xp:130,heal:15},{study:4,xp:65,heal:8}),
 safe("Adiar para preparar a equipe","Você abriu espaço para uma sessão de preparação.",{bond:3,xp:35,heal:10})],{mon:enemy,tag:"Desafio regional",badgeIndex:i})
}
async function leagueEvent(){
 if(state.champion)return epilogueEvent();
 const stage=state.league,labels=["Classificatórias","Quartas de final","Semifinal","Final regional"];
 const rival=state.rivals[stage%3],enemy=pick(rival.team),lv=stageLevel(true),p={...enemy,level:lv,hp:100};
 return event("league","Liga regional • "+labels[stage],(ensureJourney().stageLosses?"A repescagem leva você de volta a esta fase. ":"")+"Seu adversário usa "+cap(p.name)+" (Nv. "+p.level+"). "+(state.gymStudy?"Preparação: +"+state.gymStudy+" pontos.":"O título está mais perto, mas cada rodada exige uma decisão."),"arena",[
 battleOpt("Disputar a rodada","Vitória: próxima fase • derrota: repescagem e treino",battleChance(lv*1.15,p.types[0],state.gymStudy),"Você avançou na Liga!","Você perdeu esta rodada. A campanha continua pela repescagem.",{league:1,rep:14,money:440,xp:185,damage:17},{leagueReset:1,xp:115,damage:30,rep:-6,money:-100},"league"),
 battleOpt("Montar uma estratégia defensiva","Menor prêmio, mesma classificação, menos desgaste",battleChance(lv*1.15,p.types[0],state.gymStudy+7),"Sua estratégia garantiu a vaga!","O adversário encontrou uma abertura; a repescagem está disponível.",{league:1,rep:10,money:260,xp:155,damage:9},{leagueReset:1,xp:110,damage:17,rep:-4,money:-60},"league"),
 opt("Analisar o adversário antes do combate","Treino e vantagem para a próxima tentativa",81,"Você identificou uma abertura.","Você saiu com algumas anotações úteis.",{study:10,skill:2,xp:135,heal:15},{study:4,xp:65,heal:8}),
 safe("Entrar na próxima sessão de preparação","Você escolheu recuperar a equipe antes da rodada.",{bond:4,heal:15,xp:40})],{mon:p,tag:"Liga regional"})
}
function cityEvent(id){
 if(id==="champion")return event("champion","A vida depois do título","Você conquistou a Liga regional. A imprensa quer saber o seu próximo passo.","arena",[
 opt("Participar de exibição beneficente","Reputação e uma batalha especial",battleChance(52,"normal",5),"O público celebrou sua exibição.","O desafiante roubou os holofotes.",{win:1,rep:8,xp:80,money:250},{loss:1,rep:-4,damage:26,xp:25}),
 ...Object.keys(regionData).filter(x=>x!==state.region).map(x=>safe("Viajar para "+x,"Você iniciou um novo capítulo em "+x+".",{travel:x})),
 safe("Encerrar como campeão","Seu legado será registrado agora.",{retire:1})],{tag:"Hall da fama"});
 return event("supplies","Mercado de estrada","Uma comerciante oferece suprimentos a um preço especial.","road",[
 ...(state.money>=140?[choice("Comprar kit de viagem","140 moedas • 4 Poké Bolas e 1 poção",100,"Você abasteceu a mochila.","",{money:-140,balls:4,potions:1},{})]:[]),
 opt("Negociar apoio da arena local","Possível auxílio financeiro para competir",57,"O clube apoiou sua carreira.","Não houve acordo.",{money:210,rep:2},{rep:-2}),
 safe("Ajudar na organização do mercado","Você ajudou a comerciante e recebeu suprimentos básicos.",{balls:2,xp:30,money:30})],{tag:"Recursos"})
}
/* 36 histórias autorais: não são cenas ou textos copiados de outras obras. */
const stories=[
 ["festival","Festival das lanternas","A cidade organiza uma competição de duplas com público e prêmio.","arena","Apresentar sua equipe","Ganhe fama ou passe vergonha",62,"O público adorou a apresentação!","A apresentação saiu do ritmo.",{rep:9,money:180,xp:55},{rep:-5,xp:12},"Ajudar nos bastidores","Recompensa menor, risco baixo",82,"Você ganhou suprimentos pela ajuda.","O festival terminou antes da sua participação.",{balls:2,bond:4},{xp:10}],
 ["bridge","A ponte desabou","Uma enchente deixou viajantes presos do outro lado da margem.","road","Ajudar no resgate","Resgate arriscado; pode ferir a equipe",48,"Você ajudou os viajantes e recebeu reconhecimento.","A correnteza obrigou você a recuar.",{rep:12,money:180,xp:65},{damage:30,rep:-3},"Organizar ajuda local","Menor risco",76,"Todos atravessaram em segurança.","A travessia foi adiada.",{rep:5,bond:3},{money:-45}],
 ["ruins","As ruínas esquecidas","Símbolos luminosos levam a uma câmara que pode guardar um item raro.","night","Entrar na câmara","Pode descobrir item evolutivo",40,"Uma pedra de evolução estava escondida!","A passagem fechou e sua equipe ficou cansada.",{stone:1,rep:5,xp:60},{damage:30,money:-100},"Mapear a área","Descoberta menor",75,"O mapa valeu uma recompensa.","Você não encontrou uma rota útil.",{money:150,skill:2},{xp:10}],
 ["thief","A mochila sumiu","Um batedor levou parte de seus suprimentos na estação.","road","Correr atrás do ladrão","Recupera itens ou perde mais",50,"Você recuperou sua mochila e ganhou suprimentos.","O ladrão escapou com suas bolas.",{balls:3,rep:5,xp:45},{balls:-3,damage:15},"Pedir ajuda a guardas","Chance mais alta de recuperar parte",74,"A guarda recuperou parte dos itens.","O suspeito desapareceu.",{balls:1,money:70},{balls:-1}],
 ["mentor","Um ex-campeão","Um treinador veterano oferece uma sessão de avaliação da sua equipe.","arena","Aceitar o treino pesado","Muita experiência, risco de lesão",58,"O treino acelerou a evolução da equipe.","O excesso de esforço deixou seus parceiros exaustos.",{xp:150,skill:5,bond:3,mentor:1},{damage:32,xp:25},"Fazer treino técnico","Experiência moderada",80,"Você aprendeu um novo plano de combate.","Seu desempenho não convenceu o mentor.",{xp:65,skill:3,mentor:1},{xp:15}],
 ["cave","O eco na caverna","Um brilho estranho aparece em uma fenda escura.","night","Explorar a fenda","Pode conseguir uma Ultra Ball",44,"Você encontrou suprimentos raros.","Uma queda de pedras bloqueou seu caminho.",{ultra:2,xp:65},{damage:27,money:-90},"Marcar a localização","Conserva energia",83,"Você vendeu a informação a um explorador.","A pista não interessou a ninguém.",{money:110,skill:1},{xp:8}],
 ["storm","Tempestade na montanha","O vento aumenta e sua equipe precisa decidir como atravessar.","night","Cortar caminho","Economiza tempo, grande risco",36,"Você encontrou um abrigo e uma recompensa.","Suprimentos foram perdidos na tempestade.",{money:220,xp:95},{damage:38,potions:-1,balls:-2},"Aguardar abrigo","Protege a equipe",85,"Vocês passaram pela tempestade ilesos.","A chuva estragou parte da comida.",{heal:8,bond:5},{money:-60}],
 ["press","Entrevista ao vivo","Um canal local quer conhecer o próximo grande treinador.","road","Prometer conquistar a Liga","Grande exposição",47,"A declaração chamou patrocinadores.","A promessa virou motivo de piada.",{money:350,rep:11},{rep:-9},"Falar sobre seus parceiros","Reputação mais estável",78,"O público gostou da sinceridade.", "A entrevista passou despercebida.",{rep:6,bond:4},{rep:-1}],
 ["sponsor","Uma oferta de patrocínio","Uma pequena loja quer associar sua marca à sua jornada.","road","Aceitar a campanha","Dinheiro, mas exige bom desempenho",56,"A campanha foi um sucesso.","Você perdeu o bônus previsto.",{money:420,rep:5},{rep:-5,money:-90},"Negociar um contrato menor","Menos ganho, mais segurança",78,"A loja aceitou um contrato modesto.","A negociação terminou sem acordo.",{money:200},{xp:10}],
 ["medicine","Um parceiro está indisposto","Seu Pokémon mais próximo precisa de atenção após uma longa caminhada.","forest","Cuidar pessoalmente","Fortalece vínculo, risco de agravamento",68,"Seu parceiro se recuperou e confia mais em você.","A recuperação demorou e a saúde piorou.",{heal:25,bond:10},{damage:24,bond:-4},"Buscar tratamento","Gasta recursos se necessário",90,"O tratamento deu resultado.","Você precisou pagar uma consulta extra.",{heal:35,money:-60},{money:-150,damage:6}],
 ["abandoned","Um filhote abandonado","Você encontra um pequeno Pokémon assustado perto de uma estrada.","forest","Ajudar e procurar seu treinador","Reconhecimento e vínculo",73,"Você encontrou seu responsável e o reencontro emocionou a cidade.","O treinador não foi localizado.",{rep:8,bond:6,money:100},{money:-45,bond:2},"Levar a um abrigo","Ação segura",87,"O abrigo recebeu o pequeno em segurança.","O abrigo estava fechado.",{rep:4,bond:3},{xp:8}],
 ["relic","O vendedor de relíquias","Um comerciante garante que uma caixa contém um item raríssimo.","mystery","Pagar pela caixa","Risco de gastar muito",34,"A caixa tinha uma pedra evolutiva de verdade!", "Era uma imitação sem valor.",{stone:1,money:-150,rep:2},{money:-210,rep:-3},"Examinar antes de negociar","Pode evitar o golpe",78,"Você descobriu a fraude e ganhou respeito.","O vendedor se recusou a abrir a caixa.",{rep:6,skill:2},{xp:10}],
 ["race","Corrida na rota","Treinadores desafiam sua equipe a uma corrida de obstáculos.","road","Disputar o percurso completo","Prêmio alto e risco de desgaste",54,"Sua equipe chegou em primeiro!","Um obstáculo forçou sua desistência.",{money:280,xp:90,rep:7},{damage:25,xp:20},"Fazer o percurso curto","Treino leve",79,"Sua equipe completou a prova com estilo.","O resultado foi abaixo do esperado.",{xp:48,bond:4},{damage:9,xp:12}],
 ["research","Pesquisa de campo","Uma pesquisadora precisa observar parceiros de diferentes tipos.","forest","Colaborar com a pesquisa","Pode render tecnologia e itens",72,"Seu relatório foi útil ao laboratório.","Os dados ficaram incompletos.",{great:2,money:120,skill:3},{xp:12},"Aceitar uma coleta difícil","Maior recompensa; rota perigosa",43,"A equipe encontrou uma descoberta importante.","Você perdeu os equipamentos na mata.",{ultra:1,money:300,xp:75},{damage:22,money:-100}],
 ["rescue","Pedido de socorro","Um treinador perdeu os suprimentos perto de um desfiladeiro.","road","Fazer a busca","Risco de sair ferido",54,"Você trouxe o treinador de volta em segurança.","A busca terminou sem sucesso.",{rep:11,money:220,xp:70},{damage:32,rep:-2},"Acionar uma equipe de resgate","Menos perigo",86,"A equipe local assumiu e agradeceu sua ajuda.","O resgate já estava a caminho.",{rep:5,bond:2},{xp:8}],
 ["secret","O mapa rasgado","Um mapa antigo aponta para um lugar fora das rotas conhecidas.","mystery","Seguir o mapa","Pode abrir um encontro raro",32,"Você chegou a uma área de energia incomum.","O mapa era falso e você se perdeu.",{rareNext:1,xp:45,rep:3},{damage:25,money:-120},"Mostrar o mapa à pesquisadora","Informação em troca de recurso",75,"Ela indicou um atalho útil.", "Ela não conseguiu identificar a região.",{great:1,skill:3},{xp:10}],
 ["friend","Uma promessa entre parceiros","Seu time parece cansado após uma sequência intensa de decisões.","forest","Fazer um dia de amizade","Vínculo e recuperação",82,"A equipe recuperou a confiança.","Alguns parceiros ainda ficaram inquietos.",{bond:12,heal:20},{bond:-5,heal:5},"Desafiar os próprios limites","Experiência rápida, desgaste",47,"Vocês superaram o exercício juntos.","O grupo se separou durante a atividade.",{xp:105,bond:5},{damage:27,bond:-8}],
 ["nightmarket","Mercado noturno","Uma treinadora oferece um lote de bolas de qualidade superior.","night","Negociar o lote","Preço reduzido se der certo",65,"Você conseguiu uma excelente negociação.","O pagamento foi maior que o esperado.",{great:2,money:-120},{money:-170,great:1},"Trocar informações","Recompensa mais modesta",78,"Ela entregou uma bola como agradecimento.","Não houve acordo.",{balls:2,skill:1},{xp:8}],
 ["showdown","Desafio de rua","Um treinador reúne uma multidão e pede um duelo rápido.","arena","Batalhar diante do público","Vitória ou derrota de verdade",null,"Você venceu o desafio de rua!","O adversário venceu diante da multidão.",{win:1,xp:85,money:220,rep:7,damage:12},{loss:1,xp:25,rep:-5,damage:26},"Fazer um duelo amistoso","Menos pressão",null,"A plateia gostou da demonstração.","O adversário levou a melhor.",{win:1,xp:55,damage:6},{loss:1,xp:20,damage:15}],
 ["lostroute","Rota interditada","O caminho principal foi fechado por uma obra inesperada.","road","Tentar uma trilha alternativa","Pode achar suprimentos ou se perder",53,"Você encontrou um esconderijo de itens.","A trilha levou a um beco sem saída.",{balls:3,xp:40},{money:-70,damage:14},"Ajudar na sinalização","Recompensa garantida na maioria dos casos",80,"A cidade pagou pelo seu trabalho.","A equipe de obra não precisou de ajuda.",{money:130,rep:3},{xp:10}],
 ["obsidian","A Ordem Obsidiana","Um grupo clandestino tenta recrutar treinadores habilidosos.","night","Sabotar o recrutamento","Confronto perigoso",38,"Você revelou o esquema à cidade.","O grupo tomou parte dos suprimentos.",{rep:15,money:220,xp:100},{money:-220,balls:-2,damage:30,enemy:1},"Denunciar às autoridades","Menor risco e ganho de reputação",76,"A denúncia impediu o recrutamento.","Os envolvidos desapareceram.",{rep:7,enemy:1},{rep:-2}],
 ["fake","Um falso líder","Um impostor cobra taxa para disputar uma suposta insígnia.","arena","Desmascarar o impostor","Pode recuperar dinheiro de outros",55,"A fraude foi exposta e você recebeu uma recompensa.","Ele fugiu antes de ser identificado.",{money:190,rep:10,xp:45},{rep:-3,money:-70},"Consultar a federação regional","Evita o golpe",85,"A federação confirmou a fraude.","A resposta demorou.",{rep:4,skill:2},{xp:10}],
 ["injury","Uma lesão no caminho","Um dos seus parceiros se machucou ao atravessar um terreno difícil.","forest","Continuar mesmo assim","Treino intenso, risco de agravar",40,"Seu parceiro superou a dificuldade.","A lesão se agravou.",{xp:95,bond:2},{damage:40,bond:-8},"Fazer uma recuperação com calma","Melhora a saúde",85,"O repouso ajudou a equipe.","A recuperação foi mais lenta.",{heal:28,bond:6},{heal:8,money:-70}],
 ["contest","Concurso de talentos","Uma competição avalia coordenação, estilo e laço com os parceiros.","arena","Apresentação ousada","Prêmio maior; chance depende do vínculo",52,"Sua apresentação conquistou o júri!","A coordenação falhou no último momento.",{money:310,rep:10,xp:65,bond:5},{rep:-5,bond:-4},"Apresentação simples","Menor risco e prêmio",75,"Seu time se apresentou bem.","O júri ficou indiferente.",{money:100,rep:4,bond:4},{xp:12}],
 ["challenge","Torneio relâmpago","Uma arena abre inscrições para um torneio de pequenos times.","arena","Entrar na chave principal","Vitória premia muito; derrota custa energia",null,"Você venceu o torneio relâmpago!", "Você foi eliminado e perdeu a taxa.",{win:1,money:430,rep:11,xp:120,damage:19,trophy:1},{loss:1,money:-130,damage:35,xp:30,rep:-5},"Entrar no circuito amistoso","Mais fácil e modesto",null,"Você venceu a chave amistosa.","Você caiu na primeira rodada.",{win:1,money:160,xp:65,damage:8},{loss:1,xp:18,damage:18}],
 ["trade","Uma proposta de troca","Uma treinadora oferece um parceiro por um de seus Pokémon.","road","Avaliar a proposta","Uma troca só acontece depois de confirmar",64,"A treinadora aceitou negociar com transparência.","Os termos não eram vantajosos.",{tradeNext:1,skill:2},{rep:-2},"Recusar educadamente","Preserva os laços com a equipe",91,"Sua equipe ficou feliz com a decisão.","A treinadora não gostou da recusa.",{bond:5},{rep:-1}],
 ["rumor","A criatura da neblina","Moradores viram uma criatura incomum ao amanhecer.","night","Investigar a neblina","Rara chance de novo encontro",24,"Os rastros levaram a uma presença raríssima.","A neblina o fez perder a direção.",{rareNext:1,rep:3},{damage:22,balls:-1},"Ouvir os moradores","Recebe informação e item comum",80,"Uma moradora ofereceu suprimentos.","O boato não se confirmou.",{balls:2,skill:1},{xp:10}],
 ["patrol","Patrulha de rota","Uma patrulha pede ajuda para proteger viajantes.","road","Enfrentar os invasores","Duelo com risco real",null,"Você protegeu a rota.","Você foi derrotado e perdeu parte da recompensa.",{win:1,rep:12,money:260,xp:100,damage:15},{loss:1,damage:30,rep:-5,money:-100,xp:25},"Guiar os viajantes por outro caminho","Segurança e vínculo",82,"Todos chegaram bem.","O desvio atrasou a viagem.",{rep:5,bond:5},{money:-35}],
 ["campfire","Histórias da fogueira","Treinadores trocam relatos e ensinam truques de sobrevivência.","night","Ensinar uma estratégia","Ganha respeito e experiência",66,"Sua técnica impressionou o grupo.","O grupo não concordou com sua estratégia.",{skill:4,rep:5,xp:35},{rep:-2,xp:10},"Ouvir os veteranos","Aprendizado estável",84,"Você aprendeu técnicas valiosas.","Nenhuma dica foi útil.",{skill:3,xp:25},{xp:8}],
 ["delivery","Encomenda urgente","Uma oficina oferece dinheiro para levar equipamentos a outra vila.","road","Aceitar a rota perigosa","Maior pagamento e risco",48,"A carga chegou intacta.","Você danificou parte dos equipamentos.",{money:370,xp:75},{money:-130,damage:18},"Pegar a rota longa","Menor pagamento",82,"A entrega foi concluída.","A oficina cancelou a entrega.",{money:155,xp:30},{xp:10}],
 ["evofair","Feira de itens raros","Um estande troca fichas por pedras e acessórios evolutivos.","mystery","Participar do desafio do estande","Uma chance de item evolutivo",43,"Você ganhou uma pedra de evolução.","Seu desempenho não rendeu prêmio.",{stone:1,xp:55},{xp:15,rep:-2},"Avaliar itens","Treina conhecimento",84,"Você descobriu como usar itens de evolução.","Nenhum item novo chamou sua atenção.",{skill:3},{xp:8}],
 ["news","O rival saiu no jornal","Seu rival acaba de aparecer numa matéria sobre jovens promessas.","road","Enviar um desafio público","Pode aumentar a fama",53,"Sua mensagem empolgou a comunidade.","O comentário foi interpretado como arrogância.",{rep:9,skill:2,rivalNext:1},{rep:-7,rivalNext:1},"Parabenizar o rival","Melhora sua relação",85,"O gesto abriu caminho para uma amizade.","Ele ignorou a mensagem.",{rep:4,relation:7,rival:0},{rep:-1}],
 ["egg","Um ovo em apuros","Uma criadora precisa de ajuda para transportar um ovo a um abrigo.","forest","Assumir o transporte","Ganhe confiança e suprimentos",63,"O ovo chegou protegido.","A mudança de rota custou recursos.",{rep:8,balls:3,bond:4,xp:35},{money:-110,damage:12},"Ajudar a encontrar transporte","Menor risco",86,"A criadora conseguiu transporte seguro.","O transporte só virá amanhã.",{rep:4,money:80},{xp:10}],
 ["lab","Teste de resistência","Um laboratório oferece um teste que mede a força da equipe.","mystery","Teste máximo","Experiência alta; pode esgotar",49,"Sua equipe bateu a marca do laboratório.","O teste terminou antes da meta.",{xp:125,skill:3,money:160},{damage:30,xp:20},"Teste moderado","Experiência segura",80,"A equipe completou todos os exercícios.","A equipe precisou interromper o teste.",{xp:55,bond:3},{damage:10,xp:12}],
 ["fog","O desafio do mirante","Uma escalada leva a uma vista lendária e a uma chance de achar itens.","road","Subir por uma trilha íngreme","Recompensa e risco",42,"Você encontrou um mirante com suprimentos raros.","Você escorregou e precisou voltar.",{ultra:1,xp:80,rep:5},{damage:28,potions:-1},"Usar a trilha marcada","Menor recompensa",85,"O passeio rendeu uma descoberta simples.", "A vista ficou coberta pela neblina.",{balls:2,bond:3},{xp:10}],
 ["rivalhelp","Um rival em dificuldade","Você descobre que um de seus rivais perdeu parte dos suprimentos.","road","Compartilhar recursos","Gera confiança; custa dinheiro",78,"Ele agradeceu e prometeu retribuir.","Ele desconfiou de sua oferta.",{money:-60,rep:6,rival:0,relation:14,bond:3},{money:-30,rival:0,relation:-2},"Oferecer dicas de rota","Ajuda sem custo",82,"Seu rival agradeceu a orientação.","Ele preferiu ir sozinho.",{rival:0,relation:6,rep:2},{rival:0,relation:-1}]
];
function storyEvent(s){
 const [id,title,description,scene,a,ad,ac,at,af,ag,ab,b,bd,bc,bt,bf,bg,bb]=s;
 const my=state.team[0];const target=Math.max(6,maxLevel()+1);
 const n1=ac===null?battleChance(target,pick(Object.keys(typeNames)),2):odds(ac+(id==="contest"?((my?.bond||50)-50)*.1:0));
 const n2=bc===null?battleChance(target*.85,"normal",4):odds(bc);
 return event(id,title,description,scene,[choice(a,ad,n1,at,af,ag,ab),choice(b,bd,n2,bt,bf,bg,bb),safe("Não se envolver","Você seguiu viagem sem participar.")],{tag:scene==="arena"?"Desafio":scene==="night"?"Mistério":"Acontecimento"})
}
async function tradeEvent(){
 const pool=await regionalPool(state.region),p=pick(pool),offered=makeMon(await meta(p.id,p.name),Math.max(5,maxLevel()-1)),my=state.team[0];if(!my)return wildEvent();
 return event("tradeOffer","A troca está na mesa","A proposta é "+cap(offered.name)+" pelo seu "+cap(my.name)+". Confira antes de decidir.","road",[
 choice("Confirmar troca","Recebe "+cap(offered.name)+"; entrega "+cap(my.name),90,"A troca foi concluída.","A outra treinadora cancelou a troca.",{trade:1,rep:3},{rep:-1},"trade"),
 safe("Manter meu parceiro","Você manteve seu parceiro.",{bond:4})],{mon:offered,stakeUid:my.uid,tag:"Troca"})
}
function rescueEvent(){const p=state.flags.stolen;return event("recover","O retorno da Ordem Obsidiana","Você encontrou a pista que pode devolver "+cap(p.name)+" à sua equipe.","night",[
 choice("Resgatar seu parceiro","Risco alto, envolve confronto",battleChance(14+state.steps*.35,"dark",10),"Seu parceiro foi resgatado!","O resgate falhou; a pista permanece.",{recover:1,win:1,xp:90,rep:11},{loss:1,damage:28,rep:-6}),
 opt("Solicitar ajuda aos guardas","Menos perigoso; custo de transporte",70,"A guarda recuperou seu parceiro.","A busca não encontrou o grupo.",{recover:1,money:-100,rep:4},{money:-50}),
 safe("Esperar outra oportunidade","Você adiou o resgate.")],{mon:p,tag:"Missão de resgate"})}
function enemyEvent(){const victim=state.team[0];if(!victim)return cityEvent();return event("enemyAttack","Uma emboscada inesperada","A Ordem Obsidiana reconheceu sua equipe. "+cap(victim.name)+" virou alvo do grupo.","night",[
 battleOpt("Enfrentar o grupo","Derrota: pode perder seu parceiro para o grupo",battleChance(12+state.steps*.32,"dark"),"Você repeliu o grupo!","O grupo levou "+cap(victim.name)+".", {rep:13,money:180},{steal:1,rep:-6,damage:24}),
 opt("Escapar protegendo os parceiros","Se falhar, perde suprimentos",68,"Vocês escaparam em segurança.","Os criminosos tomaram parte da mochila.",{bond:6},{balls:-3,money:-180,damage:12}),
 safe("Pedir reforços e abandonar a área","Você evitou o confronto e chamou ajuda.",{rep:2})],{mon:victim,stakeUid:victim.uid,tag:"Perigo"})
}
function careEvent(){return event("care","Pausa de recuperação","A equipe chegou ao posto de apoio antes de "+nextDestination()+". A energia é importante para vencer sem colocar a carreira em risco.","road",[
 choice("Recuperar toda a equipe","Sem custo • recuperação e confiança",100,"A equipe descansou e voltou motivada.","",{heal:100,bond:5,health:12,confidence:10,xp:45},{}),
 opt("Treino leve supervisionado","Experiência e recuperação parcial",77,"A equipe conseguiu treinar sem se esgotar.","O exercício foi interrompido, mas o repouso ajudou.",{heal:50,xp:150,skill:3,confidence:8},{heal:30,xp:75,confidence:4}),
 safe("Prosseguir com cuidado","Você aproveitou parte do descanso e continuou.",{heal:20,xp:30,confidence:3})],{tag:"Recuperação"})}
/* Progressão por capítulos. Calendário é narrativo; marcos, preparo e decisões guiam a carreira. */
function newJourney(start=0){
 const epic=state.mode==="epic";return {version:7,start,nextMilestone:start+(epic?5:4),stageLosses:0,prep:false,lastTraining:start-3,lastCare:start-9,nextEncounter:start+2,nextRival:start+6,lastRescue:start-9,epiloguePending:false,epilogueAt:0,reviewAt:start+(epic?105:76),arc:{club:false,rival:false,league:false,explore:false},trainingCount:0}
}
function ensureJourney(){
 if(!state.journey||state.journey.version!==7)state.journey=newJourney(state.steps||0);
 return state.journey
}
function nextDestination(){
 const region=regionData[state.region];
 return region.gyms[state.badges]||(state.champion?"o próximo objetivo":"a Liga regional")
}
function goalLabel(){
 const s=state,goal=s.goal;
 const unique=new Set([...s.team,...s.storage,...s.lost].map(x=>x.id)).size;
 if(goal==="collector")return Math.min(unique,12)+"/12 espécies";
 if(goal==="explorer")return Math.min(s.regions.length,3)+"/3 regiões";
 if(goal==="strategist")return s.wins+"V • "+Math.round(s.wins/Math.max(1,s.wins+s.losses)*100)+"%";
 if(goal==="specialist")return Math.min(3,s.team.filter(p=>p.level>=30).length)+"/3 no Nv. 30";
 return s.titles.length?"Título conquistado":"Conquistar a Liga"
}
function preparationEvent(rematch=false){
 const j=ensureJourney(),place=nextDestination(),names=["Treino de leitura","Sessão com um treinador local","Ajuste de ritmo da equipe","Revisão de estratégia"],idx=j.trainingCount++%names.length;
 const lead=state.team[0],leadName=lead?cap(lead.name):"a equipe";
 const desc=rematch?"Depois da derrota, você revisa o confronto em "+place+". A sessão permite recuperar energia e aumentar as chances da revanche.":"Antes de "+place+", um centro de treino oferece uma oportunidade para desenvolver "+leadName+" e os demais parceiros.";
 const variations=[
 [["Treinar contra padrões do próximo adversário","Experiência e preparação sem desgaste",100,"Você repetiu as situações difíceis até entender os movimentos.","",{xp:170,study:7,heal:28,confidence:6,skill:2}],["Tentar uma simulação avançada","Mais experiência, mas pode cansar a equipe",68,"A equipe dominou a estratégia avançada.","A simulação exigiu mais do que o previsto.",{xp:230,study:10,skill:3,heal:15,confidence:9},{xp:115,study:4,damage:10,confidence:3}]],
 [["Treinar em dupla com um veterano","Aprendizado e recuperação moderada",100,"O veterano ajudou a corrigir a técnica.","",{xp:165,study:8,heal:26,bond:4,confidence:6}],["Aceitar circuito avançado","Mais XP se der certo; esforço adicional",67,"Seu desempenho impressionou o instrutor.","Você não concluiu o circuito, mas aprendeu com os erros.",{xp:240,study:10,skill:4,confidence:8},{xp:120,study:3,damage:12}]],
 [["Trabalhar os parceiros menos experientes","Toda a equipe recebe XP e recupera energia",100,"Os parceiros mais novos acompanharam o ritmo.","",{xp:180,study:7,heal:32,bond:5,confidence:5}],["Disputar um teste de reação","Prática intensa, ganho maior ou desgaste",70,"A equipe melhorou a reação e a técnica.","O teste precisou ser interrompido.",{xp:225,study:10,skill:3,confidence:9},{xp:110,study:4,damage:8}]],
 [["Rever os resultados e ajustar o plano","Recupera a confiança e melhora a preparação",100,"Os erros da última batalha viraram um plano claro.","",{xp:155,study:9,heal:35,confidence:10}],["Testar o plano sob pressão","Mais XP, com risco de cansaço",69,"O plano funcionou em condições difíceis.","A pressão revelou pontos que ainda precisam de treino.",{xp:230,study:12,skill:3,confidence:8},{xp:120,study:4,damage:10}]]
 ];
 const options=variations[idx].map(x=>choice(x[0],x[1],x[2]===100?100:odds(x[2]),x[3],x[4],x[5],x[6]||{}));
 return event(rematch?"rematchPrep":"routePrep",names[idx]+(rematch?" • revanche":""),desc,"arena",options,{tag:rematch?"Preparação da revanche":"Desenvolvimento"})
}
function clubEvent(){
 return event("clubInvite","Uma porta se abre no clube local","Sua primeira conquista chegou ao conhecimento de um clube de treinadores. Eles oferecem um teste de admissão antes do próximo desafio.","road",[
 safe("Aceitar o convite","O clube marcou a sessão de avaliação.",{chain:"clubTrial",bond:3}),
 opt("Negociar auxílio para a jornada","Uma ajuda em troca de participação no clube",70,"O clube ofereceu suprimentos e chamou você para treinar.","O clube não tem verba, mas mantém o convite.",{chain:"clubTrial",money:160,balls:2},{chain:"clubTrial"}),
 safe("Seguir sem apoio","Você prefere desenvolver a equipe de forma independente.",{xp:55,confidence:3})],{tag:"Capítulo • apoio local"})
}
function clubTrialEvent(){
 return event("clubTrial","O teste do clube","O instrutor observou sua equipe e propôs dois caminhos: aprender em conjunto ou tentar o circuito avançado.","arena",[
 safe("Treinar com os membros do clube","Você aprendeu movimentos e ganhou auxílio pela participação.",{xp:180,study:5,heal:20,balls:2,confidence:7,money:90,mentor:1}),
 opt("Tentar o circuito avançado","Recompensa maior, risco de desgaste",65,"O clube reconheceu sua técnica e ofereceu um pequeno bônus.","Você não completou o circuito, mas recebeu orientações.",{xp:240,study:8,money:210,rep:5,mentor:1},{xp:125,study:3,damage:10})],{tag:"Capítulo • treinamento"})
}
function rivalPromiseEvent(){
 const r=state.rivals[1];
 return event("rivalPromise","Uma proposta de "+r.name,r.name+" reconheceu seu avanço e quer saber se vocês podem aprender juntos antes do próximo desafio. A resposta mudará a relação entre vocês.","road",[
 safe("Treinar juntos","Você aceitou marcar um treino técnico em dupla.",{rival:1,relation:14,chain:"rivalPractice"}),
 opt("Propor uma disputa amistosa","Uma batalha em vez de uma parceria",75,"Seu rival aceitou uma disputa em condições justas.","O rival não gostou do tom, mas aceitou o desafio.",{rival:1,relation:6,chain:"rivalDuel"},{rival:1,relation:-6,chain:"rivalDuel"}),
 safe("Recusar, sem criar atrito","Vocês seguiram em rotas diferentes.",{rival:1,relation:-1,xp:45})],{tag:"Capítulo • rivalidade"})
}
function rivalPracticeEvent(){
 const r=state.rivals[1];
 return event("rivalPractice","O treino combinado",r.name+" apareceu no local combinado. Vocês ensinaram estratégias um ao outro e trocaram experiências das últimas batalhas.","arena",[
 safe("Praticar em dupla","O treino aumentou a confiança da equipe.",{xp:190,study:7,heal:24,confidence:9,rival:1,relation:8,skill:3}),
 opt("Testar a estratégia do rival","Aprendizado maior, com risco de desgaste",68,"Você descobriu uma abordagem de combate mais eficiente.","A estratégia não combinava com sua equipe, mas trouxe experiência.",{xp:240,study:9,rival:1,relation:5,skill:4},{xp:120,study:4,damage:8})],{tag:"Capítulo • parceria"})
}
function leagueInvitation(){
 return event("leagueInvite","A classificação para a Liga","Com todas as conquistas regionais, você recebeu a confirmação de que pode disputar a Liga. A equipe de apoio oferece uma última preparação.","arena",[
 safe("Fazer a preparação oficial","Você chegou à competição descansado e com um plano.",{xp:180,study:9,heal:55,confidence:8,health:8}),
 opt("Treinar com um finalista veterano","Mais experiência; teste exigente",72,"O veterano aprovou seu preparo.","O treino foi intenso, mas você levou dicas úteis.",{xp:260,study:12,heal:30,confidence:10},{xp:130,study:5,heal:14,confidence:4}),
 safe("Entrar direto na competição","Você decidiu preservar seus recursos e seguir para a Liga.",{heal:20,confidence:4,xp:60})],{tag:"Capítulo • Liga"})
}
function epilogueEvent(){
 const success=goalReached(state),goal=goalNames[state.goal]||"Campeão";
 const options=[safe(success?"Concluir minha carreira":"Encerrar com este legado",success?"Você concluiu seu objetivo e decidiu registrar a trajetória.":"Você decidiu registrar as conquistas desta jornada.",{retire:1,finishChapter:1})];
 if(!success)options.unshift(safe("Continuar buscando o objetivo","Você decidiu dedicar o próximo capítulo ao objetivo de "+goal+".",{focus:1,heal:35,confidence:5}));
 else options.push(safe("Continuar a aventura","Você decidiu disputar novos desafios, sem encerrar agora.",{focus:1,heal:25}));
 const unvisited=Object.keys(regionData).filter(r=>!state.regions.includes(r));
 for(const r of (state.goal==="explorer"?unvisited.slice(0,3):unvisited.slice(0,2)))options.push(safe("Viajar para "+r,"Uma nova região começa. As conquistas atuais permanecem no histórico de títulos.",{travel:r}));
 return event("epilogue",success?"Seu objetivo foi alcançado!":"O título abriu um novo capítulo","Você venceu a Liga de "+state.region+". "+(success?"O legado está pronto para ser registrado no ranking.":"Seu objetivo é "+goal+"; progresso: "+goalLabel()+". Você pode continuar a busca ou encerrar com orgulho."),"arena",options,{tag:"Conclusão da jornada"})
}
function reviewEvent(){
 return event("review","Hora de avaliar a trajetória","Você completou uma etapa longa da carreira. Conquistas: "+state.badges+"/"+regionData[state.region].gyms.length+" • objetivo: "+goalLabel()+". Você pode continuar com a equipe ou registrar seu legado agora.","road",[
 safe("Continuar rumo ao próximo marco","Você decidiu seguir com a jornada.",{extend:1,heal:24,confidence:5}),
 safe("Registrar meu legado","Você encerrou esta etapa por decisão própria.",{retire:1})],{tag:"Ponto de decisão"})
}
function exploreEvent(){
 const options=[safe("Permanecer na região","Você decidiu completar as conquistas daqui primeiro.",{xp:60})];
 for(const r of Object.keys(regionData).filter(x=>!state.regions.includes(x)).slice(0,3))options.push(safe("Viajar para "+r,"Você iniciou outra etapa. O progresso regional atual dará lugar aos desafios da nova região.",{travel:r}));
 return event("explore","Uma ligação para outras regiões","Há uma rota para conhecer novos lugares. Seu objetivo de explorar está em "+goalLabel()+". Seguir viagem reinicia as conquistas da região atual, mas mantém o time, as estatísticas e os títulos já obtidos.","road",options,{tag:"Objetivo • exploração"})
}
function routeStory(){
 const j=ensureJourney(),early=state.badges<2,late=state.badges>=regionData[state.region].gyms.length-1;
 const wanted=state.money<240?["delivery","research","sponsor","festival","rescue"]:state.team.some(p=>p.hp<55)?["medicine","friend","rivalhelp","campfire","research"]:early?["festival","mentor","race","research","campfire","abandoned","delivery","rivalhelp","bridge","secret","trade"]:late?["press","challenge","lab","rivalhelp","showdown","patrol","contest","research","evofair","obsidian","sponsor"]:["sponsor","lab","challenge","trade","secret","contest","race","research","evofair","rescue","news","obsidian","relic","rivalhelp","fake","storm","ruins","patrol"];
 const fresh=stories.filter(x=>wanted.includes(x[0])&&!state.seen.includes(x[0])&&!state.recent.includes(x[0]));
 const unseen=stories.filter(x=>!state.seen.includes(x[0])&&!state.recent.includes(x[0]));
 const fallback=stories.filter(x=>wanted.includes(x[0])&&!state.recent.includes(x[0]));
 return storyEvent(pick(fresh.length?fresh:unseen.length?unseen:fallback.length?fallback:stories))
}
function updateJourney(c,success,effects){
 const j=ensureJourney(),id=current.id,fx=success?c.good:c.bad,epic=state.mode==="epic";
 if(fx.chain)pending={type:fx.chain};
 if(fx.focus){j.epiloguePending=false;j.epilogueAt=state.steps+(epic?9:6)}
 if(fx.extend)j.reviewAt=state.steps+(epic?35:25);
 if(fx.travel)return;
 if(id==="routePrep"||id==="rematchPrep"||id==="clubTrial"||id==="rivalPractice"||id==="leagueInvite"){j.lastTraining=state.steps;j.prep=false}
 if(id==="care")j.lastCare=state.steps;
 if((id==="wild"||id==="legend")&&!pending)j.nextEncounter=state.steps+(state.goal==="collector"?3:state.team.length<3?4:epic?8:6);
 if(id==="recover")j.lastRescue=state.steps;
 if(id==="gym"||id==="league"){
  const advanced=success&&(c.good.badge||c.good.league);
  if(advanced){
   j.stageLosses=0;j.prep=false;j.nextMilestone=state.steps+(id==="league"?(epic?4:2):(epic?4:3));
   if(state.champion&&id==="league"){j.epiloguePending=true;j.epilogueAt=state.steps}
  }else{
   if(c.battle&&!success){j.stageLosses++;const old=state.gymStudy;state.gymStudy=Math.min(20,state.gymStudy+3);effects.push("Revanche: +"+(state.gymStudy-old)+" preparação");j.prep=true}
   else j.prep=state.team.every(p=>p.hp<60)||maxLevel()<stageLevel(id==="league");
   j.nextMilestone=state.steps+(epic?2:1)+(j.prep?1:0);
  }
 }
 if(id==="epilogue"){j.epiloguePending=false;if(!fx.retire&&!fx.travel)j.epilogueAt=state.steps+(epic?9:6)}
}
async function generateEvent(force=null){
 if(!state||state.ended||locked)return;
 ensureJourney();locked=true;renderSidebars();$("battle-controls").hidden=true;$("event-title").textContent="Explorando a região...";$("event-description").textContent="";$("event-choices").innerHTML="";$("event-outcome").innerHTML="";
 try{
  const j=ensureJourney(),count=state.steps,limit=regionData[state.region].gyms.length,last=state.recent.at(-1),epic=state.mode==="epic";
  let next=null;
  if(force==="meet")next=meetEvent();
  else if(pending){
   const task=pending;pending=null;
   if(task.type==="wild")next=await wildEvent(task.mon,task.rare);
   else if(task.type==="rare")next=await surpriseEvent(true);
   else if(task.type==="trade")next=await tradeEvent();
   else if(task.type==="rivalDuel")next=await rivalEvent(false,1);
   else if(task.type==="rival")next=await rivalEvent();
   else if(task.type==="clubTrial")next=clubTrialEvent();
   else if(task.type==="rivalPractice")next=rivalPracticeEvent()
  }
  if(!next){
   if(!state.team.length&&state.storage.length)state.team.push(state.storage.shift());
   if(!state.team.length&&state.flags.stolen)next=rescueEvent();
   else if(!state.team.length){endCareer("Você perdeu todos os seus parceiros.");return}
   else if(state.flags.stolen&&count-j.lastRescue>=4&&last!=="recover")next=rescueEvent();
   else if(state.health<38&&last!=="trainerInjury")next=injuryEvent();
   else if(state.money<70&&last!=="crisis")next=crisisEvent();
   else if(state.team.every(p=>p.hp<24))next=careEvent();
   else if(j.epiloguePending||(state.champion&&count>=j.epilogueAt))next=epilogueEvent();
   else if(count>=j.reviewAt&&last!=="review")next=reviewEvent();
   else if(j.prep){next=preparationEvent(true)}
   else if(state.badges>=limit&&!state.champion&&!j.arc.league){j.arc.league=true;next=leagueInvitation();j.nextMilestone=Math.max(j.nextMilestone,count+1)}
   else if(!state.champion&&count>=j.nextMilestone){next=state.badges>=limit?await leagueEvent():await gymEvent()}
   else if(!j.arc.club&&state.badges>=1){j.arc.club=true;next=clubEvent()}
   else if(!j.arc.rival&&state.badges>=Math.ceil(limit/2)){j.arc.rival=true;next=rivalPromiseEvent()}
   else if(state.goal==="explorer"&&!j.arc.explore&&state.badges>=Math.min(3,limit)&&state.regions.length<3){j.arc.explore=true;next=exploreEvent()}
   else if(count-j.lastCare>=5&&state.team.some(p=>p.hp<22)&&state.team.filter(p=>p.hp>50).length<2)next=careEvent();
   else if(state.team.some(p=>p.bond<20)&&!state.recent.includes("trust"))next=trustEvent();
   else if(state.flags.enemy&&!state.flags.stolen&&!state.recent.includes("enemyAttack")&&count>5&&count%13===0)next=enemyEvent();
   else if(state.champion&&state.goal==="specialist"&&count-j.lastTraining>=2)next=preparationEvent();
   else if(state.champion&&state.goal==="strategist"&&count>=j.nextRival){j.nextRival=count+3;next=await rivalEvent()}
   else if(state.balls+state.great+state.ultra===0&&state.money>=90&&!state.recent.includes("supplies"))next=cityEvent();
   else if(count>=j.nextEncounter&&state.balls+state.great+state.ultra>0&&(state.team.length<4||state.goal==="collector"||Math.random()<.58)&&!["wild","legend","surprise"].includes(last)){
    j.nextEncounter=count+(state.goal==="collector"?3:state.team.length<3?(epic?5:4):(epic?9:7));next=await wildEvent(null,false)
   }
   else if(count-j.lastTraining>=(epic?7:5)){next=preparationEvent()}
   else if(count>=j.nextRival&&!state.recent.includes("rival")&&!state.recent.includes("stake")){
    j.nextRival=count+(epic?9:8);next=await rivalEvent(state.badges>=2&&state.team.length>=3&&Math.random()<.16)
   }
   else next=routeStory();
  }
  current=next;prepareBattle(current);result=null;state.recent.push(current.id);state.recent=state.recent.slice(-10);if(!state.seen.includes(current.id))state.seen.push(current.id);
  renderEvent();renderSidebars();save();
 }catch(e){console.error(e);$("event-title").textContent="A rota ficou indisponível";$("event-description").textContent="A conexão com os dados falhou. Você pode tentar novamente sem perder a carreira.";$("event-choices").innerHTML='<button class="btn primary" id="retry-event">Tentar novamente</button>';$("retry-event").onclick=()=>generateEvent(force)}
 finally{locked=false;if(state&&!state.ended)renderSidebars()}
}
function renderSidebars(){
 if(!state)return;
 $("career-location").textContent=state.region.toUpperCase()+" • DIA "+state.day;
 $("career-heading").textContent=state.champion?"Campeão regional":state.badges===0?"O início da aventura":state.badges===regionData[state.region].gyms.length?"A busca pelo título":"Rumo a "+nextDestination();
 const total=regionData[state.region].gyms.length, progress=Math.round(state.badges/total*100);$("career-progress-label").textContent=state.champion?"Liga conquistada":state.badges===total?"Liga regional • fase "+(state.league+1)+"/4":careerEra()+" • conquistas regionais";$("career-progress-percent").textContent=state.badges+"/"+total;$("career-progress-fill").style.width=progress+"%";
 $("profile").innerHTML='<div class="profile-name">'+esc(state.name)+'</div><p class="profile-meta">'+state.age+' anos · '+esc(state.region)+' · '+(state.mode==="epic"?"Jornada Épica":"Normal")+'</p><div class="mini-stats">'+[["Saúde",state.health+"%"],["Confiança",state.confidence+"%"],["Moedas",state.money],["Reputação",state.reputation],["Poké Bolas",state.balls],["Great / Ultra",state.great+" / "+state.ultra],["Poções",state.potions],["Técnica",state.skill]].map(([l,v])=>'<div class="mini-stat"><span>'+l+'</span><strong>'+v+'</strong></div>').join("")+'</div>';
 $("team-count").textContent=state.team.length+"/6";$("team").innerHTML=Array.from({length:6},(_,i)=>{const p=state.team[i];return p?'<div class="party-member" title="HP '+p.hp+'% · Vínculo '+p.bond+' · XP '+p.xp+'"><div>'+img(p)+'</div><div class="party-info"><div class="party-name"><strong>'+esc(cap(p.name))+(p.shiny?" ✦":"")+'</strong><small>Nv. '+p.level+'</small></div><div class="hp-track"><i style="width:'+p.hp+'%;background:'+(p.hp<35?"var(--red)":"var(--green)")+'"></i></div><div class="xp-track"><i style="width:'+Math.min(100,p.xp/xpNeed(p)*100)+'%"></i></div></div></div>':'<div class="party-member empty"><span>+</span><span>Espaço livre</span></div>'}).join("");
 const r=regionData[state.region];$("badge-count").textContent=state.badges+"/"+r.gyms.length;
 $("badges").innerHTML=r.gyms.map((g,i)=>'<div class="badge-slot '+(i<state.badges?"won":"")+'" title="'+esc(g)+'"><strong>'+(i<state.badges?"✦":"◇")+'</strong><small>'+esc(g)+'</small></div>').join("");
 $("rivals").innerHTML=state.rivals.map(r=>'<div class="rival"><div class="rival-avatar">'+esc(r.name.slice(0,1))+'</div><div><strong>'+esc(r.name)+'</strong><small>'+esc(r.personality)+' · '+r.badges+' '+(state.region==="Alola"?"provações":"insígnias")+'</small><div class="rival-pokemon">'+r.team.map(p=>img(p)).join("")+'<small>'+r.wins+'V '+r.losses+'D</small></div></div></div>').join("");
 $("career-stats").innerHTML=[["Vitórias",state.wins],["Derrotas",state.losses],["Capturas",state.captures],["Evoluções",state.evolutions],["Adversidades",state.failures],["Parceiros perdidos",state.lost.length],["Armazenamento",state.storage.length],["Títulos regionais",state.titles.length],["Liga",state.champion?"Campeão":state.league+"/4"],["Objetivo",goalLabel()]].map(([l,v])=>'<div class="stat-row"><span>'+l+'</span><b>'+v+'</b></div>').join("");
 $("history").innerHTML=state.history.slice(0,12).map(h=>'<div class="history-entry '+h.kind+'"><span>DIA '+h.day+'</span>'+esc(h.text)+'</div>').join("");
 $("storage-btn").textContent="Armazenamento ("+state.storage.length+")";
 $("potion-btn").disabled=locked||!result||state.potions<=0||!state.team.some(p=>p.hp<100);$("shop-btn").disabled=locked||!result;$("storage-btn").disabled=locked||!result;$("retire-btn").disabled=locked;
}
function renderEvent(){
 const e=current;if(!e)return;
 const p=e.battleEnemy||e.mon,lead=state.team[0];const versus=!!e.battleEnemy;
 $("event-scene").innerHTML='<img class="scene-bg" src="'+scenes[e.scene]+'" alt="" onerror="this.remove()">'+(p?(versus&&lead?img(lead,"scene-art opponent")+'<span class="scene-vs">VS</span>':'')+img(p,"scene-art"):'<span class="scene-symbol">'+sceneSymbol[e.scene]+'</span>')+'<div class="scene-label"><span>'+esc(e.tag||"Jornada")+'</span><strong>'+esc(p?cap(p.name):e.title)+'</strong></div>'+(p&&["wild","legend"].includes(e.id)?'<span class="scene-hp">Nv. '+p.level+' · HP '+p.hp+'%</span>':"");
 $("event-tag").textContent=(e.tag||"Acontecimento")+" · "+careerEra();renderBattleControls(e);
 $("event-title").textContent=e.title;$("event-description").textContent=e.description;
 $("event-choices").hidden=false;
 $("event-choices").innerHTML=e.choices.map((c,i)=>'<button class="choice" data-choice="'+i+'" '+(result||e.committed||c.battle&&!state.team[0]?.hp?"disabled":"")+'><span class="choice-index">'+(i+1)+'</span><span class="choice-text"><strong>'+esc(c.label)+'</strong><small>'+esc(c.detail)+'</small></span><span class="odds"><span class="odds-pair"><span class="odds-tile odds-win'+(c.chance===0?' impossible':'')+'"><small>Sorte</small><strong>'+c.chance+'%</strong></span><span class="odds-tile odds-loss'+(c.chance===100?' impossible':'')+'"><small>Azar</small><strong>'+(100-c.chance)+'%</strong></span></span><span class="odds-bar" aria-hidden="true"><i style="width:'+c.chance+'%"></i></span><span class="odds-status" aria-hidden="true"></span></span></button>').join("");
 $("event-choices").querySelectorAll("button").forEach(b=>b.onclick=()=>resolveChoice(+b.dataset.choice));
 $("event-outcome").innerHTML="";if(result)renderResult();
}
function openAnimation(html){$("animation-content").innerHTML=html;const d=$("animation-dialog");if(!d.open)d.showModal()}
function closeAnimation(){const d=$("animation-dialog");if(d.open)d.close()}
const reduced=()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches;
async function animateLuck(c,roll,success){
 // Sorteio já resolvido por resolveChoice: a roleta só mostra seu resultado.
 const selected=$("event-choices").querySelector(".choice.selected");
 if(!selected)return;
 const odds=selected.querySelector(".odds");
 const status=selected.querySelector(".odds-status");
 const target=success?"win":"loss";
 selected.classList.add("rolling");
 status.textContent="Sorteando…";
 function illuminate(side){odds.dataset.luck=side}
 if(c.chance===0||c.chance===100){
  illuminate(target);
  await sleep(100);
 }else{
  // A indicação discreta alterna em ambos os modos. A preferência do
  // sistema continua desativando movimentos e transições CSS.
  const waits=state.mode==="normal"?[145,190,245]:[205,255,330];
  let side=target==="win"?"loss":"win";
  for(const ms of waits){
   illuminate(side);
   status.textContent=side==="win"?"Sorte…":"Azar…";
   await sleep(ms);
   side=side==="win"?"loss":"win";
  }
 }
 illuminate(target);
 selected.classList.remove("rolling");
 selected.classList.add(success?"resolved-win":"resolved-loss");
 status.textContent=(success?"✓ Deu certo":"× Deu errado")+" · "+roll+"/100";
 await sleep(c.chance===0||c.chance===100?110:190);
}
async function animateCapture(p,success){
 openAnimation('<div class="eyebrow" style="justify-content:center">TENTATIVA DE CAPTURA</div><h2>'+esc(cap(p.name))+'</h2><div class="capture-stage throw" id="capture-stage">'+img(p)+'<div class="capture-orb"></div></div><p id="capture-caption">A bola atravessa a arena...</p>');
 const stage=$("capture-stage"),caption=$("capture-caption");
 await sleep(reduced()?10:850);stage.className="capture-stage shake";caption.textContent="A bola está se movendo...";await sleep(reduced()?10:1550);
 stage.className="capture-stage "+(success?"caught":"escaped");caption.className=success?"positive":"negative";caption.textContent=success?"CAPTURA CONFIRMADA!":"ESCAPOU!";await sleep(reduced()?10:750);closeAnimation()
}
async function animateEvolution(before,after){openAnimation('<div class="eyebrow" style="justify-content:center">EVOLUÇÃO</div><h2>'+esc(cap(before.name))+' está evoluindo!</h2><div class="evolution-stage">'+img(before,"from")+img(after,"to")+'</div><p>'+esc(cap(before.name))+' → '+esc(cap(after.name))+'</p>');await sleep(reduced()?20:1750);closeAnimation()}
async function animateBadge(city){openAnimation('<div class="eyebrow" style="justify-content:center">CONQUISTA REGIONAL</div><h2>'+esc(city)+'</h2><div class="badge-stage"><span class="badge-symbol">✦</span></div><p class="positive">'+(state.region==="Alola"?"PROVAÇÃO CONCLUÍDA":"INSÍGNIA CONQUISTADA")+'</p>');await sleep(reduced()?20:1600);closeAnimation()}
function xpNeed(p){return Math.round(62+2.6*p.level+.065*p.level*p.level)}
async function evolvePokemon(p,trigger="level-up"){
 // A failed metadata lookup must not permanently discard evolution conditions.
 if(trigger==="level-up"&&p.level>=12&&p.evolutionKnown!==true&&!apiOffline&&(p.evolutionRetryAt??-1)<=state.steps){
  p.evolutionRetryAt=state.steps+8;
  try{
   let url=p.evolutionUrl;
   if(!url){const species=await api(base+"pokemon-species/"+p.id,2500);url=species.evolution_chain?.url}
   if(url){const chain=await loadEvolutionChain(url);p.evolutions=evolutionOptions(chain.chain,p.id);p.evolutionKnown=true;p.evolutionUrl=url}
  }catch{}
 }
 let options=(p.evolutions||[]).filter(e=>e.trigger===trigger&&!e.special&&(!e.level||p.level>=e.level)&&(!e.happiness||p.bond>=Math.round(e.happiness/255*100))&&(!e.held));
 if(trigger==="level-up")options=options.filter(e=>e.level>0||e.happiness>0);
 if(!options.length)return null;
 const e=options[0],before={...p},data=await meta(e.id,e.name);Object.assign(p,data,{evolutionKnown:data.evolutionKnown===true,evolutionUrl:data.evolutionUrl||null});p.evolutionRetryAt=0;state.evolutions++;history(cap(before.name)+" evoluiu para "+cap(p.name)+"!","good");return [before,{...p}]
}
async function trainAll(xp,effects,evoList){
 const c=current?.choices?.[current.committed?.index],battle=!!c?.battle,isNormal=state.mode==="normal";
 const reward=Math.max(24,xp),mult=isNormal?1.07:.94,top=maxLevel();
 for(const [i,p] of state.team.entries()){
  if(p.level>=100)continue;
  const previous=p.level,share=i===0?1:(battle ? .48 : .82),catchup=clamp(1+(top-p.level)*.035,1,1.40);
  p.xp=(p.xp||0)+Math.round(reward*mult*share*catchup);
  // All active partners learn; even the defeated fighter earns experience.
  let checks=0;
  while(p.xp>=xpNeed(p)&&p.level<100&&checks++<4){p.xp-=xpNeed(p);p.level++;const evolved=await evolvePokemon(p);if(evolved)evoList.push(evolved)}
  if(p.level===previous&&p.evolutions?.length){const evolved=await evolvePokemon(p);if(evolved)evoList.push(evolved)}
  if(p.level>previous){effects.push(cap(p.name)+" +"+(p.level-previous)+" nível(is)");history(cap(p.name)+" alcançou o nível "+p.level,"good")}
 }
}
function takeMon(uid){let i=state.team.findIndex(p=>p.uid===uid);return i>=0?state.team.splice(i,1)[0]:null}
function addMon(p){const m=makeMon(p,p.level);m.hp=Math.max(30,p.hp||100);m.bond=50;m.shiny=p.shiny||m.shiny;if(state.team.length<6)state.team.push(m);else state.storage.push(m);return m}
function addEffect(effects,label,before,after){const delta=after-before;if(delta)effects.push((delta>0?"+":"")+delta+" "+label)}
async function applyEffects(f,effects,evoList){
 const fields={money:"moedas",rep:"reputação",skill:"técnica",balls:"Poké Bolas",great:"Great Balls",ultra:"Ultra Balls",potions:"poções",stone:"itens evolutivos"};
 for(const [k,label] of Object.entries(fields)){if(!f[k])continue;const key=k==="rep"?"reputation":k;const old=state[key];state[key]=clamp(old+f[k],0,["reputation","skill"].includes(key)?100:999999);addEffect(effects,label,old,state[key])}
 if(f.win){state.wins+=f.win;effects.push("+"+f.win+" vitória")}
 if(f.loss){state.losses+=f.loss;effects.push("+"+f.loss+" derrota")}
 if(f.heal){state.team.forEach(p=>p.hp=clamp(p.hp+f.heal,0,100));effects.push("+"+f.heal+"% recuperação")}if(f.damage){const targets=current?.choices?.[current.committed?.index]?.battle?state.team.slice(0,1):state.team;targets.forEach(p=>p.hp=clamp(p.hp-f.damage,0,100));effects.push("-"+f.damage+"% HP "+(targets.length===1?"do parceiro":"da equipe"))}
 if(f.bond){state.team.forEach(p=>p.bond=clamp(p.bond+f.bond,0,100));effects.push((f.bond>0?"+":"")+f.bond+" vínculo")}
 if(f.study){const before=state.gymStudy;state.gymStudy=clamp(state.gymStudy+f.study,0,20);if(state.gymStudy>before)effects.push("Preparação +"+(state.gymStudy-before))}
 if(f.capture){const p=addMon(current.mon);state.captures++;effects.push(cap(p.name)+(state.team.includes(p)?" entrou na equipe":" foi para o armazenamento"))}
 if(f.wildEscape){state.escapes++;effects.push("Encontro encerrado")}
 if(f.weaken||f.retryWild){const p={...current.mon,attempts:(current.mon.attempts||0)+(f.attempt||0),hp:f.weaken?Math.max(10,current.mon.hp-42):current.mon.hp};pending={type:"wild",mon:p,rare:current.rare};if(f.weaken)effects.push("HP selvagem: "+p.hp+"%")}
 if(f.reveal){pending={type:"wild",mon:current.hiddenMon,rare:current.rare};effects.push("Encontro revelado")}
 if(f.health){state.health=clamp(state.health+f.health,0,100);effects.push("Saúde: "+state.health+"%")}if(f.confidence){const before=state.confidence;state.confidence=clamp(before+f.confidence,0,100);addEffect(effects,"confiança",before,state.confidence)}
 if(f.relief)state.crisis=0;
 if(f.travel){state.region=f.travel;if(!state.regions.includes(f.travel))state.regions.push(f.travel);state.badges=0;state.league=0;state.champion=false;state.gymStudy=0;state.rivals.forEach(r=>r.badges=0);state.seen=[];state.recent=[];state.journey=newJourney(state.steps);}
 if(f.rareNext){pending={type:"rare"};effects.push("Novo local desbloqueado")}
 if(f.tradeNext){pending={type:"trade"};effects.push("Proposta de troca desbloqueada")}
 if(f.rivalNext)pending={type:"rival"};
 if(f.enemy)state.flags.enemy=true;
 if(f.mentor){state.flags.mentor=true;recordNews("Um mentor acompanha o crescimento de "+state.name+".")}
 if(f.ally){state.flags.ally=true;recordNews("Uma aliança entre treinadores foi anunciada.")}
 if(f.departure){const p=state.team.find(x=>x.bond<30);if(p){takeMon(p.uid);state.lost.push(p);effects.push(cap(p.name)+" decidiu deixar a equipe.")}}
 const r=state.rivals[f.rival??current.rival??0];
 if(f.rival!==undefined){if(f.win)r.losses+=f.win;if(f.loss)r.wins+=f.loss}
 if(f.relation)r.relation=clamp(r.relation+f.relation,-100,100);
 if(f.stakeWin){const i=r.team.findIndex(p=>p.uid===current.mon.uid);const p=i>=0?r.team.splice(i,1)[0]:current.mon;addMon(p);effects.push("Você ganhou "+cap(p.name));if(!r.team.length)r.team.push(makeMon(starters[0]||Object.values(localDex)[0],Math.max(5,maxLevel()-2)))}
 if(f.stakeLoss){const p=takeMon(current.stakeUid);if(p){state.lost.push(p);r.team.push(p);if(r.team.length>6)r.team.shift();effects.push("Você perdeu "+cap(p.name))}}
 if(f.trade){const p=takeMon(current.stakeUid);if(p){const received=addMon(current.mon);const evolved=await evolvePokemon(received,"trade");if(evolved){evoList.push(evolved);effects.push("Evolução por troca");}effects.push("Troca concluída: "+cap(p.name)+" → "+cap(current.mon.name))}}
 if(f.steal){const p=takeMon(current.stakeUid);if(p){state.flags.stolen=p;state.flags.enemy=true;state.lost.push(p);effects.push(cap(p.name)+" foi levado; missão de resgate aberta")}}
 if(f.recover&&state.flags.stolen){const p=state.flags.stolen;addMon(p);state.lost=state.lost.filter(x=>x.uid!==p.uid);delete state.flags.stolen;effects.push(cap(p.name)+" voltou à sua equipe")}
 if(f.badge){state.badges=Math.min(regionData[state.region].gyms.length,state.badges+1);state.gymStudy=0;effects.push("+"+1+" conquista regional")}
 if(f.league){state.league++;state.gymStudy=0;if(state.league>=4){state.champion=true;if(!state.titles.includes(state.region))state.titles.push(state.region);history("Você conquistou a Liga regional!","good");effects.push("CAMPEÃO REGIONAL")}else effects.push("Avançou na Liga")}
 if(f.leagueReset){effects.push("Repescagem: etapa preservada")}
 if(f.trophy)state.championships+=f.trophy;
 if(f.retire)state.flags.retire=true;
 await trainAll(f.xp||0,effects,evoList);
}
async function advanceRivals(){
 if(state.steps%5!==0)return;
 const capLevel=Math.min(95,maxLevel()+(state.difficulty==="hard"?4:2));
 for(const r of state.rivals){
  if(Math.random()<.59){r.wins++;for(const p of r.team){if(p.level<capLevel)p.level=Math.min(capLevel,p.level+rand(1,2));const e=p.evolutions?.find(x=>x.trigger==="level-up"&&x.level&&x.level<=p.level&&!x.special);if(e&&metaCache.has(e.id)){const before=p.uid;Object.assign(p,metaCache.get(e.id),{uid:before})}}}else r.losses++;
  if(state.steps%15===0&&r.badges<Math.min(regionData[state.region].gyms.length,state.badges+1)&&Math.random()<.65){r.badges++;recordNews(r.name+" conquistou uma nova conquista regional.");}
  // Use already loaded species to keep background progress fast, never wait on three remote requests.
  if(r.team.length<Math.min(6,2+Math.floor(state.badges/2))&&state.steps%15===0&&Math.random()<.55){const cached=[...metaCache.values()].filter(x=>!x.legendary&&!x.mythical&&!r.team.some(y=>y.id===x.id));if(cached.length)r.team.push(makeMon(pick(cached),Math.max(5,Math.min(capLevel,(r.team[0]?.level||5)-2))))}
 }
}
async function resolveChoice(index){
 if(locked||result||!current||!state)return;const c=current.choices[index];if(!c||c.battle&&!state.team[0]?.hp)return;
 for(const [key,n] of Object.entries(c.cost||{}))if(state[key]<n){toast("Suprimentos insuficientes.");return}
 locked=true;$("event-choices").querySelectorAll("button").forEach((b,i)=>{b.disabled=true;b.classList.toggle("selected",i===index)});renderSidebars();
 if(current.committed&&current.committed.index!==index){locked=false;return}if(!current.committed){current.committed={index,roll:rand(1,100)};save()}const roll=current.committed.roll,success=roll<=c.chance,effects=[],evolutions=[],checkpoint=JSON.stringify({state,current,pending});
 try{
  for(const [key,n] of Object.entries(c.cost||{})){state[key]-=n;effects.push("-"+n+" "+({balls:"Poké Bola",great:"Great Ball",ultra:"Ultra Ball"}[key]||key))}
  await animateLuck(c,roll,success);if(c.kind==="capture")await animateCapture(current.mon,success);
  await applyEffects(success?c.good:c.bad,effects,evolutions);
  state.steps++;if(success)state.successes++;else state.failures++;updateCareer(c,success,effects);updateJourney(c,success,effects);
  const message=success?c.goodText:c.badText;history(message,success?"good":"bad");
  if(success&&c.kind==="badge")await animateBadge(regionData[state.region].gyms[state.badges-1]);
  for(const [before,after] of evolutions)await animateEvolution(before,after);
  // Progressão dos rivais em segundo plano, aguardada para salvar dados completos.
  await advanceRivals();
  result={success,roll,chance:c.chance,message,effects,index};save();renderResult();
 }catch(error){console.error(error);({state,current,pending}=JSON.parse(checkpoint));locked=false;result=null;renderEvent();save();$("event-outcome").innerHTML='<p>Não foi possível concluir. Seu sorteio está preservado.</p><button id="retry-choice" class="btn secondary">Tentar novamente</button>';$("retry-choice").onclick=()=>resolveChoice(index)}
 finally{locked=false;renderSidebars();closeAnimation()}
}
function renderResult(){
 $("battle-controls").hidden=true;
 if(!result)return;const r=result;
 const choiceLabel=current?.choices?.[r.index]?.label||"Sua decisão";
 $("event-choices").hidden=true;
 $("event-outcome").innerHTML='<div class="result '+(r.success?"good":"bad")+'"><div class="result-heading"><span class="result-symbol" aria-hidden="true">'+(r.success?"✓":"×")+'</span><div><div class="result-choice">'+esc(choiceLabel)+'</div><h3>'+(r.success?"Deu certo!":"Deu errado!")+'</h3></div></div><p>'+esc(r.message)+'</p><div class="result-effects"><span class="effect-chip">Sorteio '+r.roll+'/100 • chance '+r.chance+'%</span>'+r.effects.map(x=>'<span class="effect-chip">'+esc(x)+'</span>').join("")+'</div><button class="btn primary" id="continue-career">'+(state.flags.retire||state.flags.endReason?"Ver legado →":"Continuar jornada →")+'</button></div>';
 $("continue-career").onclick=continueCareer;$("event-choices").querySelectorAll("button").forEach((b,i)=>{b.disabled=true;b.classList.toggle("selected",i===r.index)});
}
function continueCareer(){
 if(locked||!result)return;
 if(state.flags.retire){endCareer(current?.id==="epilogue"&&goalReached(state)?"Objetivo alcançado. Você concluiu a jornada.":"Você decidiu encerrar sua trajetória.");return}
 if(!state.team.length&&!state.storage.length&&!state.flags.stolen){endCareer("A carreira terminou sem parceiros disponíveis.");return}
 if(state.flags.endReason){endCareer(state.flags.endReason);return}
 state.day+=state.mode==="normal"?rand(5,11):rand(3,7);state.age=10+Math.floor((state.day-1)/365);
 // Recuperação leve de viagem, sem anular derrotas importantes.
 state.team.forEach(p=>{if(p.hp>0)p.hp=Math.min(100,p.hp+6)});
 result=null;current=null;save();generateEvent();
}
function scoreCareer(){const total=regionData[state.region].gyms.length;let score=(goalReached(state)?7:0)+Math.min(25,state.titles.length*12)+state.badges/total*35+(state.champion?22:state.league*4)+Math.min(13,state.captures*2)+Math.min(10,state.evolutions*2.5)+Math.min(10,state.wins*1.2)+state.reputation*.1-Math.min(22,state.losses*1.5)-state.lost.length*4;if(!state.team.length)score-=15;return clamp(Math.round(score),0,100)}
function endCareer(reason){state.ended=true;state.endReason=reason;state.finalScore=scoreCareer();archiveCareer();pending=null;closeAnimation();closeModal();renderFinal();showScreen("final");save();window.ORBE_RANKING?.finished(state,true)}
function rank(score){if(score>=90)return["S","Lenda Pokémon"];if(score>=76)return["A","Treinador de elite"];if(score>=60)return["B","Grande treinador"];if(score>=40)return["C","Treinador promissor"];if(score>=20)return["D","Jornada irregular"];return["F","Potencial não realizado"]}
function renderFinal(){
 const score=state.finalScore??scoreCareer(),[grade,title]=rank(score);
 const stats=[["Vitórias",state.wins],["Derrotas",state.losses],["Conquistas regionais",state.badges+"/"+regionData[state.region].gyms.length],["Capturas",state.captures],["Evoluções",state.evolutions],["Fracassos em escolhas",state.failures],["Parceiros perdidos",state.lost.length],["Torneios",state.championships]];
 const narrative=state.titles.length?"Você conquistou títulos em "+state.titles.join(", ")+".":state.badges===0?"A jornada terminou sem conquistas regionais.":state.badges<regionData[state.region].gyms.length?"Você avançou pela região, mas não completou todos os desafios.":"Você completou os desafios regionais, mas não venceu a Liga.";
 $("final-card").innerHTML='<article class="legado-card"><header class="final-head"><div><div class="eyebrow">ORBE • REGISTRO DE CARREIRA</div><h2>'+esc(state.name)+'</h2><p>'+esc(title)+' · '+esc(state.region)+' · '+state.age+' anos · '+state.day+' dias</p></div><div class="grade"><strong>'+grade+'</strong><small>'+score+'/100</small></div></header><div class="final-body"><p class="final-summary">'+esc(narrative)+' '+esc(state.endReason||"")+'</p><div class="final-stats">'+stats.map(([l,v])=>'<div class="final-stat"><strong>'+v+'</strong><span>'+l+'</span></div>').join("")+'</div><h3>Equipe final ('+state.team.length+'/6)</h3><div class="final-team">'+Array.from({length:6},(_,i)=>{const p=state.team[i];return p?'<div class="final-creature">'+img(p)+'<strong>'+esc(cap(p.name))+'</strong><span>Nv. '+p.level+'</span></div>':'<div class="final-creature"><span>Vazio</span></div>'}).join("")+'</div><h3>Confrontos e rivais</h3><div class="final-moments">'+state.rivals.map(r=>'<div>'+esc(r.name)+' · '+r.wins+'V / '+r.losses+'D · '+r.badges+' conquistas regionais</div>').join("")+'</div><h3>Objetivo e conquistas</h3><div class="final-moments">'+esc(biography(state))+'</div><h3>Capítulos finais</h3><div class="final-moments">'+state.history.slice(0,5).map(h=>'<div>Dia '+h.day+' · '+esc(h.text)+'</div>').join("")+'</div><p class="final-note">Avaliação: progresso regional, Liga, vitórias, reputação, capturas e evoluções, com desconto por derrotas e parceiros perdidos.</p></div></article>'
}
/* Gerenciamento entre acontecimentos: evita que uma mudança invalide as chances já exibidas. */
function openModal(title,html){$("modal-title").textContent=title;$("modal-content").innerHTML=html;const d=$("modal");if(!d.open)d.showModal()}
function closeModal(){if($("modal").open)$("modal").close()}
function requireBetween(){if(locked||!result||state?.ended){toast("Conclua o acontecimento atual primeiro.");return false}return true}
function showShop(){
 if(!requireBetween())return;
 const items=[["balls","Poké Bola",80],["great","Great Ball",160],["ultra","Ultra Ball",270],["potions","Poção",100],["stone","Item evolutivo",380]];
 openModal("Loja de suprimentos",'<p class="modal-copy">Saldo: '+state.money+' moedas. Itens podem ajudar nas próximas decisões.</p><div class="modal-list">'+items.map(([k,n,c])=>'<div class="modal-row"><div><strong>'+n+'</strong><br><small>Você tem '+state[k]+' · '+c+' moedas</small></div><button class="mini-button buy-item" data-key="'+k+'" '+(state.money<c?"disabled":"")+' >Comprar</button></div>').join("")+'</div>');
 $("modal-content").querySelectorAll(".buy-item").forEach(b=>b.onclick=()=>{const item=items.find(x=>x[0]===b.dataset.key);if(state.money<item[2])return;state.money-=item[2];state[item[0]]++;history("Comprou "+item[1]+".");save();renderSidebars();showShop()})
}
function showPotions(){
 if(!requireBetween())return;
 openModal("Recuperar parceiro",'<p class="modal-copy">Poções: '+state.potions+'. Cada uma restaura 45% de HP.</p><div class="modal-list">'+state.team.map(p=>'<div class="modal-row">'+img(p)+'<div><strong>'+esc(cap(p.name))+'</strong><br><small>HP '+p.hp+'%</small></div><button class="mini-button heal-btn" data-uid="'+p.uid+'" '+(p.hp===100||!state.potions?"disabled":"")+'>Usar</button></div>').join("")+'</div>');
 $("modal-content").querySelectorAll(".heal-btn").forEach(b=>b.onclick=()=>{const p=state.team.find(x=>x.uid===b.dataset.uid);if(!p||!state.potions||p.hp===100)return;p.hp=Math.min(100,p.hp+45);state.potions--;history(cap(p.name)+" recuperou saúde.");save();renderSidebars();showPotions()})
}
function showStorage(){
 if(!requireBetween())return;
 const cards=state.team.map((p,i)=>'<div class="modal-row">'+img(p)+'<div><strong>'+esc(cap(p.name))+'</strong><br><small>Nv. '+p.level+' • HP '+p.hp+'% • vínculo '+p.bond+'%</small></div><div style="display:grid;gap:4px">'+(i?'<button class="mini-button lead-btn" data-index="'+i+'">Líder</button>':'<small>Líder</small>')+(state.team.length>1?'<button class="mini-button box-btn" data-index="'+i+'">Guardar</button>':'')+(state.stone>0&&p.evolutions?.some(e=>e.trigger==="use-item"&&!e.special)?'<button class="mini-button stone-btn" data-index="'+i+'">Evoluir</button>':'')+'</div></div>').join("");
 openModal("Sua equipe e armazenamento",'<p class="modal-copy">Até seis parceiros ativos. O líder ganha mais experiência. Itens evolutivos: '+state.stone+'.</p><div class="modal-list">'+cards+'</div><h3 style="margin-top:18px;font-size:13px">Armazenamento ('+state.storage.length+')</h3><div class="modal-list">'+(state.storage.length?state.storage.map((p,i)=>'<div class="modal-row">'+img(p)+'<div><strong>'+esc(cap(p.name))+'</strong><br><small>Nv. '+p.level+'</small></div><button class="mini-button take-btn" data-index="'+i+'" '+(state.team.length>=6?"disabled":"")+'>Ativar</button></div>').join(""):'<p class="modal-copy">Nenhum parceiro armazenado.</p>')+'</div>');
 const bind=(cls,fn)=>$("modal-content").querySelectorAll("."+cls).forEach(b=>b.onclick=()=>fn(+b.dataset.index));
 const refresh=()=>{save();renderSidebars();showStorage()};
 bind("lead-btn",i=>{state.team.unshift(state.team.splice(i,1)[0]);refresh()});
 bind("box-btn",i=>{if(state.team.length>1)state.storage.push(state.team.splice(i,1)[0]);refresh()});
 bind("take-btn",i=>{if(state.team.length<6)state.team.push(state.storage.splice(i,1)[0]);refresh()});
 bind("stone-btn",async i=>{if(locked||!state.stone)return;locked=true;const p=state.team[i];closeModal();try{const e=await evolvePokemon(p,"use-item");if(e){state.stone--;await animateEvolution(...e);toast(cap(p.name)+" evoluiu!")}else toast("Condições de evolução não disponíveis.")}finally{locked=false;save();renderSidebars();showStorage()}})
}
function retirePrompt(){if(locked||!state||state.ended)return;openModal("Encerrar a carreira?",'<p class="modal-copy">Seu registro final será calculado agora. Você poderá começar outra jornada depois, mas não voltar a esta carreira após encerrá-la.</p><div class="modal-controls"><button class="btn secondary" id="cancel-retire">Continuar jogando</button><button class="btn primary" id="confirm-retire">Ver meu legado</button></div>');$("cancel-retire").onclick=closeModal;$("confirm-retire").onclick=()=>endCareer("Você decidiu encerrar a carreira.")}
function about(){openModal("Como jogar",'<p class="modal-copy">Comece aos 10 anos, escolha uma das nove regiões e sorteie três parceiros. Em cada evento, a barra verde indica a chance exata de sucesso; a parte vermelha, o risco de fracasso. A roleta decide o resultado uma única vez. Vitórias e derrotas afetam recursos, saúde e reputação.<br><br>Enfraqueça Pokémon antes de lançar bolas, desenvolva sua equipe, conquiste os desafios regionais e tente chegar à Liga. Entre decisões, use a loja, as poções e o armazenamento. Você pode encerrar sua carreira quando quiser; lesões, falta de recursos e perda de parceiros podem encerrar a trajetória. A jornada avança em capítulos: preparação, conquistas regionais, Liga e conclusão do objetivo. Derrotas custam recursos, mas dão experiência e permitem revanches. Seu progresso fica salvo neste navegador.<br><br>O ORBE é um simulador independente e usa uma adaptação própria de regras, não uma reprodução de batalhas oficiais.</p>')}
function navigate(id){if(locked)return;if(id==="home"){if(screen==="game")save();showScreen("home");updateResume()}else showScreen(id)}
$("brand").onclick=e=>{e.preventDefault();navigate("home")};
document.querySelectorAll("[data-screen]").forEach(b=>b.onclick=()=>navigate(b.dataset.screen));
$("new-btn").onclick=confirmNew;$("home-start").onclick=confirmNew;$("final-new").onclick=confirmNew;
$("resume-btn").onclick=readResume;$("home-resume").onclick=readResume;$("final-home").onclick=()=>navigate("home");
$("about-btn").onclick=about;$("trainer-form").onsubmit=drawStarters;$("begin-career").onclick=startCareer;
$("close-modal").onclick=closeModal;$("retire-btn").onclick=retirePrompt;$("shop-btn").onclick=showShop;$("potion-btn").onclick=showPotions;$("storage-btn").onclick=showStorage;
$("print-card").onclick=()=>window.print();$("animation-dialog").addEventListener("cancel",e=>e.preventDefault());
/* Regras da nova carreira. As probabilidades são exibidas antes da decisão. */
function careerEra(){if(state.age>=30)return "Veterano";if(state.champion||state.titles.length)return "Auge";if(state.badges>=4||state.wins>=15)return "Consolidação";if(state.badges||state.wins>=4)return "Ascensão";return "Origem"}
function recordNews(text){state.news.unshift({day:state.day,text});state.news=state.news.slice(0,80)}
function prepareBattle(e){
 if(!e||e.committed)return;
 const has=e.choices.some(c=>c.good.win||c.bad.loss||c.kind==="weaken");
 if(!has)return;
 if(!e.battleEnemy){
  if(e.mon&&!["recover","enemyAttack"].includes(e.id))e.battleEnemy=e.mon;
  else {const r=state.rivals[(state.steps+1)%state.rivals.length];const p=r?.team[0];e.battleEnemy=p?{...p,level:Math.min(p.level,maxLevel()+2),hp:100}:{name:"Adversário local",level:Math.min(100,maxLevel()+1),types:["normal"],bst:330,bond:50,hp:100};}
 }
 for(const c of e.choices){
  if(!(c.good.win||c.bad.loss||c.kind==="weaken"))continue;
  if(!c.battle){const label=c.label.toLowerCase();c.battle={activeOnly:true,modifier:label.includes("defensiva")||label.includes("amistos")?7:label.includes("agressiva")?-9:e.id==="stake"&&c.kind==="stakes"?-8:0};}
  c.chance=individualChance(state.team[0],e.battleEnemy,c.battle.modifier+(["gym","league"].includes(e.id)?Math.min(20,state.gymStudy):0),c.kind==="weaken");
 }
}
function individualChance(p,enemy,modifier=0,weaken=false){
 if(!p||p.hp<=0)return 0;
 const typeEdge=(a,b)=>a.some(x=>b.some(y=>strongAgainst[x]?.includes(y)))?11:0;
 const type=typeEdge(p.types,enemy.types)-typeEdge(enemy.types,p.types);
 const diff=(p.level-enemy.level)*1.18+((p.bst||330)-(enemy.bst||330))*.032;
 const morale=clamp((state.confidence-50)*.085,-4,4)+clamp((p.bond-50)*.08,-4,4)+clamp((state.skill-20)*.11,-2,7);
 const energy=clamp((p.hp-100)*.13,-12,0)+clamp((state.health-100)*.055,-6,0);
 const chance=54+diff+type+morale+energy+modifier+difficulty()+(weaken?13:0);
 // The weakest fighters can still lose badly. Preparation changes the odds, never the rolled outcome.
 return clamp(Math.round(chance),5,88);
}
function renderBattleControls(e){
 const root=$("battle-controls");if(!root)return;
 if(!e.battleEnemy||result){root.innerHTML="";root.hidden=true;return}
 root.hidden=false;const enemy=e.battleEnemy;
 root.innerHTML='<div class="battle-caption"><strong>Escolha quem vai lutar</strong><span>Oponente: '+esc(cap(enemy.name))+' · Nv. '+enemy.level+' · '+esc(enemy.types.map(x=>typeNames[x]||x).join(" / "))+'</span></div><div class="fighter-grid">'+state.team.map((p,i)=>'<button class="fighter '+(i===0?"chosen":"")+'" data-fighter="'+i+'" '+(p.hp<=0||e.committed?"disabled":"")+'>'+img(p)+'<span><strong>'+esc(cap(p.name))+'</strong><small>Nv. '+p.level+' · HP '+p.hp+'%</small></span></button>').join("")+'</div>'+(e.stakeUid?'<p class="battle-note">Aposta ou alvo: '+esc(cap(state.team.find(p=>p.uid===e.stakeUid)?.name||"parceiro indicado"))+'. Trocar o combatente não altera esse parceiro.</p>':'')+'<p class="battle-note">Nível, força, tipos, HP, confiança, vínculo e técnica alteram a chance. O combatente ganha mais XP; a equipe também aprende com o confronto.</p>';
 root.querySelectorAll("[data-fighter]").forEach(b=>b.onclick=()=>{if(locked||result||e.committed)return;const i=Number(b.dataset.fighter);if(!state.team[i]?.hp)return;state.team.unshift(state.team.splice(i,1)[0]);prepareBattle(e);renderEvent();renderSidebars();save()});
}
async function surpriseEvent(rare=false){
 const encounter=await wildEvent(null,rare);
 return event("surprise","Algo se move perto de você","Você percebe uma presença desconhecida. Pode ser um parceiro comum ou uma descoberta rara.","mystery",[
 safe("Investigar a presença","Você se aproximou e revelou o encontro.",{reveal:1}),
 safe("Deixar a criatura em paz","Você decidiu não arriscar seus recursos.",{bond:1})],{hiddenMon:encounter.mon,rare,tag:"Encontro surpresa"});
}
function trustEvent(){const p=state.team.find(x=>x.bond<30);return event("trust","Um parceiro perdeu a confiança",cap(p.name)+" está frustrado com o rumo da carreira. Ignorar a situação pode custar um parceiro.","forest",[
 safe("Fazer uma pausa e ouvir o parceiro","Vocês começaram a reconstruir a confiança.",{bond:25,heal:12}),
 opt("Prometer uma mudança de estratégia","Risco de o parceiro partir",42,"Ele aceitou uma nova chance.","O parceiro decidiu procurar outro caminho.",{bond:18,skill:3},{departure:1})],{mon:p,tag:"Vínculo"})}
function mentorReturn(){return event("mentorReturn","O mentor voltou","O veterano acompanha suas decisões e oferece uma última sessão de avaliação.","arena",[
 opt("Treino especializado","Mais experiência para o líder; risco de desgaste",58,"Seu parceiro assimilou a técnica.","O exercício exigiu demais.",{xp:155,skill:3},{damage:23,health:-5,xp:35}),
 safe("Estudar as derrotas","Você aprendeu a evitar erros repetidos.",{skill:3,bond:4})],{tag:"Mentoria"})}
function allianceEvent(){const index=state.rivals.findIndex(r=>r.relation>=28),r=state.rivals[index];return event("alliance","Uma aliança improvável",r.name+" propõe uma parceria. A relação que vocês construíram abriu uma oportunidade.","road",[
 safe("Aceitar a parceria","Vocês dividiram recursos e estratégias.",{ally:1,rival:index,relation:8,money:120,skill:3}),
 safe("Manter a rivalidade","Você preferiu seguir sozinho.",{rival:index,relation:-5})],{tag:"Rivalidade"})}
function injuryEvent(){return event("trainerInjury","Seu corpo pede uma pausa","Sua saúde está comprometida. Insistir pode encerrar a carreira.","road",[
 choice("Interromper atividades para recuperação","Gasta até 100 moedas; restaura saúde",100,"Você se recuperou com assistência.","",{health:50,money:-100,heal:25},{}),
 opt("Competir mesmo debilitado","Risco grave: lesão pode encerrar a carreira",28,"Você conseguiu seguir temporariamente.","A lesão agravou sua condição.",{health:-10,money:130},{health:-45,rep:-5,damage:20}),
 safe("Encerrar por motivos de saúde","Você decidiu preservar sua saúde.",{retire:1})],{tag:"Risco de carreira"})}
function crisisEvent(){return event("crisis","Crise de recursos","Seu orçamento não cobre uma jornada longa. Uma nova crise sem solução pode forçar a aposentadoria.","road",[
 opt("Solicitar apoio de um clube","Ajuda dependendo da reputação",30+state.reputation*.45,"Um clube financiou sua recuperação.","O pedido de apoio foi recusado.",{money:250,relief:1},{rep:-3}),
 safe("Aceitar uma pausa e reorganizar a carreira","Você reduziu os custos e recebeu auxílio básico.",{money:130,health:8,relief:1,rep:-4}),
 opt("Disputar uma vaga remunerada","Prêmio alto, risco de desgaste",42,"Você assegurou um prêmio.","Você não conseguiu a vaga.",{money:320,relief:1},{health:-12,damage:12})],{tag:"Risco financeiro"})}
function updateCareer(c,success,effects){
 if(c.battle){state.confidence=clamp(state.confidence+(success?7:-4),0,100);state.streak=success?Math.max(1,state.streak+1):Math.min(-1,state.streak-1);if(!success){state.health=clamp(state.health-3,0,100);if(state.team[0])state.team[0].bond=clamp(state.team[0].bond-2,0,100)}else if(state.team[0])state.team[0].bond=clamp(state.team[0].bond+3,0,100)}
 else if(c.chance<100&&!success){state.confidence=clamp(state.confidence-1,0,100);state.health=clamp(state.health-1,0,100)}else if(success){state.confidence=Math.min(100,state.confidence+2)}
 if(c.good.heal&&success)state.health=Math.min(100,state.health+10);
 if(c.good.badge&&success)recordNews(state.name+" conquistou uma vitória regional!");
 if(state.champion&&success&&c.good.league)recordNews(state.name+" é campeão de "+state.region+"!");
 if(state.steps%3===0){const expense=state.mode==="normal"?25:15;state.money=Math.max(0,state.money-expense);effects.push("-"+expense+" moedas · manutenção");}
 if(state.money===0)state.crisis++;else if(state.money>=120)state.crisis=0;
 
 if(state.crisis>=4)state.flags.endReason="A carreira terminou por falta de recursos.";
 if(state.streak<=-4&&state.confidence<=15)effects.push("A equipe precisa de preparação para reagir à sequência de derrotas.");
 if(state.health<=0)state.flags.endReason="Uma lesão grave obrigou o treinador a encerrar a carreira.";
 if(state.age>=55)state.flags.endReason="Depois de décadas de aventura, chegou a hora de se aposentar.";
 const medals=[["Primeira vitória",state.wins>=1],["Colecionador",state.captures>=10],["Invicto em ascensão",state.streak>=5],["Campeão regional",state.titles.length>0],["Viajante",state.regions.length>=3],["Superação",state.losses>=5&&state.wins>=10],["Mestre de parceiros",state.team.some(p=>p.level>=35)],["Objetivo de carreira",goalReached(state)]];
 for(const [name,ok] of medals)if(ok&&!state.achievements.includes(name)){state.achievements.push(name);effects.push("Conquista: "+name);recordNews("Nova conquista de "+state.name+": "+name)}
}
const goalNames={champion:"Campeão",collector:"Colecionador",explorer:"Explorador",strategist:"Estrategista",specialist:"Especialista"};
function goalReached(s){return ({champion:s.titles.length>=1,collector:new Set([...s.team,...s.storage,...s.lost].map(x=>x.id)).size>=12,explorer:s.regions.length>=3,strategist:s.wins>=10&&s.wins/(s.wins+s.losses)>=.65,specialist:s.team.filter(p=>p.level>=30).length>=3})[s.goal]||false}
function biography(s){return s.name+" iniciou em "+s.regions[0]+", buscando ser "+(goalNames[s.goal]||"campeão").toLowerCase()+". Em "+s.day+" dias, teve "+s.wins+" vitórias, "+s.losses+" derrotas e "+s.captures+" capturas. Objetivo "+(goalReached(s)?"alcançado":"não alcançado")+". "+(s.titles.length?"Títulos: "+s.titles.join(", ")+". ":"")+"Conquistas: "+(s.achievements.join(", ")||"nenhuma ainda")+"."}
function archiveCareer(){try{const list=JSON.parse(localStorage.getItem(ARCHIVE)||"[]");if(!list.some(x=>x.careerId===state.careerId)){list.unshift({...state,history:state.history.slice(0,12),savedAt:new Date().toISOString()});localStorage.setItem(ARCHIVE,JSON.stringify(list.slice(0,25)))}}catch(e){console.warn("Arquivo indisponível",e)}}
function showArchive(){if(locked)return;let list=[];try{list=JSON.parse(localStorage.getItem(ARCHIVE)||"[]")}catch{};openModal("Suas carreiras",list.length?'<div class="modal-list">'+list.map((s,i)=>'<div class="modal-row"><div><strong>'+esc(s.name)+' · '+s.finalScore+'/100</strong><p>'+esc(s.endReason)+'</p></div><button class="mini-button" data-archive="'+i+'">Ver</button></div>').join("")+'</div>':'<p class="modal-copy">Nenhuma carreira encerrada neste navegador.</p>');$("modal-content").querySelectorAll("[data-archive]").forEach(b=>b.onclick=()=>{const s=list[+b.dataset.archive];openModal("Legado de "+s.name,'<p>'+esc(biography(s))+'</p><p>'+esc(s.endReason)+'</p><div class="final-team">'+s.team.map(p=>'<div class="final-creature">'+img(p)+'<strong>'+esc(cap(p.name))+'</strong><span>Nv. '+p.level+'</span></div>').join("")+'</div><button class="mini-button" id="return-archive">Voltar</button>');$("return-archive").onclick=showArchive})}
function showNews(){if(!state)return;openModal("Jornal e conquistas",'<h3>Conquistas</h3><p>'+esc(state.achievements.join(" · ")||"Nenhuma ainda.")+'</p><h3>Notícias</h3><div class="final-moments">'+state.news.map(n=>'<div>Dia '+n.day+' · '+esc(n.text)+'</div>').join("")+'</div><h3>Diário completo</h3><div class="final-moments">'+state.history.map(n=>'<div>Dia '+n.day+' · '+esc(n.text)+'</div>').join("")+'</div>')}

$("share-career").onclick=async()=>{if(!state?.ended)return;const text=biography(state)+" Nota: "+state.finalScore+"/100. Jogue ORBE: https://orbe-jornada.github.io/";try{await navigator.clipboard.writeText(text);toast("Resumo copiado!")}catch{openModal("Copie seu legado",'<p class="modal-copy">'+esc(text)+'</p>')}};
$("archive-btn").onclick=showArchive;$("news-btn").onclick=showNews;
setup();updateResume();
