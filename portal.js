/* SICAP: programa imprimible y publicación de una instantánea sin datos de contacto. */
(()=>{
const $=id=>document.getElementById(id);
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e};
const add=(p,tag,text,cls)=>{const e=el(tag,text,cls);p.append(e);return e};
const logo='assets/logo-fd-color.png';
const DEMO_TODAY='2026-05-06';
const date=v=>/^\d{4}-\d{2}-\d{2}$/.test(v||'')?v.split('-').reverse().join('/'):v||'Sin fecha';
const today=()=>DEMO_TODAY;
const byDate=(a,b)=>(a.date||'9999').localeCompare(b.date||'9999');
const clean=v=>String(v??'').replace(/\s+/g,' ').trim();
function sentenceCase(text){
  const raw=String(text??'');
  if(!raw.trim()) return raw;
  if(/[a-záéíóúüñ]/.test(raw)) return raw;
  let s=raw.toLocaleLowerCase('es');
  s=s.replace(/(^|[\n.!?]\s*)([a-záéíóúüñ])/g,(m,p,c)=>p+c.toLocaleUpperCase('es'));
  s=s.replace(/\b(i|ii|iii|iv|v|vi|vii|viii|ix|x)\b/g,m=>m.toUpperCase());
  return s;
}
const normalizeText=text=>String(text??'').split('\n').map(line=>sentenceCase(line)).join('\n');

function program(data){
  const p=el('article',null,'official-program');
  const img=add(p,'img');
  img.src=logo; img.alt='UNCUYO · Facultad de Derecho'; img.className='official-logo';
  add(p,'div','Programa de estudios','doc-kicker');
  const h1=add(p,'h1',null);
  add(h1,'span',clean(data.subject),'doc-title');
  add(h1,'small','· turno '+String(data.shift||'').toLocaleLowerCase('es'),'doc-shift');
  add(p,'div',`Año académico ${data.year}`,'doc-subtitle');
  const meta=add(p,'dl',null,'doc-meta');
  for(const [k,v] of data.meta){add(meta,'dt',k);add(meta,'dd',normalizeText(v)||'\u00a0')}
  const section=(title,value)=>{if(!value)return;add(p,'h2',title);add(p,'p',normalizeText(value))};
  section('Objetivos del plan de estudios',data.planObjectives);
  section('Contenidos mínimos',data.minimum);
  add(p,'h2','Equipo docente');
  for(const t of data.team){
    add(p,'p',[t.position,t.title,normalizeText(t.name),t.university?'('+normalizeText(t.university)+')':''].filter(Boolean).join(' '),'doc-person');
  }
  section('Encuadre / fundamentación',data.frame);
  section('Objetivo general',data.generalObjective);section('Objetivos específicos',data.objectives.map((t,i)=>`${i+1}. ${normalizeText(t)}`).join('\n'));
  section('Metodología',data.method);
  for(const [i,u] of data.units.entries()){
    add(p,'h2',`Unidad ${i+1} · ${normalizeText(u.name)}`);
    if(u.expectations?.length) section('Expectativas de logro',u.expectations.map(normalizeText).join('\n'));
    section('Contenidos',u.topics.map((t,j)=>`${j+1}. ${normalizeText(t)}`).join('\n'));
    for(const [label,refs] of [['Bibliografía obligatoria',u.required],['Bibliografía complementaria',u.extra]]){
      if(refs?.length){add(p,'h3',label);refs.forEach(r=>add(p,'p',normalizeText(r),'doc-reference'));}
    }
  }
  if(data.general?.length){add(p,'h2','Bibliografía general'); data.general.forEach(r=>add(p,'p',normalizeText(r),'doc-reference'));}
  add(p,'h2','Evaluación');
  for(const [k,v] of data.criteria||[]) if(v){add(p,'h3',k);add(p,'p',normalizeText(v));}
  return p;
}

const styles=`.official-program{background:#fff;color:#243746;font:15px/1.6 Arial,sans-serif;max-width:900px;margin:auto;padding:clamp(16px,4vw,44px);border:1px solid #d7e2e8;border-radius:12px;box-sizing:border-box;overflow-wrap:anywhere}.official-program .official-logo{display:block;width:min(100%,410px);height:auto;margin:0 auto 10px}.official-program h1{color:#073d58;text-align:center;font-size:clamp(25px,4vw,36px);margin:8px 0 4px;display:flex;gap:10px;align-items:baseline;justify-content:center;flex-wrap:wrap}.official-program h1 .doc-shift{font-size:.46em;font-weight:500;color:#496879}.doc-kicker,.doc-subtitle{text-align:center;color:#496879}.doc-kicker{letter-spacing:.08em;font-size:12px}.doc-subtitle{margin-bottom:24px}.doc-meta{display:grid;grid-template-columns:minmax(120px,1fr) minmax(0,2fr);border-top:2px solid #b59a55;margin:0}.doc-meta dt,.doc-meta dd{margin:0;padding:7px 9px;border-bottom:1px solid #d7e2e8}.doc-meta dt{font-weight:bold;color:#073d58}.official-program h2{color:#073d58;border-bottom:1px solid #b59a55;padding-bottom:5px;margin:24px 0 10px;font-size:20px}.official-program h3{color:#315c72;font-size:16px;margin:16px 0 6px}.official-program p{white-space:pre-wrap;margin:7px 0;font-weight:400}.doc-reference{padding-left:18px;text-indent:-18px}.doc-person{margin:4px 0!important}@media print{@page{size:A4;margin:17mm}.official-program{border:0;padding:0;max-width:none;font-size:11pt}.official-program h2,.official-program h3{break-after:avoid}.official-program .official-logo{width:95mm}body{margin:0;background:white!important;color:#243746!important}*{print-color-adjust:exact;-webkit-print-color-adjust:exact}}`;
function installStyle(){const s=el('style',styles);document.head.append(s)}
installStyle();

function printProgram(data){
  const w=window.open('','_blank');
  if(!w){alert('Permití las ventanas emergentes para imprimir el programa.');return}
  w.document.title='Programa de estudios · '+data.subject;
  w.document.head.append(el('style',styles));
  const p=program(data);
  p.querySelector('img').src=new URL(logo,location.href).href;
  w.document.body.append(p);
  const image=p.querySelector('img');
  const run=()=>{w.focus();w.print()};
  if(image.complete)run(); else {image.onload=run; image.onerror=run}
}

// Native editable DOCX, no external library. ZIP stored entries with CRC32.
const enc=new TextEncoder(), bytes=s=>typeof s==='string'?enc.encode(s):s, xml=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c])).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'');
function zip(files){let parts=[],central=[],offset=0,total=0;const make=n=>new Uint8Array(n), put=(b,o,v,n=4)=>{for(let i=0;i<n;i++)b[o+i]=(v>>>(8*i))&255};for(const [name,value] of Object.entries(files)){const n=bytes(name),v=bytes(value);let crc=-1;for(const b of v){crc^=b;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}crc=(crc^-1)>>>0;const h=make(30);put(h,0,0x04034b50);put(h,4,20,2);put(h,14,crc);put(h,18,v.length);put(h,22,v.length);put(h,26,n.length,2);parts.push(h,n,v);const c=make(46);put(c,0,0x02014b50);put(c,4,20,2);put(c,6,20,2);put(c,16,crc);put(c,20,v.length);put(c,24,v.length);put(c,28,n.length,2);put(c,42,offset);central.push(c,n);offset+=h.length+n.length+v.length;total+=c.length+n.length}const end=make(22);put(end,0,0x06054b50);put(end,8,Object.keys(files).length,2);put(end,10,Object.keys(files).length,2);put(end,12,total);put(end,16,offset);return new Blob([...parts,...central,end],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'})}
async function docx(data){try{const image=new Uint8Array(await (await fetch(logo)).arrayBuffer());const para=(t,size=22,bold=false,center=false,color='243746')=>`<w:p><w:pPr><w:spacing w:after="100"/>${center?'<w:jc w:val="center"/>':''}${bold?'<w:keepNext/>':''}</w:pPr><w:r><w:rPr><w:color w:val="${color}"/><w:sz w:val="${size}"/>${bold?'<w:b/>':''}</w:rPr>${String(t).split('\n').map((x,i)=>(i?'<w:br/>':'')+'<w:t xml:space="preserve">'+xml(x)+'</w:t>').join('')}</w:r></w:p>`;let body=`<w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:drawing><wp:inline><wp:extent cx="3900000" cy="736000"/><wp:docPr id="1" name="Logo institucional"/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="0" name="logo.png"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rId1"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="3900000" cy="736000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`;for(const e of program(data).children){if(e.tagName==='IMG')continue;if(e.tagName==='DL'){for(let i=0;i<e.children.length;i+=2)body+=para(e.children[i].textContent+': '+e.children[i+1].textContent);continue}const h=/^H[123]$/.test(e.tagName);body+=para(e.textContent,e.tagName==='H1'?36:e.tagName==='H2'?28:e.tagName==='H3'?24:22,h,e.tagName==='H1'||e.className==='doc-kicker'||e.className==='doc-subtitle',h?'073D58':'243746')}const types='<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>';const rel=(type,target)=>`<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/${type}" Target="${target}"/></Relationships>`;const doc=`<?xml version="1.0" encoding="UTF-8"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1000" w:right="1000" w:bottom="1000" w:left="1000"/></w:sectPr></w:body></w:document>`;const blob=zip({'[Content_Types].xml':types,'_rels/.rels':rel('officeDocument','word/document.xml'),'word/document.xml':doc,'word/_rels/document.xml.rels':rel('image','media/logo.png'),'word/media/logo.png':image});const a=el('a');a.href=URL.createObjectURL(blob);a.download=`Programa-${data.subject}-${data.year}.docx`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}catch(e){alert('No se pudo generar el documento editable.')}}

const b64=b=>{let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const un64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
async function share(data){try{let raw=bytes(JSON.stringify(data)),prefix='j';if(typeof CompressionStream!=='undefined'){raw=new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());prefix='g'}const u=new URL('catedra.html',location.href);u.hash=prefix+b64(raw);const dialog=el('dialog',null,'share-dialog');add(dialog,'h2','Compartir información de la cátedra');add(dialog,'p','El enlace contiene una copia de la planificación actual, sin correos ni enlaces privados. Si editás la planificación, generá otro enlace.');const t=add(dialog,'textarea');t.value=u.href;t.readOnly=true;const copy=add(dialog,'button','Copiar enlace');copy.onclick=async()=>{try{await navigator.clipboard.writeText(t.value);copy.textContent='Enlace copiado'}catch(e){t.select();document.execCommand('copy')}};const open=add(dialog,'a','Abrir vista compartida');open.href=u.href;open.target='_blank';open.rel='noopener';const close=add(dialog,'button','Cerrar');close.onclick=()=>dialog.close();dialog.onclose=()=>dialog.remove();document.body.append(dialog);dialog.showModal();t.select()}catch(e){alert('No se pudo generar el enlace.')}}
function review(data){const host=$('review');host.replaceChildren();const bar=()=>{const r=el('div',null,'review-actions');for(const [label,fn] of [['Descargar PDF',()=>printProgram(data)],['Descargar documento editable',()=>docx(data)],['Compartir información',()=>share(data)]]){const b=add(r,'button',label);b.type='button';b.onclick=fn}return r};host.append(bar(),program(data),bar())}

function publicView(data){
  const host=$('publicRoot'); host.replaceChildren();
  const toolbar=add(host,'div',null,'public-toolbar');
  const theme=add(toolbar,'button','☾ Oscuro','public-theme'); theme.type='button';
  const root=document.documentElement;
  const applyTheme=mode=>{root.dataset.theme=mode; theme.textContent=mode==='dark'?'☀ Claro':'☾ Oscuro'; theme.setAttribute('aria-pressed',String(mode==='dark')); document.body.dataset.ready='true';};
  theme.onclick=()=>applyTheme(root.dataset.theme==='dark'?'light':'dark');
  applyTheme(root.dataset.theme||'light');

  const hero=add(host,'section',null,'public-hero');
  const heroLogo=add(hero,'img'); heroLogo.src=logo; heroLogo.alt='UNCUYO · Facultad de Derecho'; heroLogo.className='public-logo';
  add(hero,'h1',clean(data.subject));
  add(hero,'p',`Abogacía · ${data.year} · turno ${String(data.shift||'').toLocaleLowerCase('es')}`,'sub');
  add(hero,'p',`Vista compartida · fecha de referencia ${date(today())}`,'sub public-note');

  const now=today(), lessons=[...data.lessons].sort(byDate), assessments=[...data.assessments].sort(byDate);
  function card(x,kind){
    const r=el('article',null,'lesson '+(x.date&&x.date<now?'past':x.date===now?'current':''));
    add(r,'div',date(x.date),'lesson-date');
    add(r,'strong',kind==='assessment'?normalizeText(x.name):normalizeText(x.topic));
    if(x.detail) add(r,'p',normalizeText(x.detail));
    if(x.teacher) add(r,'p',normalizeText(x.teacher),'sub');
    if(x.modality&&x.modality!=='No corresponde') add(r,'p',normalizeText(x.modality),'sub');
    return r;
  }
  add(host,'h2','Próximas 3 clases');
  const next=lessons.filter(x=>x.date>=now&&!/feriado|suspensi[oó]n|marcha|trabajo pr[aá]ctico|parcial/i.test(x.topic)).slice(0,3);
  if(!next.length) add(host,'p','No hay próximas clases programadas.','sub'); else next.forEach(x=>host.append(card(x)));
  add(host,'h2','Fechas importantes');
  if(!assessments.length) add(host,'p','No hay evaluaciones cargadas.');
  assessments.forEach(x=>host.append(card({...x,detail:''},'assessment')));

  const nav=add(host,'nav',null,'public-tabs'), panel=add(host,'section');
  const tabs=['Cronograma','Evaluaciones','Programa de estudios'];
  function draw(i){
    panel.replaceChildren();
    [...nav.children].forEach((b,j)=>b.setAttribute('aria-selected',String(i===j)));
    if(i===2){panel.append(program(data)); return;}
    add(panel,'h2',tabs[i]);
    const list=i===0?lessons:assessments;
    const upcoming=list.find(x=>x.date>=now);
    for(const x of list){const c=card(x,i===1?'assessment':'lesson'); if(x===upcoming){c.classList.add('current'); add(c,'span','Próxima actividad','marker')} panel.append(c)}
    if(!list.length) add(panel,'p','Sin actividades registradas.');
  }
  tabs.forEach((t,i)=>{const b=add(nav,'button',t); b.onclick=()=>draw(i)});
  draw(0);
}

async function boot(){try{const h=location.hash.slice(1);if(!h)throw Error();let raw=un64(h.slice(1));if(h[0]==='g')raw=new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());const d=JSON.parse(new TextDecoder().decode(raw));if(!d.subject||!Array.isArray(d.lessons)||!Array.isArray(d.units))throw Error();publicView(d)}catch(e){$('publicRoot').textContent='No se pudo abrir la planificación. Solicitá un nuevo enlace a la cátedra.'}}
window.SicapPortal={review,program,printProgram,docx,share};
if($('publicRoot'))boot();
})();
