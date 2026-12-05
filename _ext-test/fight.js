const sb=CombatAuth.client,$=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dec=s=>{const t=document.createElement('textarea');t.innerHTML=s||'';return t.value};
const f1=n=>(Math.round(n*10)/10).toFixed(1);
const mmss=s=>{s=Math.round(s||0);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const PTS={sl:.1,tdl:2,kd:8,ct:1/60,sb:1,rv:6,tdd:.5};
const Q=new URLSearchParams(location.search),BID0=Q.get('bout')||'live';let BID=BID0;const LIVEMODE=BID0==='live';
const X={uid:null,name:'',picks:[],my:null,rx:[],cl:[],cm:[],sort:'top',reply:null,tray:null,draft:{gif:null,img:null,stk:null},open:{},gifs:{enabled:null,results:[],q:'',busy:false},posting:false,last:0};
/*R*/
const SITE='https://combatfantasy.netlify.app/';
async function resolveLive(){
  let {data:l}=await sb.from('bouts').select('id').eq('status','live').order('bout_order',{ascending:true}).limit(1);
  if(l&&l[0])return l[0].id;
  const today=new Date().toLocaleDateString('en-CA');
  let {data:d}=await sb.from('bouts').select('bout_date').lte('bout_date',today).neq('status','cancelled').order('bout_date',{ascending:false}).limit(1);
  if(!d||!d[0])return null;
  let {data:c}=await sb.from('bouts').select('id,status,bout_order').eq('bout_date',d[0].bout_date).neq('status','cancelled').order('bout_order',{ascending:true});
  c=c||[];const nx=c.find(x=>x.status==='confirmed');return (nx||c[c.length-1]||{}).id||null;
}
// links inside the panel open the real site in a new tab
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href]');if(!a)return;const h=a.getAttribute('href');if(!h||/^(https?:|#|mailto:)/.test(h)){if(/^https?:/.test(h)){e.preventDefault();window.open(h,'_blank')}return}e.preventDefault();window.open(SITE+h,'_blank')},true);
const FN='https://combat-sync.netlify.app/.netlify/functions/';
const STK=[['ko','KO!','red'],['tap','TAP!',''],['ouch','OUCH','red'],['fire','FIRE',''],['goat','GOAT',''],['robbed','ROBBED','red'],['wow','WOW','teal'],['gg','GG','teal']];
const GIFOK=/^https:\/\/(media\d*\.giphy\.com|i\.giphy\.com|media\d*\.tenor\.com|c\.tenor\.com|i\.imgur\.com)\//;
function toast(m){const e=$('#toast');e.textContent=m;e.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>e.style.display='none',2200)}

/* ---------- helpers ---------- */
const WCC={Heavyweight:'#E2283C','Light Heavyweight':'#B57BFF',Middleweight:'#3A7BFF',Welterweight:'#F4F4F2',Lightweight:'#B5452B',Featherweight:'#1FB5A3',Bantamweight:'#9ACD32',Flyweight:'#fffdd0',"Women's Strawweight":'#E58CB0',"Women's Flyweight":'#E0239A',"Women's Bantamweight":'#6EC6F0'};
const wcol=w=>WCC[w]||(String(w||'').includes('Women')?'#E58CB0':'#D4AF37'),BMFC='#1A1A1D',txc=c=>c===BMFC?'#D8D6CF':c;
const FC=f=>f&&f.is_bmf?BMFC:f&&f.is_champion?'#D4AF37':wcol((f&&f.announced_weight_class)||(window.__bwc||''));
const ccol=f=>f&&f.is_bmf?BMFC:f&&f.is_champion?'#D4AF37':wcol(f&&f.announced_weight_class);
const FLAGS={'United States':'US','Brazil':'BR','Russia':'RU','Mexico':'MX','Canada':'CA','Australia':'AU','China':'CN','United Kingdom':'GB','Japan':'JP','France':'FR','Poland':'PL','New Zealand':'NZ','South Korea':'KR','Peru':'PE','Georgia':'GE','Kyrgyzstan':'KG','Morocco':'MA','Azerbaijan':'AZ','Argentina':'AR','Serbia':'RS','Chile':'CL','Ireland':'IE','Uzbekistan':'UZ','Kazakhstan':'KZ','Nigeria':'NG','Armenia':'AM','Lithuania':'LT','Spain':'ES','Moldova':'MD','Ukraine':'UA','Jamaica':'JM','Kingdom of Denmark':'DK','Denmark':'DK','Tajikistan':'TJ','Ecuador':'EC','Portugal':'PT','Germany':'DE','Netherlands':'NL','Sweden':'SE','Croatia':'HR','India':'IN','Cuba':'CU','Slovakia':'SK','South Africa':'ZA','Belgium':'BE','Dominican Republic':'DO','Italy':'IT','Venezuela':'VE','Czechia':'CZ','Montenegro':'ME','Austria':'AT','Uganda':'UG','Afghanistan':'AF','Angola':'AO','Bahrain':'BH','Panama':'PA','Nepal':'NP','Myanmar':'MM','Finland':'FI','Türkiye':'TR','Turkey':'TR','Cameroon':'CM','Philippines':'PH','Thailand':'TH','Iran':'IR','Israel':'IL','Colombia':'CO','Bolivia':'BO','Norway':'NO','Switzerland':'CH','Bulgaria':'BG','Romania':'RO','Hungary':'HU','Mongolia':'MN','Tunisia':'TN','Egypt':'EG','Estonia':'EE','Latvia':'LV','Belarus':'BY','Greece':'GR','Iceland':'IS','Puerto Rico':'PR','Uruguay':'UY','Paraguay':'PY','Costa Rica':'CR'};
const SUBF={'England':'gbeng','Scotland':'gbsct','Wales':'gbwls'};
const rflag=c=>{c=String(c||'').trim();if(!c)return'';if(SUBF[c]){const t=SUBF[c];return '\u{1F3F4}'+[...t].map(ch=>String.fromCodePoint(0xE0000+ch.charCodeAt(0))).join('')+'\u{E007F}'}const k=FLAGS[c];return k?[...k].map(ch=>String.fromCodePoint(0x1F1E6+ch.charCodeAt(0)-65)).join(''):''};
const lastN=n=>(n||'').trim().split(/\s+/).slice(-1)[0]||'';
const firstN=n=>(n||'').trim().split(/\s+/).slice(0,-1).join(' ');
const ini=n=>{const p=(n||'').trim().split(/\s+/);return ((p[0]||'')[0]||'')+((p.length>1?p[p.length-1][0]:'')||'')};
const recOf=f=>{if(!f||f.pro_wins==null||f.pro_losses==null)return '—';return f.pro_wins+'-'+f.pro_losses+(f.pro_draws?'-'+f.pro_draws:'')};
const ft=cm=>{if(!cm)return null;const i=Math.round(cm/2.54);return Math.floor(i/12)+"'"+(i%12)+'"'};
const rch=cm=>cm?Math.round(cm/2.54)+'"':null;
const age=f=>f&&(f.age_years!=null?f.age_years:f.date_of_birth?Math.floor((Date.now()-new Date(f.date_of_birth))/31557600000):null);
const fdate=(d,o)=>d?new Date(d+'T12:00:00').toLocaleDateString('en-US',o||{month:'short',day:'numeric'}):'';
const wcShort=w=>({'Flyweight':'FLY','Bantamweight':'BW','Featherweight':'FW','Lightweight':'LW','Welterweight':'WW','Middleweight':'MW','Light Heavyweight':'LHW','Heavyweight':'HW',"Women's Strawweight":'W-SW',"Women's Flyweight":'W-FLY',"Women's Bantamweight":'W-BW','Strawweight':'SW'})[w]||(w||'').toUpperCase();
const mth=m=>{m=(m||'').toLowerCase();return /ko|tko/.test(m)?'KO/TKO':/sub/.test(m)?'SUB':/dec/.test(m)?'DEC':(m||'').toUpperCase()||'FINAL'};
const mapRow=m=>m?{sl:m.sig_strikes_landed||0,sa:m.sig_strikes_attempted||0,tl:m.total_strikes_landed||0,hd:m.head_strikes||0,bd:m.body_strikes||0,lg:m.leg_strikes||0,ds:m.distance_strikes||0,cl:m.clinch_strikes||0,gr:m.ground_strikes||0,kd:m.knockdowns||0,tdl:m.takedowns_landed||0,tda:m.takedowns_attempted||0,ct:m.control_time_seconds||0,sb:m.submission_attempts||0,rv:m.reversals||0}:null;
const ZERO={sl:0,sa:0,tl:0,hd:0,bd:0,lg:0,ds:0,cl:0,gr:0,kd:0,tdl:0,tda:0,ct:0,sb:0,rv:0};
const addRows=(a,b)=>{const o={};for(const k in ZERO)o[k]=(a[k]||0)+(b[k]||0);return o};
function points(me,op){const tdd=Math.max(0,(op.tda||0)-(op.tdl||0));const rows=[['Sig. strikes landed',me.sl*PTS.sl],['Takedowns',me.tdl*PTS.tdl],['Knockdowns',me.kd*PTS.kd],['Control time',me.ct*PTS.ct],['Submission attempts',me.sb*PTS.sb],['Reversals',me.rv*PTS.rv],['Takedown defense',tdd*PTS.tdd]];return{rows,total:rows.reduce((a,r)=>a+r[1],0)}}
const CHG=/pulled out|pulls out|withdraw|forced out|replaced|replacement|steps in|step in|opponent change|new opponent|moved to|postpone|cancel|weigh-in|weigh in|misses weight|missed weight|injur|booked|rescheduled|short notice|short-notice|rumors? of/i;

/* ---------- data ---------- */
async function load(){
  const {data:b}=await sb.from('bouts').select('*').eq('id',BID).maybeSingle();
  if(!b)return null;
  const D={b,fm:{}};
  const {data:card}=await sb.from('bouts').select('id,fighter_a,fighter_b,status,winner_id,method,end_round,weight_class,bout_order,is_title_fight').eq('event_name',b.event_name).eq('bout_date',b.bout_date);
  D.card=(card||[]).sort((x,y)=>(((x.status==='cancelled')-(y.status==='cancelled'))||((x.bout_order||98)-(y.bout_order||98))));
  const ids=[...new Set(D.card.flatMap(c=>[c.fighter_a,c.fighter_b]).concat([b.fighter_a,b.fighter_b]))];
  const {data:fs}=await sb.from('fighters').select('*').in('id',ids);(fs||[]).forEach(f=>D.fm[f.id]=f);
  const {data:pf}=await sb.from('performances').select('id,fighter_id,fantasy_points').eq('bout_id',BID);
  D.pm={};(pf||[]).forEach(p=>D.pm[p.fighter_id]=p.id);
  D.R={};D.tot=null;
  const pids=Object.values(D.pm);
  if(pids.length){
    const {data:ms}=await sb.from('mma_stats').select('*').in('performance_id',pids);
    const raw={};(ms||[]).forEach(m=>{const i=m.performance_id===D.pm[b.fighter_a]?0:m.performance_id===D.pm[b.fighter_b]?1:-1;if(i<0||m.round_number==null)return;(raw[m.round_number]=raw[m.round_number]||[null,null])[i]=mapRow(m)});
    Object.keys(raw).forEach(r=>{if(+r>0)D.R[r]=[raw[r][0]||{...ZERO},raw[r][1]||{...ZERO}]});
    if(raw[0])D.tot=[raw[0][0]||{...ZERO},raw[0][1]||{...ZERO}];
  }
  return D;
}
async function loadExtras(D){
  const b=D.b,ids=[b.fighter_a,b.fighter_b];
  // recent fights
  D.hist={};
  await Promise.all(ids.map(async id=>{
    const {data:pf}=await sb.from('performances').select('bout_id,bout_date,result,method,end_round').eq('fighter_id',id).order('bout_date',{ascending:false}).limit(12);
    const rows=(pf||[]).filter(r=>r.bout_id&&r.bout_id!==BID&&r.result);
    const bids=rows.map(r=>r.bout_id);let bm={};
    if(bids.length){const {data:bb}=await sb.from('bouts').select('id,event_name,fighter_a,fighter_b').in('id',bids);(bb||[]).forEach(x=>bm[x.id]=x)}
    const oids=[...new Set(rows.map(r=>{const x=bm[r.bout_id];return x?(x.fighter_a===id?x.fighter_b:x.fighter_a):null}).filter(o=>o&&!D.fm[o]))];
    if(oids.length){const {data:oo}=await sb.from('fighters').select('id,full_name').in('id',oids);(oo||[]).forEach(o=>D.fm[o.id]=o)}
    const seen=new Set();
    D.hist[id]=rows.map(r=>{const x=bm[r.bout_id]||{},o=x.fighter_a===id?x.fighter_b:x.fighter_a;return{res:r.result,opp:(D.fm[o]||{}).full_name||'',ev:x.event_name,date:r.bout_date,m:r.method?mth(r.method):'',rd:r.end_round}}).filter(r=>{const k=r.date+r.opp;if(seen.has(k))return false;seen.add(k);return true}).slice(0,5);
  }));
  // news
  try{
    const {data:nf}=await sb.from('news_item_fighters').select('news_item_id,fighter_id').in('fighter_id',ids);
    const nids=[...new Set((nf||[]).map(x=>x.news_item_id))];
    if(nids.length){
      const {data:ni}=await sb.from('news_items').select('id,title,source,pub_date,link').in('id',nids).order('pub_date',{ascending:false}).limit(8);
      D.news=(ni||[]).map(n=>{const who=(nf||[]).filter(x=>x.news_item_id===n.id).map(x=>x.fighter_id);const t=dec(n.title);return{t,src:n.source,d:n.pub_date,link:n.link,who,chg:CHG.test(t)}});
    }else D.news=[];
  }catch(e){D.news=[]}
  // my leagues
  D.mine=[];
  if(X.uid){try{
    const {data:tm}=await sb.from('teams').select('id,name,league_id,leagues(name,archived,team_count,created_at)').eq('owner_user_id',X.uid);
    const tids=(tm||[]).map(t=>t.id);
    if(tids.length){const {data:ro}=await sb.from('cr_rosters').select('team_id,fighter_id').in('team_id',tids).in('fighter_id',ids);D.mine=(ro||[]).map(r=>{const t=tm.find(x=>x.id===r.team_id);return{fid:r.fighter_id,team:t.name,league:(t.leagues||{}).name}})}
    D.myLeagues=(tm||[]).length;{let sv=null;try{sv=JSON.parse(localStorage.getItem('cb_nav')||'null')}catch(_){}const ok=(tm||[]).filter(t=>t.leagues&&t.leagues.team_count&&!t.leagues.archived).sort((a,b)=>String(b.leagues.created_at).localeCompare(String(a.leagues.created_at)));D.lid=(sv&&sv.lid&&ok.some(t=>t.league_id===sv.lid))?sv.lid:(ok[0]||{}).league_id||null}
  }catch(e){}}
}
async function loadSocial(){
  const [c,r,p]=await Promise.all([
    sb.from('fight_comments').select('id,user_id,display_name,body,parent_id,gif_url,image_url,sticker,created_at').eq('bout_id',BID).order('created_at',{ascending:false}).limit(300),
    sb.from('fight_reactions').select('user_id,reaction,target_type,target_id').eq('bout_id',BID).limit(5000),
    sb.from('fight_picks').select('user_id,fighter_id,method').eq('bout_id',BID).limit(5000)]);
  X.cm=c.data||[];const R=r.data||[];X.rx=R.filter(x=>x.target_type==='bout');X.cl=R.filter(x=>x.target_type==='comment'&&x.reaction==='like');
  X.picks=p.data||[];X.my=X.picks.find(x=>x.user_id===X.uid)||null;
}

/* ---------- pieces ---------- */
function dual(n,a,b,u,fmt){const m=Math.max(a,b)||1,F=fmt||(v=>v);return `<div class="bars"><div class="l"><i style="width:${a/m*100}%;background:${a>=b?'var(--L)':'#3A7BFF66'}"></i></div><span>${n}</span><div><i style="width:${b/m*100}%;background:${b>=a?'var(--R)':'#E2283C66'}"></i></div></div><div class="bars" style="padding:0 0 4px;margin-top:-4px"><b class="v" style="text-align:left">${F(a)}${u||''}</b><span></span><b class="v" style="text-align:right">${F(b)}${u||''}</b></div>`}
function silo(hh,bb,ll,mxz,name){const fc=v=>v?`rgba(226,40,60,${(.3+.7*v/mxz).toFixed(2)})`:'#2A2A31',tt=(hh+bb+ll)||1,pc=v=>Math.round(v/tt*100)+'%',ST='stroke="#3A3A42" stroke-width="1.5" stroke-linejoin="round"';
 const lab=(y,n,v)=>`<text x="112" y="${y}" fill="#B8B5AE" font-size="10" font-family="Oswald,Impact,sans-serif">${n}</text><text x="112" y="${y+15}" fill="#fff" font-size="15" font-weight="700" font-family="Oswald,Impact,sans-serif">${v}</text><text x="112" y="${y+27}" fill="#8C8982" font-size="10">${pc(v)}</text>`;
 return `<svg viewBox="0 0 160 300" role="img" aria-label="${esc(name)} took ${hh} head, ${bb} body and ${ll} leg strikes" style="width:100%;max-width:190px;height:auto"><rect x="0" y="0" width="160" height="300" rx="12" fill="#0C1630" stroke="#1F2D52"/><path d="M39 30 C39 12 71 12 71 30 L70 44 C67 56 43 56 40 44 Z" fill="${fc(hh)}" ${ST}/><path d="M44 54 L66 54 L70 66 L40 66 Z" fill="#2A2A31" ${ST}/><path d="M14 76 Q30 64 44 64 L66 64 Q80 64 96 76 L90 102 Q85 126 77 148 L33 148 Q25 126 20 102 Z" fill="${fc(bb)}" ${ST}/><path d="M55 74 L55 146 M40 100 Q55 108 70 100 M42 118 L68 118 M44 134 L66 134" fill="none" stroke="#14141A" stroke-width="1.5" stroke-opacity=".7"/><circle cx="14" cy="82" r="11" fill="#2A2A31" ${ST}/><circle cx="96" cy="82" r="11" fill="#2A2A31" ${ST}/><path d="M5 88 Q-1 108 6 126 L18 126 Q25 108 21 90 Z" fill="#2A2A31" ${ST}/><path d="M6 126 Q2 146 9 162 L19 162 Q23 144 18 126 Z" fill="#2A2A31" ${ST}/><circle cx="14" cy="170" r="9" fill="#2A2A31" ${ST}/><path d="M105 88 Q111 108 104 126 L92 126 Q85 108 89 90 Z" fill="#2A2A31" ${ST}/><path d="M104 126 Q108 146 101 162 L91 162 Q87 144 92 126 Z" fill="#2A2A31" ${ST}/><circle cx="96" cy="170" r="9" fill="#2A2A31" ${ST}/><path d="M28 172 Q20 206 31 238 L35 290 L50 290 L53 238 Q60 206 55 174 Z" fill="${fc(ll)}" ${ST}/><path d="M82 172 Q90 206 79 238 L75 290 L60 290 L57 238 Q50 206 55 174 Z" fill="${fc(ll)}" ${ST}/><path d="M33 146 L77 146 L85 190 L57 196 L55 186 L53 196 L25 190 Z" fill="#1B1B22" ${ST}/><path d="M33 146 L77 146" stroke="#E8C93A" stroke-width="3" stroke-opacity=".8"/>${lab(34,'Head',hh)}${lab(98,'Body',bb)}${lab(206,'Legs',ll)}</svg>`}
function chart(rn,RA,RB,curR){const W=Math.max(300,rn.length*100+40),H=150,mx=Math.max(1,...rn.map(r=>RA[r].sl),...rn.map(r=>RB[r].sl));let g='';
 rn.forEach((r,i)=>{const x=20+i*100,ha=RA[r].sl/mx*100,hb=RB[r].sl/mx*100;
  g+=`<rect x="${x}" y="${H-24-ha}" width="32" height="${ha}" rx="4" fill="#3A7BFF"/><rect x="${x+38}" y="${H-24-hb}" width="32" height="${hb}" rx="4" fill="#E2283C"/><text x="${x+16}" y="${H-28-ha}" fill="#EAF0FF" font-size="11" text-anchor="middle" font-family="Oswald">${RA[r].sl}</text><text x="${x+54}" y="${H-28-hb}" fill="#EAF0FF" font-size="11" text-anchor="middle" font-family="Oswald">${RB[r].sl}</text><text x="${x+35}" y="${H-6}" fill="#8E9BBB" font-size="11" text-anchor="middle" font-family="Oswald" letter-spacing="2">R${r}</text>`});
 return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto">${g}</svg>`}
function covHtml(D,empty){const col={[D.b.fighter_a]:'var(--L)',[D.b.fighter_b]:'var(--R)'};const N=D.news||[];if(D.news===null)return `<div class="note" style="margin:0">Loading coverage…</div>`;
 const body=N.length?N.map(n=>{const who=n.who.length===1?lastN((D.fm[n.who[0]]||{}).full_name).toUpperCase():'BOTH FIGHTERS';const d=n.d?new Date(n.d).toLocaleDateString('en-US',{month:'short',day:'numeric'}):'';
   return `<a class="cv" data-k="${n.chg?'chg':'fx'}" href="${esc(n.link)}" target="_blank" rel="noopener" style="--c:${n.who.length===1?col[n.who[0]]:'var(--L)'}${n.who.length===1?'':';border-image:linear-gradient(var(--L),var(--R)) 1'}">${esc(n.t)}<small><em>${n.chg?'FIGHT CHANGE':esc(who)}</em>${esc(n.src)} · ${d}</small></a>`}).join(''):`<div class="note" style="margin:0">No stories matched to these fighters yet.</div>`;
 return `<div class="cf" data-cf><button class="on" data-k="all">ALL</button><button data-k="fx">FIGHTERS</button><button data-k="chg">FIGHT CHANGES</button></div><div data-cl>${body}</div><div class="note" style="margin-top:8px">${empty}</div>`}
function feedHtml(D,st,A,B,names){const col=['var(--L)','var(--R)'],rn=Object.keys(D.R).map(Number).sort((a,b)=>a-b);let o='';
 if(st==='final'){const w=D.b.winner_id;o+=`<div class="fr"><h4>FIGHT ENDS</h4><div class="fi" style="--c:${w?(w===D.b.fighter_a?'var(--L)':'var(--R)'):'var(--gold)'}"><i></i><div>${w?`<b>${esc(lastN(D.fm[w].full_name))}</b> wins by ${esc(mth(D.b.method))}`:`<b>${esc(mth(D.b.method))}</b>`}<small>${D.b.end_round?' · round '+D.b.end_round:''}${D.b.end_time?' at '+esc(D.b.end_time):''}</small></div></div></div>`}
 const block=(label,right,x)=>{const ev=[];x.forEach((m,i)=>{if(m.kd)ev.push([i,'knockdown',m.kd+(m.kd>1?' knockdowns':' knockdown')]);if(m.sb)ev.push([i,'submission attempt',m.sb+(m.sb>1?' attempts':' attempt')]);if(m.tdl)ev.push([i,'takedown',m.tdl+(m.tdl>1?' takedowns':' takedown')+(m.ct?', '+mmss(m.ct)+' control':'')]);if(m.rv)ev.push([i,'reversal',m.rv+(m.rv>1?' reversals':' reversal')])});
  return `<div class="fr"><h4>${label}<span>${right}</span></h4>${ev.length?ev.map(e=>`<div class="fi" style="--c:${col[e[0]]}"><i></i><div><b>${esc(names[e[0]])}</b> ${e[1]}<small> · ${e[2]}</small></div></div>`).join(''):'<div class="fe">Strikes only, no takedowns or knockdowns.</div>'}</div>`};
 if(rn.length)rn.slice().reverse().forEach(r=>{o+=block('ROUND '+r,`${esc(names[0])} ${D.R[r][0].sl} · ${esc(names[1])} ${D.R[r][1].sl} sig. strikes`,D.R[r])});
 else o+=block('FIGHT TOTALS',`${esc(names[0])} ${A.sl} · ${esc(names[1])} ${B.sl} sig. strikes`,[A,B]);
 return o}
function tapeRows(D){const a=D.fm[D.b.fighter_a]||{},b=D.fm[D.b.fighter_b]||{};
 const fin=f=>f&&f.finishes!=null&&f.pro_wins&&f.finishes<=f.pro_wins?f.finishes+' of '+f.pro_wins:null;
 const rows=[[recOf(a),'Pro record',recOf(b)],[age(a),'Age',age(b)],[ft(a.height_cm),'Height',ft(b.height_cm)],[rch(a.reach_cm),'Reach',rch(b.reach_cm)],[a.stance,'Stance',b.stance],[a.team,'Team',b.team],[fin(a),'Wins by finish',fin(b)]];
 return rows.filter(r=>r[0]!=null||r[2]!=null).map(r=>`<div class="tp"><b>${esc(r[0]==null?'—':r[0])}</b><span>${r[1]}</span><b>${esc(r[2]==null?'—':r[2])}</b></div>`).join('')}
function perFight(D){const a=D.fm[D.b.fighter_a]||{},b=D.fm[D.b.fighter_b]||{};if(a.avg_sig_strikes==null&&b.avg_sig_strikes==null)return '';
 const n=v=>v==null?0:Number(v);const rows=[['Sig. strikes landed',n(a.avg_sig_strikes),n(b.avg_sig_strikes),''],['Knockdowns',n(a.avg_knockdowns),n(b.avg_knockdowns),''],['Takedowns',n(a.avg_takedowns),n(b.avg_takedowns),''],['Control time',n(a.avg_control_seconds)/60,n(b.avg_control_seconds)/60,' min'],['Submission attempts',n(a.avg_sub_attempts),n(b.avg_sub_attempts),'']];
 return `<div class="sg">PER FIGHT · OUR FIGHT DATA</div>`+rows.map(r=>dual(r[0],+r[1].toFixed(2),+r[2].toFixed(2),r[3])).join('')}
function recentHtml(D){const col=[ 'var(--L)','var(--R)'];return [D.b.fighter_a,D.b.fighter_b].map((id,i)=>{const H=D.hist[id]||[];return `<div class="rg" style="--c:${col[i]}"><h3>${esc(lastN((D.fm[id]||{}).full_name))}</h3>${H.length?H.map(r=>`<div class="rf"><span class="r ${r.res==='win'?'W':r.res==='loss'?'Lo':''}">${({win:'W',loss:'L',draw:'D',no_contest:'NC'})[r.res]||r.res}</span><div>${esc(r.opp)}<small>${esc(r.ev||'')} · ${fdate(r.date,{month:'short',day:'numeric',year:'numeric'})}</small></div><em>${esc(r.m)}${r.rd?' R'+r.rd:''}</em></div>`).join(''):'<div class="note" style="margin:0">No fights on file.</div>'}</div>`}).join('')}
function cardLeft(D,st){const rows=D.card.filter(c=>c.id!==BID&&c.status==='completed'&&c.winner_id);
 if(!rows.length)return '';
 const mc=c=>{const w=D.fm[c.winner_id]||{},l=D.fm[c.winner_id===c.fighter_a?c.fighter_b:c.fighter_a]||{};return `<a class="ev" style="color:inherit;text-decoration:none" href="fight.html?bout=${c.id}"><div><b>${esc(lastN(w.full_name))}</b> def. ${esc(lastN(l.full_name))}<small>${esc(c.weight_class||'')}</small></div><em>${esc(mth(c.method))}${c.end_round?'<br>R'+c.end_round:''}</em></a>`};
 return `<div class="p"><h2>${st==='final'?'CARD RESULTS':'ALSO ON THIS CARD'}</h2>${rows.map(mc).join('')}</div>`}
function pollHtml(D,st){
 const open=st==='up'&&D.b.status!=='cancelled',a=D.b.fighter_a,b=D.b.fighter_b,P=X.picks,na=P.filter(p=>p.fighter_id===a).length,nb=P.filter(p=>p.fighter_id===b).length,tot=na+nb,pc=n=>tot?Math.round(n/tot*100):0;
 const row=(id,n,c)=>`<div class="pb ${open?'':'off'} ${X.my&&X.my.fighter_id===id?'on':''}" style="--c:${c}" ${open?`data-pick="${id}"`:''}><i style="width:${pc(n)}%"></i><div><span>${esc(lastN((D.fm[id]||{}).full_name))}</span><span>${tot?pc(n)+'%':'—'}</span></div></div>`;
 const ms=[['ko','KO/TKO'],['sub','SUBMISSION'],['dec','DECISION']];
 return `<div class="p gold"><h2>${open?'WHO WINS?':st==='live'?'FAN CALL':'WHAT FANS CALLED'}</h2>${row(a,na,'var(--L)')}${row(b,nb,'var(--R)')}`+
  (open?`<div class="note" style="margin:6px 0">How does it end?</div><div class="mini">${ms.map(m=>`<button data-meth="${m[0]}" class="${X.my&&X.my.method===m[0]?'on':''}">${m[1]}</button>`).join('')}</div>`:`<div class="note">${tot?tot+' fan call'+(tot>1?'s':'')+'. Voting closed at the first bell.':'Voting closed at the first bell.'}</div>`)+
  `${X.uid||!open?'':'<div class="note">Sign in to make your call.</div>'}${reactHtml()}</div>`}
function reactHtml(){const R=[['fire','🔥'],['like','👍'],['wow','😮'],['ouch','🤕']];const cnt=k=>X.rx.filter(x=>x.reaction===k).length,mine=k=>X.rx.some(x=>x.user_id===X.uid&&x.reaction===k);
 return `<div class="rx">${R.map(r=>`<button data-rx="${r[0]}" class="${mine(r[0])?'on':''}">${r[1]} ${cnt(r[0])}</button>`).join('')}<button data-share>SHARE</button><span>${X.cm.length} comment${X.cm.length===1?'':'s'}</span></div>`}
function stkHtml(k,cls){const d=STK.find(x=>x[0]===k);return d?`<span class="stk ${d[2]}" style="cursor:default">${d[1]}</span>`:''}
function compHtml(st){
  if(!X.uid)return '<div class="note" style="margin:0 0 12px"><a href="login.html" style="color:var(--gold2)">Sign in</a> to join the conversation.</div>';
  const rp=X.reply&&X.cm.find(c=>c.id===X.reply),d=X.draft;
  return `<div class="comp">${rp?`<div class="rep"><span>Replying to <b>${esc(rp.display_name)}</b></span><u data-creply="">Cancel</u></div>`:''}<textarea id="cin" maxlength="1000" placeholder="${st==='live'?'Talk fight night':st==='final'?'Add your take':'Make your call'}"></textarea>`+
   (d.img?`<div class="att"><img src="${esc(d.img.preview)}" alt=""><b data-rmatt="img">✕</b></div>`:'')+(d.gif?`<div class="att"><img src="${esc(d.gif)}" alt=""><b data-rmatt="gif">✕</b></div>`:'')+(d.stk?`<div class="att">${stkHtml(d.stk)}<b data-rmatt="stk">✕</b></div>`:'')+
   `<div class="tools"><button data-tray="gif" class="${X.tray==='gif'?'on':''}">GIF</button><button data-tray="stk" class="${X.tray==='stk'?'on':''}">STICKERS</button><span class="sp"></span><span class="ct" id="cct">0/1000</span><button class="go" data-post ${X.posting?'disabled':''}>${X.posting?'POSTING…':'POST'}</button></div>`+
   
   (X.tray==='gif'?`<div class="tray" id="tray">${trayGif()}</div>`:X.tray==='stk'?`<div class="tray" id="tray"><div class="stks">${STK.map(s=>`<button class="stk ${s[2]}" data-stk="${s[0]}">${s[1]}</button>`).join('')}</div></div>`:'')+`</div>`}
function trayGif(){const g=X.gifs;
  if(g.enabled===false)return `<div class="note" style="margin:0 0 6px">Paste a GIF link from Giphy, Tenor or Imgur.</div><input class="cmt" id="gurl" placeholder="https://media.giphy.com/…gif"><div class="note" id="gerr" style="color:var(--red)"></div>`;
  return `<input class="cmt" id="gq" placeholder="Search GIFs" value="${esc(g.q)}" style="margin-bottom:8px"><div class="gifs" id="gg">${g.busy?'<div class="note">Loading…</div>':g.results.length?g.results.map(r=>`<img src="${esc(r.preview)}" data-gif="${esc(r.url)}" alt="GIF" loading="lazy">`).join(''):'<div class="note">No GIFs found.</div>'}</div>`}
function cmHtml(c,rep){const likes=X.cl.filter(x=>x.target_id===c.id).length,mine=X.cl.some(x=>x.target_id===c.id&&x.user_id===X.uid);
  return `<div class="cm2" id="c-${c.id}"><div class="hd"><div class="av" data-i="${esc(ini(c.display_name)||'F')}"></div><b>${esc(c.display_name)}</b><small>${ago(c.created_at)}</small></div><div class="bd">${c.body&&c.body.trim()?`<p>${esc(c.body)}</p>`:''}${c.image_url?`<img class="m" data-zoom="${esc(c.image_url)}" src="${esc(c.image_url)}" alt="" loading="lazy">`:''}${c.gif_url&&GIFOK.test(c.gif_url)?`<img class="m" data-zoom="${esc(c.gif_url)}" src="${esc(c.gif_url)}" alt="GIF" loading="lazy">`:''}${c.sticker?stkHtml(c.sticker):''}
   <div class="act"><span data-clike="${c.id}" class="${mine?'on':''}">${mine?'♥':'♡'} ${likes||''} LIKE</span>${rep?'':`<span data-creply="${c.id}">REPLY</span>`}<span data-cshare="${c.id}">SHARE</span>${c.user_id===X.uid?`<span data-cdel="${c.id}">DELETE</span>`:X.uid?`<span data-crep="${c.id}">REPORT</span>`:''}</div></div></div>`}
function commentsHtml(st){
  const top=X.cm.filter(c=>!c.parent_id),kids={};X.cm.filter(c=>c.parent_id).forEach(c=>(kids[c.parent_id]=kids[c.parent_id]||[]).push(c));
  const lk=id=>X.cl.filter(x=>x.target_id===id).length;
  top.sort(X.sort==='top'?((a,b)=>(lk(b.id)-lk(a.id))||(new Date(b.created_at)-new Date(a.created_at))):((a,b)=>new Date(b.created_at)-new Date(a.created_at)));
  const list=top.map(c=>{const k=(kids[c.id]||[]).sort((a,b)=>new Date(a.created_at)-new Date(b.created_at)),shown=X.open[c.id]?k:k.slice(0,2);
    return cmHtml(c,false)+(k.length?`<div class="rp">${shown.map(r=>cmHtml(r,true)).join('')}</div>${k.length>2&&!X.open[c.id]?`<div class="more" data-more="${c.id}">VIEW ${k.length-2} MORE ${k.length-2>1?'REPLIES':'REPLY'}</div>`:''}`:'')}).join('');
  return `<div class="p cs"><h2>${st==='live'?'LIVE CHAT':'COMMENTS'}<small>${X.cm.length}</small></h2><div class="bar2"><div class="srt"><button data-sort="top" class="${X.sort==='top'?'on':''}">TOP</button><button data-sort="new" class="${X.sort==='new'?'on':''}">NEWEST</button></div><button class="chip" data-share style="cursor:pointer;background:none">SHARE FIGHT</button></div>${compHtml(st)}${list||'<div class="note">Be the first to comment.</div>'}<div class="note" style="margin-top:10px">Public to everyone on Combat. Report anything that breaks the rules.</div></div>`}
const ago=t=>{const m=Math.max(0,Math.round((Date.now()-new Date(t))/60000));return m<1?'now':m<60?m+'m':m<1440?Math.round(m/60)+'h':Math.round(m/1440)+'d'};
function mineHtml(D,st,pts){if(!X.uid)return '';
 const ids=[D.b.fighter_a,D.b.fighter_b];
 const rows=ids.map((id,i)=>{const r=D.mine.filter(m=>m.fid===id),nm=lastN((D.fm[id]||{}).full_name);
  return `<div class="lg"><div>${esc(nm)}<small>${r.length?'Rostered in '+r.length+' of your league'+(r.length>1?'s':'')+': '+esc(r.map(x=>x.league||x.team).join(', ')):'Not on your teams'}</small></div>${r.length?`<span class="chip">${st==='up'?'ON YOUR TEAM':f1(pts[i])+' PTS'}</span>`:''}</div>`}).join('');
 return `<div class="p"><h2>${st==='up'?'IN YOUR LEAGUES':'YOUR TEAM'}</h2>${rows}</div>`}
function oddsBar(D){const a=D.b.fighter_a_moneyline,b=D.b.fighter_b_moneyline,L=lastN((D.fm[D.b.fighter_a]||{}).full_name).toUpperCase(),Rr=lastN((D.fm[D.b.fighter_b]||{}).full_name).toUpperCase();
 const imp=m=>m==null?null:m<0?(-m)/((-m)+100):100/(m+100);const pa=imp(a),pb=imp(b);
 if(pa==null||pb==null)return `<section class="odds"><div class="bar"><span></span><span></span></div><div class="bl"><span>${esc(L)} —</span><em>Win probability appears here when odds are connected</em><span>— ${esc(Rr)}</span></div></section>`;
 const s=pa+pb,x=Math.round(pa/s*100);
 return `<section class="share odds"><div class="bar" style="--a:${x};--b:${100-x}"><span></span><span></span></div><div class="bl"><span>${esc(L)} ${x}%</span><em>Win probability from the betting line</em><span>${100-x}% ${esc(Rr)}</span></div></section>`}

/* ---------- page ---------- */
function render(D){
  const b=D.b,canc=b.status==='cancelled',st=b.status==='completed'?'final':b.status==='live'?'live':'up';
  const fa=D.fm[b.fighter_a]||{},fb=D.fm[b.fighter_b]||{},names=[lastN(fa.full_name),lastN(fb.full_name)];
  const sch=Math.max(b.scheduled_rounds||((b.is_title_fight||b.bout_order===1)?5:3),b.end_round||0,...Object.keys(D.R).map(Number));
  const rn=Object.keys(D.R).map(Number).sort((x,y)=>x-y),curR=rn.length?rn[rn.length-1]:0,hasR=rn.length>0;
  const RA={},RB={};rn.forEach(r=>{RA[r]=D.R[r][0];RB[r]=D.R[r][1]});
  let A=ZERO,B=ZERO;
  if(D.tot){A=D.tot[0];B=D.tot[1]}else if(hasR){A=rn.reduce((s,r)=>addRows(s,RA[r]),ZERO);B=rn.reduce((s,r)=>addRows(s,RB[r]),ZERO)}
  const pa=points(A,B),pb=points(B,A),has=st!=='up'&&(hasR||D.tot);
  document.title=names.join(' vs ')+' · Combat';
  $('#crumb').innerHTML=`<b>${st==='live'?'LIVE':st==='final'?'FINAL':'UPCOMING'}</b> / ${esc(names[0])} vs ${esc(names[1])}`;
  // strip
  const pos=i=>i===0?'MAIN EVENT':i===1?'CO-MAIN':'FIGHT '+(i+1);const live0=D.card.filter(c=>c.status!=='cancelled');
  const strip=`<div class="lb">${esc((b.event_name||'').toUpperCase())} · ${live0.length} FIGHTS</div>`+D.card.map((c,i)=>{const on=c.id===BID,lv=c.status==='live',w=c.winner_id&&D.fm[c.winner_id]?lastN(D.fm[c.winner_id].full_name):'';
   const cx=c.status==='cancelled',sm=cx?'<small>CANCELED</small>':lv?'<small><span class="dot"></span>LIVE</small>':c.status==='completed'?`<small class="res">${esc(w||'—')} · ${esc(mth(c.method))}${c.end_round?' R'+c.end_round:''}</small>`:`<small>${c.is_title_fight?'TITLE · '+(c.weight_class?wcShort(c.weight_class):''):wcShort(c.weight_class)}</small>`;
   const pi=live0.findIndex(z=>z.id===c.id);return `<a class="sc ${on?'on':''} ${lv?'lv':''}" style="${cx&&!on?'opacity:.45':''}" href="fight.html?bout=${c.id}"><em>${cx?'OFF CARD':pos(pi)}</em><b>${esc(lastN((D.fm[c.fighter_a]||{}).full_name))}</b><b>${esc(lastN((D.fm[c.fighter_b]||{}).full_name))}</b>${sm}</a>`}).join('');
  const myPos=Math.max(0,live0.findIndex(c=>c.id===BID));
  // hero
  const days=Math.round((new Date(b.bout_date+'T12:00:00')-new Date(new Date().toDateString()))/86400000);
  const cbL=st==='live'?`<span><b><i class="dot"></i>LIVE</b> · ${curR?'ROUND '+curR+' · ':''}${esc((b.event_name||'').toUpperCase())}</span><span>LIVE CLOCK · STATS EVERY MINUTE</span>`:st==='final'?`<span><b>FINAL</b> · ${esc((b.event_name||'').toUpperCase())} · ${esc(fdate(b.bout_date,{month:'short',day:'numeric'}).toUpperCase())}</span><span>${sch} ROUNDS · ${pos(myPos)}</span>`:canc?`<span><b style="color:var(--red)">CANCELED</b> · ${esc((b.event_name||'').toUpperCase())} · ${esc(fdate(b.bout_date,{month:'short',day:'numeric'}).toUpperCase())}</span><span>OFF THE CARD</span>`:`<span><b>${pos(myPos)}</b> · ${esc((b.event_name||'').toUpperCase())} · ${esc(fdate(b.bout_date,{weekday:'short',month:'short',day:'numeric'}).toUpperCase())}</span><span>${days>0?'IN '+days+' DAY'+(days>1?'S':''):days===0?'TODAY':''} · ${sch} × 5:00</span>`;
  const win=st==='final'&&b.winner_id;
  const side=(f,c0,cls,tot,pts,id)=>{const c=FC(f),nm=f.full_name||'',w=win&&b.winner_id===id;
    const tc=[age(f)!=null?age(f)+' YRS':null,ft(f.height_cm),f.reach_cm?rch(f.reach_cm)+' REACH':null,f.stance?f.stance.toUpperCase():null].filter(Boolean);
    return `<div class="cn ${cls} ${win&&!w?'dim':''}" style="--c:${c};--t:${txc(c)}"><div class="oc" data-prof="${id}" role="link" tabindex="0" aria-label="Open ${esc(nm)}'s profile" style="cursor:pointer"><i${f.photo_url?` style="background:#0F0F12 url('${esc(f.photo_url)}') center top/cover no-repeat"`:''}>${f.photo_url?'':esc(ini(nm))}</i></div><div>${w?'<div class="wn">WINNER</div>':'<small>'+(cls?'RIGHT':'LEFT')+' CORNER</small>'}<h1><span>${esc(firstN(nm).toUpperCase())}</span>${esc(lastN(nm).toUpperCase())}</h1><div class="rec">${esc(recOf(f))}<em title="${esc(f.nationality||'')}" style="font-style:normal;font-size:20px;line-height:1">${rflag(f.nationality)||esc(f.nationality||'')}</em></div>`+
     (has?`<div class="lt"><span><b>SIG</b>${tot.sl}</span><span><b>TD</b>${tot.tdl}</span><span><b>KD</b>${tot.kd}</span><span><b>CTRL</b>${mmss(tot.ct)}</span><span><b>SUB</b>${tot.sb}</span></div><div class="pts"><small>FIGHT POINTS${st==='live'?' · LIVE':''}</small>${f1(pts)}</div>`:`<div class="tc">${tc.map(t=>`<span>${esc(t)}</span>`).join('')}</div>`)+`</div></div>`};
  const pips=Array.from({length:sch},(_,i)=>{const r=i+1;return `<i class="${st==='live'?(r<curR?'d':r===curR?'n':''):''}"></i>`}).join('');
  const mid=st==='live'?`<div class="vsb"><div class="ring"><i></i></div><div class="big" id="lrnd">${CLK&&CLK.round?'R'+CLK.round:curR?'R'+curR:'R1'}</div><div id="lclk" style="font-family:Oswald,sans-serif;font-size:24px;letter-spacing:1px;color:#2CE6FF;min-height:28px">${CLK&&CLK.time?esc(CLK.time):''}</div><div class="pips">${pips}</div><div class="belt" style="background:var(--red);color:#fff"><span class="dot" style="background:#fff"></span>LIVE</div></div>`:
    st==='final'?`<div class="vsb"><div class="ring"><i></i></div><div class="mth">${esc(mth(b.method))}</div><div class="s" style="font-size:14px;color:var(--ink)">${b.end_round?'ROUND '+b.end_round:''}${b.end_time?' · '+esc(b.end_time):''}</div>${b.method_detail?`<div class="s">${esc(b.method_detail)}</div>`:''}<div class="belt">FINAL</div></div>`:
    `<div class="vsb"><div class="ring"><i></i></div><div class="vs">VS</div>${canc?'<div class="belt" style="background:var(--red);color:#fff">CANCELED</div>':`<div class="belt">${b.is_title_fight?'TITLE FIGHT':esc((b.weight_class||'').toUpperCase())}</div>`}<div class="s">${esc(b.event_name||'')}</div></div>`;
  window.__bwc=b.weight_class||'';
  const hero=`<section class="cage"><div class="cg"><div class="cb">${cbL}</div><div class="arena">${side(fa,'var(--L)','',A,pa.total,b.fighter_a)}${mid}${side(fb,'var(--R)','r',B,pb.total,b.fighter_b)}</div></div></section>`;
  let share='';
  if(has&&A.sl+B.sl>0){const sh=Math.round(A.sl/(A.sl+B.sl)*100);share=`<section class="share"><div class="bar" style="--a:${A.sl};--b:${B.sl}"><span></span><span></span></div><div class="bl"><span>${esc(names[0].toUpperCase())} ${sh}%</span><em>Share of significant strikes landed</em><span>${100-sh}% ${esc(names[1].toUpperCase())}</span></div></section>`}
  else if(st==='up'&&!canc)share=oddsBar(D);
  // round table
  const rcols=Array.from({length:sch},(_,i)=>i+1);
  const rcell=(RX,i)=>rn.includes(i)?`<td${st==='live'&&i===curR?' class="hi"':''}>${RX[i].sl}</td>`:(st==='live'&&i===curR+1?'<td class="lv">●</td>':'<td>–</td>');
  const rtab=st==='up'?`<div class="p"><span class="tag">LIVE ON FIGHT NIGHT</span><h2>ROUND BY ROUND</h2><table><tr><th>Fighter</th>${rcols.map(i=>`<th>${i}</th>`).join('')}<th>Result</th></tr><tr><td>${esc(names[0])}</td>${rcols.map(()=>'<td>–</td>').join('')}<td>–</td></tr><tr><td>${esc(names[1])}</td>${rcols.map(()=>'<td>–</td>').join('')}<td>–</td></tr></table><div class="note">Sig. strikes, takedowns and knockdowns fill in each round. The result and method land here when it ends.</div></div>`:
    `<div class="p"><span class="tag">${st==='live'?'LIVE':'FINAL'}</span><h2>ROUND BY ROUND</h2>${hasR?`<table class="rtab"><tr><th>Sig. strikes</th>${rcols.map(i=>`<th>${i}</th>`).join('')}<th>Tot</th></tr><tr><td>${esc(names[0])}</td>${rcols.map(i=>rcell(RA,i)).join('')}<td class="hi">${A.sl}</td></tr><tr><td>${esc(names[1])}</td>${rcols.map(i=>rcell(RB,i)).join('')}<td class="hi">${B.sl}</td></tr></table><div class="note">${st==='live'?'Rounds fill in as they are scored.':esc(b.method_detail||'')}</div>`:'<div class="note" style="margin:0">Round-by-round stats are not available for this fight. Full-fight totals are shown.</div>'}</div>`;
  const ptsP=has?`<div class="p gold"><h2>FIGHT POINTS</h2><table class="pt"><tr><th></th><th>${esc(names[0].slice(0,3).toUpperCase())}</th><th>${esc(names[1].slice(0,3).toUpperCase())}</th></tr>${pa.rows.map((r,i)=>`<tr><td>${r[0]}</td><td>${f1(r[1])}</td><td>${f1(pb.rows[i][1])}</td></tr>`).join('')}<tr class="tot"><td>Total</td><td>${f1(pa.total)}</td><td>${f1(pb.total)}</td></tr></table><div class="note">Standard scoring. Updates with every stat${st==='live'?', live':''}.</div></div>`:'';
  const c1=rtab+ptsP+(st==='up'?`<div class="p"><h2>RECENT FIGHTS</h2>${recentHtml(D)}</div>`:cardLeft(D,st));
  // center
  const tapeP=`<div class="p gold"><h2>TALE OF THE TAPE</h2>${tapeRows(D)}${st==='up'?perFight(D):''}</div>`;
  let c2;
  if(st==='up')c2=tapeP+commentsHtml(st);
  else{const MXZ=Math.max(1,A.hd,A.bd,A.lg,B.hd,B.bd,B.lg),hasT=A.hd+A.bd+A.lg+B.hd+B.bd+B.lg>0;
   c2=`<div class="p gold"><span class="tag">${st==='live'?(curR?'THROUGH ROUND '+curR:'LIVE'):'WHOLE FIGHT'}</span><h2>FIGHT STATS</h2>${A.sl+B.sl+A.tl+B.tl+A.tdl+B.tdl+A.kd+B.kd===0?'<div class="note" style="margin:0">Stats appear here as soon as the first numbers come in.</div>':dual('Sig. strikes landed',A.sl,B.sl)+(A.sa&&B.sa?dual('Sig. strike accuracy',Math.round(A.sl/A.sa*100),Math.round(B.sl/B.sa*100),'%'):'')+dual('Total strikes',A.tl,B.tl)+dual('Knockdowns',A.kd,B.kd)+dual('Takedowns',A.tdl,B.tdl)+dual('Control time',A.ct/60,B.ct/60,' min',f1)+dual('Submission attempts',A.sb,B.sb)+dual('Reversals',A.rv,B.rv)}</div>`+
   (hasT?`<div class="p"><h2>STRIKES TAKEN</h2><div class="hm"><div><div class="hh" style="--c:var(--L)">${esc(names[0].toUpperCase())}</div>${silo(B.hd,B.bd,B.lg,MXZ,names[0])}</div><div><div class="hh" style="--c:var(--R)">${esc(names[1].toUpperCase())}</div>${silo(A.hd,A.bd,A.lg,MXZ,names[1])}</div></div><div class="note">Darker red means more strikes landed on that area. Percent is share of strikes that fighter took.</div>${A.ds+B.ds+A.cl+B.cl+A.gr+B.gr?`<div class="sg">POSITION</div>${dual('Distance',A.ds,B.ds)}${dual('Clinch',A.cl,B.cl)}${dual('Ground',A.gr,B.gr)}`:''}</div>`:'')+
   (hasR?`<div class="p"><h2>MOMENTUM BY ROUND</h2>${chart(rn,RA,RB,curR)}<div class="note"><span style="color:var(--L)">■</span> ${esc(names[0])} &nbsp; <span style="color:var(--R)">■</span> ${esc(names[1])} · sig. strikes landed each round</div></div>`:'')+tapeP+commentsHtml(st)}
  const feedP=st==='up'?`<div class="p"><h2>FIGHT FEED</h2><div class="fe"><b>Waiting for the first bell</b>Knockdowns, takedowns, submissions and every round's totals post here as the fight happens.</div></div>`:
    `<div class="p gold"><h2>FIGHT FEED</h2>${has?feedHtml(D,st,A,B,names):'<div class="fe"><b>Waiting for the first numbers</b>Stats post here as the fight is scored.</div>'}<div class="note">Built from the official round-by-round stats, so it shows each round, not the exact second.</div></div>`;
  const covP=`<div class="p"><h2>COVERAGE</h2>${covHtml(D,st==='up'?'Opponent changes, weight misses, injuries, moved dates and fight-week news post here as the news sync finds them. Each item is matched to the fighters in this fight.':st==='live'?'Fight-night news and injury updates post here as they happen.':'Results, post-fight reaction, bonuses and what is next for each fighter post here as they come in.')}</div>`;
  const c3=feedP+covP+pollHtml(D,st)+mineHtml(D,st,[pa.total,pb.total]);
  $('#root').innerHTML=`<div class="strip">${strip}</div>${hero}${share}<div class="grid"><div class="c1">${c1}</div><div class="c2">${c2}</div><div class="c3">${c3}</div></div>`;
  const cur=$('.strip .sc.on');if(cur&&!render.scrolled){cur.scrollIntoView({inline:'center',block:'nearest'});render.scrolled=1}
}


/* ---------- comment composer ---------- */
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function gifLoad(q){const g=X.gifs;g.q=q||'';g.busy=true;drawTray();
  try{const r=await fetch(FN+'gif-search'+(q?'?q='+encodeURIComponent(q):''));const j=await r.json();g.enabled=!!j.enabled;g.results=j.results||[]}catch(_){g.enabled=false}
  g.busy=false;if(X.tray==='gif'){if(g.enabled===false)paint();else drawTray()}}
function drawTray(){const t=$('#tray');if(t&&X.tray==='gif'){const f=document.activeElement&&document.activeElement.id==='gq'?document.activeElement:null,v=f?f.value:null;t.innerHTML=trayGif();if(f){const n=$('#gq');if(n){n.value=v;n.focus()}}}}
let gqT=null;
document.addEventListener('input',e=>{const t=e.target;
  if(t.id==='cin'){const c=$('#cct');if(c)c.textContent=t.value.length+'/1000'}
  else if(t.id==='gq'){clearTimeout(gqT);gqT=setTimeout(()=>gifLoad(t.value.trim()),400)}
  else if(t.id==='gurl'){const v=t.value.trim(),er=$('#gerr');if(!v)return;if(GIFOK.test(v)&&/\.(gif|webp)(\?|$)/i.test(v)){X.draft.gif=v;X.tray=null;paint()}else if(er)er.textContent='Use a direct link from Giphy, Tenor or Imgur that ends in .gif'}});
document.addEventListener('change',async e=>{const t=e.target;if(t.id!=='cfile'||!t.files[0])return;const f=t.files[0];t.value='';
  if(!/^image\//.test(f.type))return toast('Pick an image');if(f.size>15*1024*1024)return toast('That photo is too big');
  toast('Preparing photo…');
  try{let blob=f,ext=(f.type.split('/')[1]||'jpg').replace('jpeg','jpg');
    if(f.type!=='image/gif'){const bm=await createImageBitmap(f),k=Math.min(1,1280/Math.max(bm.width,bm.height)),cv=document.createElement('canvas');cv.width=Math.round(bm.width*k);cv.height=Math.round(bm.height*k);cv.getContext('2d').drawImage(bm,0,0,cv.width,cv.height);blob=await new Promise(r=>cv.toBlob(r,'image/jpeg',.82));ext='jpg'}
    if(blob.size>3*1024*1024)return toast('That image is over 3 MB');
    X.draft.img={blob,ext,preview:URL.createObjectURL(blob)};X.tray=null;paint()}catch(_){toast("Couldn't read that image")}});
async function postComment(){
  if(X.posting||!X.uid)return;const ta=$('#cin'),body=((ta&&ta.value)||'').trim(),d=X.draft;
  if(!body&&!d.img&&!d.gif&&!d.stk)return toast('Write something first');
  if(Date.now()-X.last<3000)return toast('Slow down a sec');
  X.posting=true;X.last=Date.now();const keep=ta?ta.value:'';paint();const t2=$('#cin');if(t2)t2.value=keep;
  try{let image_url=null;
    if(d.img){const path=X.uid+'/'+Date.now()+'-'+Math.random().toString(36).slice(2,8)+'.'+d.img.ext,{error:ue}=await sb.storage.from('fight-media').upload(path,d.img.blob,{contentType:d.img.blob.type||'image/jpeg',cacheControl:'31536000'});if(ue)throw ue;image_url=sb.storage.from('fight-media').getPublicUrl(path).data.publicUrl}
    const row={bout_id:BID,display_name:(X.name||'Fan').slice(0,40),body:body.slice(0,1000),parent_id:X.reply||null,gif_url:d.gif||null,sticker:d.stk||null,image_url};
    const {data,error}=await sb.from('fight_comments').insert(row).select('id,user_id,display_name,body,parent_id,gif_url,image_url,sticker,created_at').single();
    if(error)throw error;X.cm.unshift(data);X.draft={gif:null,img:null,stk:null};X.reply=null;X.tray=null;X.posting=false;paint();const t3=$('#cin');if(t3)t3.value='';
    if(row.parent_id)X.open[row.parent_id]=1;paint()
  }catch(e){console.error(e);X.posting=false;paint();const t4=$('#cin');if(t4)t4.value=keep;toast("Couldn't post. Try again.")}}
function hashJump(){const h=location.hash;if(!/^#c-/.test(h))return;const el=document.getElementById(h.slice(1));if(el){el.classList.add('hl');el.scrollIntoView({block:'center'})}}

/* ---------- boot + live ---------- */
let DATA=null,busy=false;
async function refresh(full){
  if(busy)return;busy=true;
  if(LIVEMODE){try{const nid=await resolveLive();if(nid&&nid!==BID){BID=nid;DATA=null;CLK=null;if(ch){sb.removeChannel(ch);ch=null}if(ch2){sb.removeChannel(ch2);ch2=null}}}catch(_){}}
  try{const D=await load();if(!D){$('#root').innerHTML='<div class="empty">Fight not found.</div>';return}
    const first=!DATA;
    if(first){D.hist={};D.news=null;D.mine=[]}else{D.hist=DATA.hist;D.news=DATA.news;D.mine=DATA.mine;D.myLeagues=DATA.myLeagues}
    DATA=D;paint();schedule();
    if(first||full){busy=false;const E={b:D.b,fm:D.fm};await loadExtras(E);D.hist=E.hist;D.news=E.news;D.mine=E.mine;D.myLeagues=E.myLeagues;paint()}}
  catch(e){console.error(e);if(!DATA)$('#root').innerHTML='<div class="empty">Could not load this fight. Pull to refresh.</div>'}
  finally{busy=false}
}
function paint(){if(!DATA)return;const c0=$('#cin'),keep=c0?c0.value:null,had=c0&&document.activeElement===c0,y=scrollY;render(DATA);const c1=$('#cin');if(c1&&keep){c1.value=keep;const n=$('#cct');if(n)n.textContent=keep.length+'/1000';if(had)c1.focus()}scrollTo(0,y)}
let tm=null,ch=null,CLK=null;
// Round clock from Cito's live endpoint (via live-clock), every ~2.5s while the fight is live. Shown exactly as Cito sends it.
setInterval(async()=>{try{if(!DATA||DATA.b.status!=='live'||!DATA.b.cito_bout_id||document.hidden)return;const r=await fetch(FN+'live-clock',{cache:'no-store'});const j=await r.json();const c=j&&j.bouts&&j.bouts[String(DATA.b.cito_bout_id)];if(!c)return;CLK=c;const t=document.getElementById('lclk'),n=document.getElementById('lrnd');if(t)t.textContent=c.time||'';if(n&&c.round)n.textContent='R'+c.round}catch(e){}},2500);
function social(){let d;ch2=sb.channel('fightsoc-'+BID).on('postgres_changes',{event:'*',schema:'public',table:'fight_comments',filter:'bout_id=eq.'+BID},()=>{clearTimeout(d);d=setTimeout(()=>loadSocial().then(paint).catch(()=>{}),700)}).on('postgres_changes',{event:'*',schema:'public',table:'fight_reactions',filter:'bout_id=eq.'+BID},()=>{clearTimeout(d);d=setTimeout(()=>loadSocial().then(paint).catch(()=>{}),700)}).subscribe()}
let ch2=null;
function schedule(){if(!ch2)social();clearTimeout(tm);if(DATA&&DATA.b.status==='completed'&&!LIVEMODE)return;tm=setTimeout(()=>{if(document.hidden)return schedule();refresh(false)},15000);
  if(!ch&&DATA){let deb;const bump=()=>{clearTimeout(deb);deb=setTimeout(()=>refresh(false),1200)};
   ch=sb.channel('fight-'+BID).on('postgres_changes',{event:'*',schema:'public',table:'bouts',filter:'id=eq.'+BID},bump).on('postgres_changes',{event:'*',schema:'public',table:'mma_stats'},bump).subscribe()}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&DATA&&DATA.b.status!=='completed')refresh(false)});

/* ---------- actions ---------- */
document.addEventListener('click',async e=>{
  const t=e.target;
  const pf=t.closest('[data-prof]');if(pf){const lid=DATA&&DATA.lid;if(lid)top.location.href='league.html?open='+encodeURIComponent(lid)+'&fighter='+encodeURIComponent(pf.dataset.prof);else toast('Join a league to open fighter profiles');return}
  const cf=t.closest('[data-cf] button');if(cf){const w=cf.closest('.p');w.querySelectorAll('[data-cf] button').forEach(x=>x.classList.toggle('on',x===cf));w.querySelectorAll('[data-cl] .cv').forEach(a=>a.style.display=cf.dataset.k==='all'||a.dataset.k===cf.dataset.k?'':'none');return}
  if(!DATA)return;const b=DATA.b;
  const pk=t.closest('[data-pick]'),me=t.closest('[data-meth]');
  if((pk||me)&&!['live','completed','cancelled'].includes(b.status)){if(!X.uid)return toast('Sign in to make your call');
    const cur=X.my||{fighter_id:null,method:null};const row={bout_id:BID,user_id:X.uid,fighter_id:pk?pk.dataset.pick:cur.fighter_id,method:me?(cur.method===me.dataset.meth?null:me.dataset.meth):cur.method};
    if(!row.fighter_id)return toast('Pick a fighter first');
    X.picks=X.picks.filter(p=>p.user_id!==X.uid).concat([row]);X.my=row;render(DATA);
    const {error}=await sb.from('fight_picks').upsert({...row,updated_at:new Date().toISOString()},{onConflict:'bout_id,user_id'});if(error){toast("Couldn't save your call");loadSocial().then(()=>render(DATA))}return}
  const rx=t.closest('[data-rx]');if(rx){if(!X.uid)return toast('Sign in to react');const k=rx.dataset.rx,had=X.rx.some(x=>x.user_id===X.uid&&x.reaction===k);
    if(had){X.rx=X.rx.filter(x=>!(x.user_id===X.uid&&x.reaction===k));render(DATA);await sb.from('fight_reactions').delete().match({user_id:X.uid,target_type:'bout',target_id:BID,reaction:k})}
    else{X.rx.push({user_id:X.uid,reaction:k});render(DATA);const {error}=await sb.from('fight_reactions').insert({bout_id:BID,target_type:'bout',target_id:BID,reaction:k});if(error){X.rx=X.rx.filter(x=>!(x.user_id===X.uid&&x.reaction===k));render(DATA)}}return}
  const tray=t.closest('[data-tray]');if(tray){const k=tray.dataset.tray;if(!X.uid)return toast('Sign in to comment');if(k==='img'){$('#cfile').click();return}X.tray=X.tray===k?null:k;paint();if(X.tray==='gif')gifLoad(X.gifs.q);return}
  const stk=t.closest('[data-stk]');if(stk){X.draft.stk=stk.dataset.stk;X.tray=null;paint();return}
  const gf=t.closest('[data-gif]');if(gf){X.draft.gif=gf.dataset.gif;X.tray=null;paint();return}
  const rm=t.closest('[data-rmatt]');if(rm){X.draft[rm.dataset.rmatt]=null;paint();return}
  const so=t.closest('[data-sort]');if(so){X.sort=so.dataset.sort;paint();return}
  const mo=t.closest('[data-more]');if(mo){X.open[mo.dataset.more]=1;paint();return}
  const zm=t.closest('[data-zoom]');if(zm){const lb=$('#lb');lb.firstElementChild.src=zm.dataset.zoom;lb.style.display='grid';return}
  if(t.closest('#lb')){$('#lb').style.display='none';return}
  const rpl=t.closest('[data-creply]');if(rpl){if(!X.uid)return toast('Sign in to reply');X.reply=rpl.dataset.creply||null;paint();const ta=$('#cin');if(ta){ta.focus();ta.scrollIntoView({block:'center',behavior:'smooth'})}return}
  const lk=t.closest('[data-clike]');if(lk){if(!X.uid)return toast('Sign in to like');const id=lk.dataset.clike,had=X.cl.some(x=>x.target_id===id&&x.user_id===X.uid);
    if(had){X.cl=X.cl.filter(x=>!(x.target_id===id&&x.user_id===X.uid));paint();await sb.from('fight_reactions').delete().match({user_id:X.uid,target_type:'comment',target_id:id,reaction:'like'})}
    else{X.cl.push({user_id:X.uid,reaction:'like',target_type:'comment',target_id:id});paint();const {error}=await sb.from('fight_reactions').insert({bout_id:BID,target_type:'comment',target_id:id,reaction:'like'});if(error){X.cl=X.cl.filter(x=>!(x.target_id===id&&x.user_id===X.uid));paint()}}return}
  const csh=t.closest('[data-cshare]');if(csh){const id=csh.dataset.cshare,c=X.cm.find(x=>x.id===id),url=location.origin+location.pathname+'?bout='+BID+'#c-'+id,txt=(c?c.display_name+': '+(c.body||'').slice(0,100):'Comment on Combat');let ch='copy';
    try{if(navigator.share){await navigator.share({title:'Combat comment',text:txt,url});ch='native'}else{await navigator.clipboard.writeText(url);toast('Link copied')}}catch(_){return}sb.from('fight_shares').insert({bout_id:BID,channel:ch});return}
  if(t.closest('[data-post]')){await postComment();return}
  const cd=t.closest('[data-cdel]');if(cd){const id=cd.dataset.cdel;X.cm=X.cm.filter(c=>c.id!==id&&c.parent_id!==id);paint();await sb.from('fight_comments').delete().eq('id',id);return}
  const cr=t.closest('[data-crep]');if(cr){const {error}=await sb.from('fight_comment_reports').insert({comment_id:cr.dataset.crep,reason:'reported'});toast(error?'Already reported. Thanks.':'Reported. Thanks.');return}
  if(t.closest('[data-share]')){const f=DATA.fm,w=b.winner_id?f[b.winner_id].full_name:'',l=b.winner_id?f[b.winner_id===b.fighter_a?b.fighter_b:b.fighter_a].full_name:'',txt=w?w+' def. '+l+' ('+mth(b.method)+')':lastN(f[b.fighter_a].full_name)+' vs '+lastN(f[b.fighter_b].full_name);let ch='copy';
    try{if(navigator.share){await navigator.share({title:'Combat fight',text:txt,url:location.href});ch='native'}else{await navigator.clipboard.writeText(txt+' '+location.href);toast('Copied')}}catch(_){return}sb.from('fight_shares').insert({bout_id:BID,channel:ch})}
});
document.documentElement.classList.add('emb');$('#back').style.display='none';
$('#back').addEventListener('click',e=>{if(history.length>1&&(!document.referrer||new URL(document.referrer).origin===location.origin)){e.preventDefault();history.back()}});

(async()=>{
  if(LIVEMODE){try{BID=await resolveLive()}catch(_){}}
  if(!BID){$('#root').innerHTML='<div class="empty">No fight selected.</div>';return}
  try{const u=await CombatAuth.getUser();if(u){X.uid=u.id;const p=await CombatAuth.getProfile(u.id);X.name=(p&&p.display_name)||''}}catch(_){}
  loadSocial().then(()=>{paint();hashJump()}).catch(()=>{});
  await refresh(true);hashJump();
})();
