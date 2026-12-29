"use strict";
(()=>{
 const el=id=>document.getElementById(id), E=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const config=window.ORBE_ONLINE||{}, base=String(config.apiBase||"").replace(/\/$/,""), key=config.firebaseApiKey||"";
 const enabled=Boolean(key&&/^https:\/\//.test(base));
 let auth=null,profile=null,period="daily",busy=false,verified=false,pendingCareer=null,published=null,publishing=false;
 const notice=(msg)=>{const e=el("online-message");if(e)e.textContent=msg};
 async function request(url,options={}){const r=await fetch(url,options);let data;try{data=await r.json()}catch{throw Error("Servidor indisponível.")}if(!r.ok)throw Error(data.error?.message||data.error||"Não foi possível completar.");return data}
 function firebase(route,body){return request("https://identitytoolkit.googleapis.com/v1/accounts:"+route+"?key="+encodeURIComponent(key),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)})}
 async function refresh(){if(!auth)return;if(Date.now()<auth.expires)return;const d=await request("https://securetoken.googleapis.com/v1/token?key="+encodeURIComponent(key),{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({grant_type:"refresh_token",refresh_token:auth.refreshToken})});auth={...auth,idToken:d.id_token,refreshToken:d.refresh_token,expires:Date.now()+Number(d.expires_in)*1000-60000};}
 async function api(path,method="GET",data){await refresh();return request(base+path,{method,headers:{"Content-Type":"application/json",...(auth?{Authorization:"Bearer "+auth.idToken}:{})},...(data?{body:JSON.stringify(data)}:{})})}
 function friendly(e){const msg=String(e.message||"");return ({EMAIL_EXISTS:"Já existe uma conta com esse e-mail.",INVALID_LOGIN_CREDENTIALS:"E-mail ou senha incorretos.",INVALID_PASSWORD:"E-mail ou senha incorretos.",EMAIL_NOT_FOUND:"E-mail ou senha incorretos.",TOO_MANY_ATTEMPTS_TRY_LATER:"Muitas tentativas. Aguarde e tente depois.",WEAK_PASSWORD:"Use pelo menos seis caracteres."})[msg]||msg}
 async function job(fn){if(busy)return;busy=true;try{await fn()}catch(e){notice(friendly(e))}finally{busy=false}}
 function loginView(){el("online-auth").innerHTML='<p>Use e-mail privado e um apelido público. Você pode jogar normalmente sem conta. O login é necessário apenas para participar do ranking.</p><label for="auth-email">E-mail</label><input id="auth-email" type="email" autocomplete="email" placeholder="seu@email.com"><label for="auth-password">Senha</label><input id="auth-password" type="password" autocomplete="current-password" minlength="6" placeholder="Pelo menos 6 caracteres"><button class="btn primary" id="auth-login">Entrar</button><button class="btn secondary" id="auth-register">Criar conta</button><button class="mini-button" id="auth-reset">Esqueci a senha</button><p id="online-message" role="status"></p>';
 const email=()=>el("auth-email").value.trim(),password=()=>el("auth-password").value;
 async function sign(route){const d=await firebase(route,{email:email(),password:password(),returnSecureToken:true});auth={idToken:d.idToken,refreshToken:d.refreshToken,expires:Date.now()+Number(d.expiresIn)*1000-60000};if(route==="signUp"){await firebase("sendOobCode",{requestType:"VERIFY_EMAIL",idToken:auth.idToken});}await accountView()}
 el("auth-login").onclick=()=>job(()=>sign("signInWithPassword"));el("auth-register").onclick=()=>job(()=>sign("signUp"));el("auth-reset").onclick=()=>job(async()=>{if(!email())throw Error("Informe seu e-mail.");try{await firebase("sendOobCode",{requestType:"PASSWORD_RESET",email:email()})}catch(e){if(!String(e.message).includes("EMAIL_NOT_FOUND"))throw e}notice("Se houver uma conta, você receberá instruções de recuperação.")});
 }
 async function accountView(){
  await refresh();const d=await firebase("lookup",{idToken:auth.idToken});verified=d.users?.[0]?.emailVerified===true;
  if(!verified){el("online-auth").innerHTML='<p>Verifique o e-mail para começar a disputar o ranking. Confira também a pasta de spam.</p><button class="btn primary" id="check-email">Já confirmei</button><button class="mini-button" id="send-email">Reenviar e-mail</button><button class="mini-button" id="logout">Sair</button><p id="online-message" role="status"></p>';el("check-email").onclick=()=>job(async()=>{auth.expires=0;await accountView()});el("send-email").onclick=()=>job(async()=>{await firebase("sendOobCode",{requestType:"VERIFY_EMAIL",idToken:auth.idToken});notice("E-mail de confirmação enviado.")});el("logout").onclick=logout;return;}
  // Refresh before using newly verified credentials.
  auth.expires=0;await refresh();profile=(await api("/profile")).profile;
  el("online-auth").innerHTML='<p>Seu e-mail não aparece no ranking. Use um apelido, sem nome completo ou informações pessoais.</p><label for="rank-nick">Apelido público</label><input id="rank-nick" maxlength="24" placeholder="Seu apelido" value="'+E(profile?.nickname||"")+'"><label style="display:flex;align-items:flex-start;gap:8px;margin:12px 0"><input id="rank-publish" type="checkbox" style="width:auto;margin-top:4px" '+(profile?.publish?"checked":"")+'> Permitir publicar meu apelido e os resultados das minhas carreiras.</label><div style="display:flex;flex-wrap:wrap;gap:6px"><button class="btn primary" id="save-profile">Salvar perfil</button><button class="btn secondary" id="start-normal">Nova jornada normal</button><button class="mini-button" id="logout">Sair</button><button class="mini-button" id="remove-account">Excluir conta e dados</button></div><p id="online-message" role="status"></p><p style="font-size:12px">O Firebase autentica a conta. A Cloudflare armazena o apelido e os resultados enviados. Desmarque a autorização e salve para ocultá-los. A exclusão apaga os resultados online; os arquivos locais continuam no navegador.</p><div id="return-result" hidden><p id="rank-pending-status" role="status"></p><button class="btn primary" id="rank-publish-pending" hidden>Publicar última carreira</button><button class="mini-button" id="return-final">Voltar ao resultado da carreira</button></div>';
  el("return-final").onclick=()=>{if(state?.ended&&state.careerId===pendingCareer?.careerId){navigate("final");renderPublication()}else if(typeof readResume==="function"){readResume()}else notice("Abra a carreira concluída em Continuar carreira.")};
  el("rank-publish-pending").onclick=publishPending;

  el("save-profile").onclick=()=>job(async()=>{const nickname=el("rank-nick").value.trim(),publish=el("rank-publish").checked;await api("/profile","POST",{nickname,publish});profile={nickname,publish};notice("Perfil salvo.");renderPublication();await showRank()});el("logout").onclick=logout;
  el("start-normal").onclick=()=>confirmNew();
  el("remove-account").onclick=()=>job(async()=>{if(!confirm("Excluir definitivamente o perfil e as carreiras publicadas?"))return;await api("/account","DELETE");await firebase("delete",{idToken:auth.idToken});logout()});
  renderPublication();
 }
 function logout(){auth=null;profile=null;verified=false;published=null;loginView();renderPublication();showRank().catch(()=>{})}
 const difficultyLabel={easy:"Fácil",normal:"Normal",hard:"Difícil"},modeLabel={normal:"Normal",epic:"Jornada Épica"};
 const typeLabel={normal:"Normal",fire:"Fogo",water:"Água",electric:"Elétrico",grass:"Planta",ice:"Gelo",fighting:"Lutador",poison:"Veneno",ground:"Terra",flying:"Voador",psychic:"Psíquico",bug:"Inseto",rock:"Pedra",ghost:"Fantasma",dragon:"Dragão",dark:"Sombrio",steel:"Aço",fairy:"Fada"};
 const goalLabel={champion:"Campeão",collector:"Colecionador",explorer:"Explorador",strategist:"Estrategista",specialist:"Especialista"};
 const labelName=n=>String(n||"").split("-").map(x=>x.charAt(0).toUpperCase()+x.slice(1)).join(" ");
 const gradeFor=n=>n>=90?["S","Lenda Pokémon"]:n>=76?["A","Treinador de elite"]:n>=60?["B","Grande treinador"]:n>=40?["C","Treinador promissor"]:n>=20?["D","Jornada irregular"]:["F","Potencial não realizado"];
 let rankRevision=0,cardRevision=0;
 function publicCard(r){
  const [grade,title]=gradeFor(r.score),detail=r.detailsVersion===1,team=Array.isArray(r.team)?r.team:[],limit=r.region==="Alola"?4:8;
  const stats=[["Vitórias",r.wins],["Derrotas",r.losses],["Conquistas regionais",r.badges+"/"+limit],["Capturas",r.captured],["Evoluções",r.evolutions],["Parceiros perdidos",r.lost],["Títulos regionais",r.titles]];
  if(detail)stats.push(["Fracassos em escolhas",r.failed],["Torneios",r.tournaments],["Reputação",r.reputation+"%"]);
  const tiles=Array.from({length:6},(_,i)=>{
   const p=team[i];if(!p)return '<div class="final-creature"><span>Vazio</span></div>';
   const picture=Number.isInteger(p.id)&&p.id>=1&&p.id<=1025&&typeof img==="function"?img({id:p.id,name:p.name}):'';
   const properties=detail?'<span style="display:block;margin-top:5px;color:#cbb9dc">'+E((p.types||[]).map(t=>typeLabel[t]||t).join(" · "))+'</span><span style="display:block;color:#cbb9dc">HP '+E(p.hp)+'% · Vínculo '+E(p.bond)+'%</span><span style="display:block;color:#cbb9dc">Força base '+E(p.bst)+(p.shiny?' · Brilhante':'')+'</span>':'';
   return '<div class="final-creature">'+picture+'<strong>'+E(labelName(p.name))+'</strong><span>Nv. '+E(p.level)+'</span>'+properties+'</div>';
  }).join("");
  const summary=detail?((r.titles>0?"Títulos conquistados: "+(r.titleRegions?.length?r.titleRegions.join(", "):r.titles)+". ":"Sem títulos regionais. ")+(r.reached?"Objetivo alcançado.":"Objetivo não alcançado.")):"Resultado de carreira publicado no ranking comunitário.";
  return '<article class="legado-card"><header class="final-head"><div><div class="eyebrow">ORBE • CARREIRA PÚBLICA</div><h2>'+E(r.nickname)+'</h2><p>'+E(title)+' · '+E(r.region)+' · '+E(difficultyLabel[r.difficulty]||r.difficulty)+' · '+E(modeLabel[r.mode]||r.mode)+' · '+E(r.day)+' dias</p></div><div class="grade"><strong>'+grade+'</strong><small>'+E(r.score)+'/100</small></div></header><div class="final-body"><p class="final-summary">'+E(summary)+'</p><div class="final-stats">'+stats.map(([l,v])=>'<div class="final-stat"><strong>'+E(v)+'</strong><span>'+E(l)+'</span></div>').join("")+'</div><h3>Equipe final ('+team.length+'/6)</h3><div class="final-team">'+tiles+'</div>'+(detail?'<h3>Objetivo e conquistas</h3><div class="final-moments"><div>'+E(goalLabel[r.goal]||r.goal)+' · '+(r.reached?'Alcançado':'Não alcançado')+'</div><div>'+E((r.achievements||[]).join(" · ")||"Nenhuma conquista adicional.")+'</div></div>'+((r.rivals||[]).length?'<h3>Confrontos e rivais</h3><div class="final-moments">'+r.rivals.map(x=>'<div>'+E(x.name)+' · '+E(x.wins)+'V / '+E(x.losses)+'D · '+E(x.badges)+' conquistas regionais</div>').join("")+'</div>':''):'<p class="final-note">Registro antigo: níveis e nomes estão disponíveis; imagens e características não foram armazenadas nesta versão.</p>')+'<p class="final-note">Resultado declarado pelo jogador, não verificado pelo servidor. Somente o apelido público e dados do jogo são mostrados.</p></div></article>';
 }
 async function openPublic(id){
  const rev=++cardRevision,root=el("public-career-card");root.innerHTML='<p>Carregando carreira…</p>';navigate("public-career");
  try{const r=await request(base+"/public/"+encodeURIComponent(id));if(rev===cardRevision)root.innerHTML=publicCard(r)}
  catch(e){if(rev===cardRevision)root.textContent="Não foi possível abrir esta carreira. "+friendly(e)}
 }
 el("public-back").onclick=()=>{cardRevision++;navigate("online");showRank()};
 el("public-print").onclick=()=>window.print();

 async function showRank(){
  const list=el("online-ranking"),rev=++rankRevision;list.innerHTML='<p>Carregando…</p>';
  try{
   const d=await request(base+"/rank?period="+encodeURIComponent(period));
   if(rev!==rankRevision)return;
   list.innerHTML=d.rows.length?d.rows.map((r,i)=>'<div class="rank-row"><strong>'+String(i+1).padStart(2,"0")+'</strong><div><strong>'+E(r.nickname)+'</strong><small style="display:block">'+E(r.region)+' · '+E(difficultyLabel[r.difficulty]||r.difficulty)+' · '+E(modeLabel[r.mode]||r.mode)+' · '+E(r.day)+'</small></div><button class="mini-button" data-run="'+E(r.id)+'">'+E(r.score)+'/100 · Ver</button></div>').join(""):'<p>Nenhuma carreira pública concluída neste período.</p>';
   list.querySelectorAll("[data-run]").forEach(b=>b.onclick=()=>openPublic(b.dataset.run));
  }catch(e){if(rev===rankRevision)list.textContent="Não foi possível carregar o ranking. "+friendly(e)}
 }
 function makeSummary(s){
  const team=s.team.map(p=>({name:p.name,level:p.level,id:p.id,types:p.types,bst:p.bst,hp:p.hp,bond:p.bond,shiny:p.shiny===true}));
  const integer=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
  const detail=team.every(p=>integer(p.id,1,1025)&&Array.isArray(p.types)&&p.types.length>=1&&p.types.length<=2&&integer(p.bst,1,1000)&&integer(p.hp,0,100)&&integer(p.bond,0,100));
  const basic={careerId:s.careerId,ended:s.ended===true,region:s.region,mode:s.mode,difficulty:s.difficulty,goal:s.goal,day:s.day,badges:s.badges,titles:s.titles.length,wins:s.wins,losses:s.losses,captured:s.captures,evolutions:s.evolutions,lost:s.lost.length,league:s.league,champion:s.champion,reputation:s.reputation,species:new Set([...s.team,...s.storage,...s.lost].map(p=>p.id)).size,visited:s.regions.length,team:detail?team:team.map(({name,level})=>({name,level}))};
  return detail?{...basic,detailsVersion:1,failed:s.failures||0,tournaments:s.championships||0,titleRegions:s.titles,achievements:s.achievements||[],rivals:(s.rivals||[]).map(({name,wins,losses,badges})=>({name,wins,losses,badges}))}:basic;
 }
 function updatePendingPanel(message=""){
  const box=el("return-result");if(!box)return;
  box.hidden=!pendingCareer;
  if(!pendingCareer)return;
  const done=published?.careerId===pendingCareer.careerId,b=el("rank-publish-pending"),label=el("rank-pending-status");
  if(label)label.textContent=message||(done?"Última carreira publicada: "+published.score+"/100.":"Última carreira local: "+pendingCareer.region+" · "+pendingCareer.wins+" vitórias · "+pendingCareer.losses+" derrotas.");
  if(b){b.hidden=done||!verified||!profile?.publish;b.disabled=publishing;}
 }
 function restorePending(){if(pendingCareer)return;try{const s=(typeof state!=="undefined"&&state?.ended?state:typeof readSave==="function"?readSave()?.state:null);if(s?.ended)pendingCareer=makeSummary(s)}catch(e){console.warn("Carreira local indisponível",e)}}

 function renderPublication(message=""){
  updatePendingPanel(message);
  const p=el("rank-result");if(!p||!pendingCareer)return;
  p.hidden=false;
  const done=published?.careerId===pendingCareer.careerId;
  p.innerHTML='<h3>Ranking de carreiras</h3><p>'+E(message||(done?"Resultado publicado: "+published.score+"/100.":!enabled?"Ranking indisponível por enquanto.":!verified?"Entre na conta para publicar esta carreira.":!profile?.publish?"Autorize a publicação no seu perfil.":"Publique esta carreira no ranking comunitário."))+'</p>'+(done?'':(!enabled?'':verified&&profile?.publish?'<button class="btn primary" id="publish-career" '+(publishing?"disabled":"")+'>Publicar no ranking</button>':'<button class="btn secondary" id="open-account">Abrir minha conta</button>'))+'<p class="final-note">O apelido, a equipe e as estatísticas da carreira serão públicos. A partida não é verificada.</p>';
  if(el("open-account"))el("open-account").onclick=()=>{navigate("online");open();if(verified&&el("return-result")){el("return-result").hidden=false;el("return-final").onclick=()=>{navigate("final");renderPublication()}}};
  if(el("publish-career"))el("publish-career").onclick=publishPending;
 }
 async function publishPending(){
  if(publishing||!pendingCareer||!verified||!profile?.publish)return;
  const payload=pendingCareer;publishing=true;renderPublication("Enviando resultado…");
  try{
   const d=await api("/career/finish","POST",payload);
   published={careerId:payload.careerId,score:d.score};
   if(pendingCareer?.careerId===payload.careerId)renderPublication("Resultado publicado: "+d.score+"/100.");
   if(opened)showRank();
  }catch(e){if(pendingCareer?.careerId===payload.careerId)renderPublication("Não foi possível publicar: "+friendly(e))}
  finally{publishing=false;const b=el("publish-career");if(b)b.disabled=false;const rankButton=el("rank-publish-pending");if(rankButton)rankButton.disabled=false}
 }
 window.ORBE_RANKING={finished(s,auto){try{pendingCareer=makeSummary(s);renderPublication();if(auto&&enabled&&verified&&profile?.publish)publishPending()}catch(e){console.warn("Ranking indisponível",e)}}};
 let opened=false;
 function open(){restorePending();if(opened){showRank();updatePendingPanel();return}opened=true;if(!enabled){el("online-auth").innerHTML='<p class="rank-status">Ranking em preparação. O jogo local continua funcionando normalmente.</p><p>As contas e o ranking serão abertos após a configuração do servidor. Nenhum e-mail será coletado antes disso.</p>';el("online-ranking").innerHTML='<p>Nenhum ranking conectado ainda.</p>';el("online").querySelectorAll("[data-period]").forEach(b=>b.disabled=true);return}loginView();showRank();el("online").querySelectorAll("[data-period]").forEach(b=>b.onclick=()=>{period=b.dataset.period;showRank()})}
 document.querySelector('[data-screen="online"]').addEventListener("click",open);
})();
