'use strict';
/* INI — VALENTINI manufacturing and customers. Data: Supabase tables copied from Directus. */
const CFG={url:'https://tawsbbdlmzkigeusooiz.supabase.co',key:'sb_publishable_G62USD8x2PigApioMKbbTQ_nqYrnucH'};
const sb=window.supabase.createClient(CFG.url,CFG.key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false,storageKey:'ini.auth'}});
const V=document.getElementById('view'),NAV=document.getElementById('navlist'),MB=document.getElementById('mbox'),MODAL=document.getElementById('modal');
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cap=s=>s?String(s).charAt(0).toUpperCase()+String(s).slice(1):'';
const S_=v=>v==null?'':String(v);

/* ---------- icons ---------- */
const P={
 contacts:'<rect x="4" y="3" width="16" height="18" rx="3"/><circle cx="12" cy="10" r="3"/><path d="M7.5 17c1-2 2.6-3 4.5-3s3.5 1 4.5 3"/>',
 opportunities:'<path d="M7 4l3 5H4z"/><path d="M17 4.5a2.6 2.6 0 0 1 2.6 2.6c0 2.2-2.6 3.9-2.6 3.9s-2.6-1.7-2.6-3.9A2.6 2.6 0 0 1 17 4.5z"/><circle cx="7" cy="17" r="3"/><rect x="14" y="14" width="6" height="6" rx="1"/>',
 transactions:'<path d="M3 4h2l2.4 11h10.2L20 8H7"/><circle cx="9" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/><path d="M14 4v5M11.5 6.5h5"/>',
 items:'<rect x="5" y="6" width="14" height="14" rx="2.5"/><path d="M9 6V3.5h6V6M9 10v6M12 10v6M15 10v6"/>',
 item_movements:'<path d="M5 6l6 6-6 6M12 6l6 6-6 6"/>',
 products:'<ellipse cx="12" cy="6" rx="7" ry="2.8"/><path d="M5 6v6c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8V6M5 12v6c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8v-6"/>',
 final:'<path d="M7 3.5h10v17l-5-4-5 4z"/>',
 manufacturing:'<path d="M4 5h12v6H4zM16 7h3l1 2M8 11v5h4v-5M9 16v4h2"/>',
 mo:'<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 9h16M10 9v11M13 13h4M13 16h4"/>',
 bom:'<path d="M3.5 6.5a2 2 0 0 1 2-2H10l2 2.5h6.5a2 2 0 0 1 2 2v8.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/><path d="M12 10.5l1 2 2.2.3-1.6 1.5.4 2.2-2-1.1-2 1.1.4-2.2-1.6-1.5 2.2-.3z"/>',
 junction:'<path d="M4 12h16M7 9l-3 3 3 3M17 9l3 3-3 3"/>',
 po:'<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 9h16M9 4v5M8 13h8M8 16h5"/>',
 stock_movements:'<path d="M6 6l6 6-6 6M13 6l6 6-6 6"/>',
 activities:'<path d="M4 7h10M4 12h12M4 17h8"/><circle cx="18.5" cy="6.5" r="3"/><path d="M17.2 6.5l.9.9 1.7-1.8"/>',
 menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',
 back:'<path d="M15 5l-7 7 7 7"/>',
 search:'<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',
 filter:'<path d="M4 7h16M7 12h10M10 17h4"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 open:'<path d="M14 5h5v5M19 5l-8 8M17 14v4a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1h4"/>',
 chev:'<path d="M7 10l5 5 5-5"/>',
 refresh:'<path d="M19 12a7 7 0 1 1-2.1-5M19 4v4h-4"/>'
};
const ic=(k,s=18)=>`<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[k]||''}</svg>`;

/* ---------- status ---------- */
const ST={draft:['Draft','gray'],published:['Published','green'],archived:['Archived','mute'],ready:['Ready','green'],finished:['Finished','blue'],manufacturing:['Manufacturing','orange'],blocked:['Blocked','red'],received:['Received','blue'],in_progress:['In progress','orange']};
const stLabel=(t,v)=>(C[t]&&C[t].stLabels&&C[t].stLabels[v])||(ST[v]?ST[v][0]:cap(S_(v).replace(/_/g,' ')));
const stColor=v=>ST[v]?ST[v][1]:'alu';
const pill=(t,v)=>v==null||v===''?'<span class="dim">--</span>':`<span class="pill p-${stColor(v)}"><i></i>${esc(stLabel(t,v))}</span>`;
function statusOpts(t){const f=C[t].fields.find(x=>x.k==='status');const base=(f&&f.opts)||['draft','published','archived'];const s=new Set(base);for(const r of rows(t))if(r.status)s.add(r.status);return[...s]}

/* ---------- data ---------- */
let DB={},IDX={},USER=null,EMAIL='',MEMBERS=[],LOADED=0,AUTHED=false,LOADING=false,NOACCESS=false;
const TABLES=['contacts','opportunities','contacts_opportunities','transactions','products_transactions','items','item_movements','item_movements_contacts','products','bom','products_bom_in','products_bom_out','bom_products_line','mo','po','products_po','stock_movements','stock_movements_initiator'];
const rows=t=>DB[t]||[];
function reindex(t){const m=new Map();for(const r of rows(t))m.set(S_(r.id),r);IDX[t]=m}
const get=(t,id)=>id==null||id===''?null:(IDX[t]||new Map()).get(S_(id))||null;
function put(t,r){const a=DB[t]||(DB[t]=[]);const i=a.findIndex(x=>S_(x.id)===S_(r.id));if(i>=0)a[i]=r;else a.push(r);reindex(t);saveCache()}
function drop(t,id){DB[t]=rows(t).filter(x=>S_(x.id)!==S_(id));reindex(t);saveCache()}
function saveCache(){if(!USER)return;try{localStorage.setItem('ini.cache.'+USER,JSON.stringify({at:LOADED,db:DB,members:MEMBERS}))}catch(e){}}
function loadCache(u){try{const c=JSON.parse(localStorage.getItem('ini.cache.'+u)||'null');if(c&&c.db){DB=c.db;MEMBERS=c.members||[];LOADED=c.at||0;for(const t of TABLES)reindex(t);return true}}catch(e){}return false}
async function loadAll(){
 if(LOADING)return;LOADING=true;status('Loading…');
 try{
  const res=await Promise.all(TABLES.map(t=>sb.from(t).select('*').range(0,9999)).concat([sb.from('ini_members').select('user_id,display_name')]));
  const bad=res.find(r=>r.error);if(bad)throw bad.error;
  const nd={};TABLES.forEach((t,i)=>nd[t]=res[i].data||[]);
  MEMBERS=res[TABLES.length].data||[];NOACCESS=!MEMBERS.some(m=>m.user_id===USER);
  DB=nd;for(const t of TABLES)reindex(t);LOADED=Date.now();saveCache();status('');
 }catch(e){status(navigator.onLine?'Couldn’t load: '+(e.message||e):'Offline. Showing what was saved on this device.',true)}
 finally{LOADING=false}
 render();
}
function status(m,warn){const e=document.getElementById('sync');if(e){e.textContent=m||'';e.classList.toggle('warn',!!warn)}}
function errText(e){const m=(e&&(e.message||e.details))||String(e);
 if(!navigator.onLine)return'You’re offline, so this wasn’t saved.';
 if(/duplicate key/i.test(m))return'That code is already used.';
 if(/foreign key/i.test(m))return'Another record still points to this one.';
 if(/row-level security|permission denied/i.test(m))return'This account can’t change that.';
 if(/invalid input syntax/i.test(m))return'One of the values isn’t in the right format.';
 return m}
async function ins(t,o){const{data,error}=await sb.from(t).insert(o).select().single();if(error)throw error;put(t,data);return data}
async function upd(t,id,p){const{data,error}=await sb.from(t).update(p).eq('id',id).select().single();if(error)throw error;put(t,data);return data}
async function del(t,id){const{error}=await sb.from(t).delete().eq('id',id);if(error)throw error;drop(t,id)}

/* ---------- formatting ---------- */
const nm=c=>c?[c.first_name,c.last_name].filter(Boolean).join(' ')||c.email||'Contact':'';
const d8=d=>d?new Date(d):null;
const fmtDate=d=>d?d8(d).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}):'';
const fmtDT=d=>d?d8(d).toLocaleString('en-GB',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}):'';
function ago(d){if(!d)return'';const s=(Date.now()-d8(d))/1000;if(s<60)return'just now';const m=s/60;if(m<60)return Math.round(m)+' min ago';const h=m/60;if(h<24)return Math.round(h)+' h ago';const dd=h/24;if(dd<2)return'yesterday';if(dd<30)return Math.round(dd)+' days ago';const mo=dd/30.44;if(mo<11.5)return Math.round(mo)+' months ago';const y=dd/365.25,f=y-Math.floor(y);if(f<.25)return'about '+Math.floor(y)+(Math.floor(y)>1?' years':' year')+' ago';if(f<.75)return'over '+Math.floor(y)+(Math.floor(y)>1?' years':' year')+' ago';return'almost '+Math.ceil(y)+' years ago'}
const num=v=>v==null||v===''?'':String(+v===+v?+v:v);
const tagsOf=v=>Array.isArray(v)?v:(typeof v==='string'&&v?(()=>{try{const a=JSON.parse(v);return Array.isArray(a)?a:[v]}catch(e){return[v]}})():[]);
function who(id){if(!id)return'Someone outside INI';const m=MEMBERS.find(x=>x.user_id===id);if(m)return m.display_name;return'Directus user'}

/* ---------- schema ---------- */
const bomTitle=r=>{if(!r)return'';const outs=rows('products_bom_out').filter(j=>S_(j.bom_id)===S_(r.id)&&j.products_id).map(j=>{const p=get('products',j.products_id);return p?p.name||p.id:j.products_id});if(outs.length)return'BOM → '+outs.join(', ');const l=(r.processes||'').split('\n')[0].trim();return l?'BOM · '+(l.length>40?l.slice(0,40)+'…':l):'BOM '+S_(r.id).slice(0,8)};
const prodTitle=r=>r?(r.name?r.id+' · '+r.name:S_(r.id)):'';
const itemCustomer=r=>{const m=rows('item_movements').find(x=>S_(x.item)===S_(r.id));const tr=m&&get('transactions',m.transactions);return tr?get('contacts',tr.contact):null};
const junTitle=(r,a)=>[bomTitle(get('bom',r.bom_id)),prodTitle(get('products',r.products_id))].filter(Boolean).join('  ·  ')||'Line '+r.id;
const created={k:'date_created',label:'Date created',type:'date'},updated={k:'date_updated',label:'Date updated',type:'date'};
const colCreated={label:'Date created',v:r=>r.date_created||'',h:r=>`<span title="${esc(fmtDT(r.date_created))}">${esc(ago(r.date_created))}</span>`};
const colStatus=t=>({label:'Status',v:r=>stLabel(t,r.status),h:r=>pill(t,r.status),f:'status'});
const C={
 contacts:{label:'Contacts',one:'contact',icon:'contacts',title:r=>nm(r),sort:['last_name',1],
  fields:[{k:'first_name',label:'First name',type:'text'},{k:'last_name',label:'Last name',type:'text'},{k:'email',label:'Email',type:'text',input:'email'},{k:'phone_number',label:'Phone',type:'text',input:'tel'},{k:'whatsapp',label:'WhatsApp',type:'text',input:'tel'},{k:'facebook_account',label:'Facebook',type:'text'},{k:'way',label:'How to reach them',type:'tags',opts:['sms','email','whatsapp','phone','facebook']},{k:'note',label:'Note',type:'textarea'},created,updated],
  cols:[{label:'First name',v:r=>r.first_name||''},{label:'Last name',v:r=>r.last_name||''},{label:'Email',v:r=>r.email||''},{label:'Phone',v:r=>r.phone_number||r.whatsapp||''},{label:'Reach by',v:r=>tagsOf(r.way).join(', ')},colCreated],
  rel:[{kind:'o2m',label:'Transactions',target:'transactions',fk:'contact'},{kind:'m2m',label:'Customer insights',junction:'contacts_opportunities',here:'contacts_id',there:'opportunities_id',target:'opportunities'},{kind:'o2m',label:'Purchase & quotes',target:'po',fk:'contact'},{kind:'m2m',label:'Item movements',junction:'item_movements_contacts',here:'contacts_id',there:'item_movements_id',target:'item_movements'}]},
 opportunities:{label:'Customer Insights',one:'customer insight',icon:'opportunities',title:r=>r.name||'Insight '+r.id,sort:['date_created',-1],
  fields:[{k:'name',label:'Insight',type:'textarea'},{k:'status',label:'Status',type:'status',opts:['draft','published','archived']},created],
  cols:[{label:'Insight',v:r=>r.name||''},colStatus('opportunities'),{label:'Contacts',v:r=>rows('contacts_opportunities').filter(j=>j.opportunities_id===r.id).map(j=>nm(get('contacts',j.contacts_id))).filter(Boolean).join(', ')},colCreated],
  rel:[{kind:'m2m',label:'Contacts',junction:'contacts_opportunities',here:'opportunities_id',there:'contacts_id',target:'contacts'}]},
 transactions:{label:'Transactions',one:'transaction',icon:'transactions',title:r=>(nm(get('contacts',r.contact))||'No contact')+' · '+(fmtDate(r.date_created)||'new'),sort:['date_created',-1],
  fields:[{k:'contact',label:'Contact',type:'m2o',target:'contacts'},{k:'status',label:'Status',type:'status',opts:['draft','published','archived']},{k:'total',label:'Total',type:'number'},{k:'stripe_id',label:'Stripe ID',type:'text'},{k:'shipping_name',label:'Shipping name',type:'text'},{k:'shipping_address',label:'Shipping address',type:'text'},{k:'billing_adress',label:'Billing address',type:'text'},created,updated],
  cols:[{label:'Contact',v:r=>nm(get('contacts',r.contact)),f:'contact'},colStatus('transactions'),{label:'Total',v:r=>r.total==null?'':+r.total,h:r=>esc(num(r.total))},{label:'Products',v:r=>rows('products_transactions').filter(j=>S_(j.transactions_id)===S_(r.id)).map(j=>j.products_id).filter(Boolean).join(', ')},{label:'Shipping name',v:r=>r.shipping_name||''},colCreated],
  rel:[{kind:'m2m',label:'Products',junction:'products_transactions',here:'transactions_id',there:'products_id',target:'products'},{kind:'o2m',label:'Item movements',target:'item_movements',fk:'transactions'}]},
 items:{label:'Items',one:'item',icon:'items',title:r=>r.code||'Item',sort:['code',1],
  stLabels:{ready:'Ready for shipping',received:'Customer Received'},
  fields:[{k:'code',label:'Code',type:'text'},{k:'product',label:'Product',type:'m2o',target:'products'},{k:'status',label:'Status',type:'status',opts:['draft','manufacturing','ready','blocked','received']},{k:'note',label:'Note',type:'textarea'},created,updated],
  cols:[{label:'Code',v:r=>r.code||''},{label:'Product',v:r=>r.product||'',f:'product'},colStatus('items'),{label:'Name',v:r=>(get('products',r.product)||{}).name||''},{label:'First name',v:r=>(itemCustomer(r)||{}).first_name||''},{label:'Last name',v:r=>(itemCustomer(r)||{}).last_name||''},colCreated],
  rel:[{kind:'o2m',label:'Movement',target:'item_movements',fk:'item',max:1}]},
 item_movements:{label:'Item Movements',one:'item movement',icon:'item_movements',parent:'items',title:r=>cap(r.type||'movement')+' · '+((get('items',r.item)||{}).code||'no item'),sort:['date_created',-1],
  fields:[{k:'item',label:'Item',type:'m2o',target:'items',unique:true},{k:'type',label:'Type',type:'select',opts:['sold','internal']},{k:'transactions',label:'Transaction',type:'m2o',target:'transactions'},{k:'status',label:'Status',type:'status',opts:['draft','published','archived']},{k:'note',label:'Note',type:'textarea'},created,updated],
  cols:[{label:'Item',v:r=>(get('items',r.item)||{}).code||''},{label:'Type',v:r=>cap(r.type||''),f:'type'},colStatus('item_movements'),{label:'Customer',v:r=>nm(get('contacts',(get('transactions',r.transactions)||{}).contact))},colCreated],
  rel:[{kind:'m2m',label:'Contacts',junction:'item_movements_contacts',here:'item_movements_id',there:'contacts_id',target:'contacts'}]},
 products:{label:'Products',one:'product',icon:'products',pk:'text',title:r=>prodTitle(r),sort:['id',1],
  fields:[{k:'id',label:'Code',type:'pk'},{k:'name',label:'Name',type:'text'},{k:'status',label:'Status',type:'status',opts:['draft','published','archived']},{k:'selling',label:'Selling',type:'bool'},{k:'stock',label:'Stock',type:'number'},{k:'minimum',label:'Minimum',type:'number'},{k:'need',label:'Need',type:'number'},{k:'aquiring',label:'Acquiring',type:'tags',opts:['purchase','manufacturing','assembly']},{k:'note',label:'Note',type:'textarea'},created,updated],
  cols:[{label:'Code',v:r=>S_(r.id)},{label:'Name',v:r=>r.name||''},colStatus('products'),{label:'Stock',v:r=>r.stock==null?'':+r.stock,h:r=>esc(num(r.stock))},{label:'Minimum',v:r=>r.minimum==null?'':+r.minimum,h:r=>esc(num(r.minimum))},{label:'Need',v:r=>r.need==null?'':+r.need,h:r=>esc(num(r.need))},{label:'Acquiring',v:r=>tagsOf(r.aquiring).join(', ')},{label:'Selling',v:r=>r.selling===true?'Yes':r.selling===false?'No':'',f:'selling'}],
  rel:[{kind:'o2m',label:'Items',target:'items',fk:'product'},{kind:'o2m',label:'Stock movements',target:'stock_movements',fk:'product'},{kind:'m2m',label:'Used in bills of materials',junction:'products_bom_in',here:'products_id',there:'bom_id',target:'bom',extra:[{k:'multiple',label:'Qty'}]},{kind:'m2m',label:'Made by bills of materials',junction:'products_bom_out',here:'products_id',there:'bom_id',target:'bom',extra:[{k:'multiple',label:'Qty'}]},{kind:'m2m',label:'BOM product lines',junction:'bom_products_line',here:'products_id',there:'bom_id',target:'bom'},{kind:'m2m',label:'Purchase & quotes',junction:'products_po',here:'products_id',there:'po_id',target:'po'},{kind:'m2m',label:'Transactions',junction:'products_transactions',here:'products_id',there:'transactions_id',target:'transactions'}]},
 mo:{label:'Manufacturing Orders',one:'manufacturing order',icon:'mo',parent:'manufacturing',title:r=>r.name||'MO · '+bomTitle(get('bom',r.bom)).replace(/^BOM → /,'')+' · '+fmtDate(r.date_created),sort:['date_created',-1],
  fields:[{k:'name',label:'Name',type:'text'},{k:'status',label:'Status',type:'status',opts:['draft','ready','in_progress','finished','archived']},{k:'bom',label:'Bill of materials',type:'m2o',target:'bom'},{k:'finished',label:'Finished',type:'number'},{k:'products_processes',label:'Products and processes',type:'textarea'},{k:'notes',label:'Notes',type:'textarea'},created,updated],
  cols:[{label:'Name',v:r=>r.name||''},colStatus('mo'),{label:'Bill of materials',v:r=>bomTitle(get('bom',r.bom)),f:'bom'},{label:'Finished',v:r=>r.finished==null?'':+r.finished,h:r=>esc(num(r.finished))},colCreated],
  rel:[{kind:'m2arev',label:'Stock movements',junction:'stock_movements_initiator',here:'stock_movements_id',target:'stock_movements'}]},
 bom:{label:'Bills of Materials',one:'bill of materials',icon:'bom',parent:'manufacturing',title:r=>bomTitle(r),sort:['date_created',-1],
  fields:[{k:'status',label:'Status',type:'status',opts:['draft','published','archived']},{k:'processes',label:'Processes',type:'textarea'},created,updated],
  cols:[{label:'Bill of materials',v:r=>bomTitle(r)},colStatus('bom'),{label:'Products in',v:r=>rows('products_bom_in').filter(j=>S_(j.bom_id)===S_(r.id)).map(j=>j.products_id+(j.multiple!=null?' ×'+num(j.multiple):'')).join(', ')},{label:'Products out',v:r=>rows('products_bom_out').filter(j=>S_(j.bom_id)===S_(r.id)).map(j=>j.products_id+(j.multiple!=null?' ×'+num(j.multiple):'')).join(', ')},colCreated],
  rel:[{kind:'m2m',label:'Products in',junction:'products_bom_in',here:'bom_id',there:'products_id',target:'products',extra:[{k:'multiple',label:'Qty'}]},{kind:'m2m',label:'Products out',junction:'products_bom_out',here:'bom_id',there:'products_id',target:'products',extra:[{k:'multiple',label:'Qty'}]},{kind:'m2m',label:'Product lines',junction:'bom_products_line',here:'bom_id',there:'products_id',target:'products'},{kind:'o2m',label:'Manufacturing orders',target:'mo',fk:'bom'}]},
 products_bom_in:{label:'Products Bom In',one:'BOM input',icon:'junction',parent:'bom',junc:true,title:r=>junTitle(r),sort:['id',1],
  fields:[{k:'bom_id',label:'Bill of materials',type:'m2o',target:'bom'},{k:'products_id',label:'Product',type:'m2o',target:'products'},{k:'multiple',label:'Quantity',type:'number'}],
  cols:[{label:'Bill of materials',v:r=>bomTitle(get('bom',r.bom_id)),f:'bom_id'},{label:'Product',v:r=>prodTitle(get('products',r.products_id))||S_(r.products_id),f:'products_id'},{label:'Quantity',v:r=>r.multiple==null?'':+r.multiple,h:r=>esc(num(r.multiple))}],rel:[]},
 products_bom_out:{label:'Products Bom Out',one:'BOM output',icon:'junction',parent:'bom',junc:true,title:r=>junTitle(r),sort:['id',1],
  fields:[{k:'bom_id',label:'Bill of materials',type:'m2o',target:'bom'},{k:'products_id',label:'Product',type:'m2o',target:'products'},{k:'multiple',label:'Quantity',type:'number'}],
  cols:[{label:'Bill of materials',v:r=>bomTitle(get('bom',r.bom_id)),f:'bom_id'},{label:'Product',v:r=>prodTitle(get('products',r.products_id))||S_(r.products_id),f:'products_id'},{label:'Quantity',v:r=>r.multiple==null?'':+r.multiple,h:r=>esc(num(r.multiple))}],rel:[]},
 bom_products_line:{label:'Bom Products Line',one:'BOM product line',icon:'junction',parent:'bom',junc:true,title:r=>junTitle(r),sort:['id',1],
  fields:[{k:'bom_id',label:'Bill of materials',type:'m2o',target:'bom'},{k:'products_id',label:'Product',type:'m2o',target:'products'},{k:'status',label:'Status',type:'status',opts:['draft','published','archived']}],
  cols:[{label:'Bill of materials',v:r=>bomTitle(get('bom',r.bom_id)),f:'bom_id'},{label:'Product',v:r=>prodTitle(get('products',r.products_id))||S_(r.products_id),f:'products_id'},colStatus('bom_products_line')],rel:[]},
 po:{label:'Purchase & Quotes',one:'purchase or quote',icon:'po',title:r=>r.name||'PO #'+r.id,sort:['id',-1],
  fields:[{k:'name',label:'Name',type:'text'},{k:'status',label:'Status',type:'status',opts:['draft','published','finished','archived']},{k:'contact',label:'Supplier or contact',type:'m2o',target:'contacts'},{k:'quantity',label:'Quantity',type:'number',int:true},created,updated],
  cols:[{label:'Name',v:r=>r.name||'#'+r.id},colStatus('po'),{label:'Contact',v:r=>nm(get('contacts',r.contact)),f:'contact'},{label:'Quantity',v:r=>r.quantity==null?'':+r.quantity,h:r=>esc(num(r.quantity))},{label:'Products',v:r=>rows('products_po').filter(j=>S_(j.po_id)===S_(r.id)).map(j=>j.products_id).filter(Boolean).join(', ')},colCreated],
  rel:[{kind:'m2m',label:'Products',junction:'products_po',here:'po_id',there:'products_id',target:'products'},{kind:'m2arev',label:'Stock movements',junction:'stock_movements_initiator',here:'stock_movements_id',target:'stock_movements'}]},
 stock_movements:{label:'Stock Movements',one:'stock movement',icon:'stock_movements',title:r=>[cap(r.type||'movement'),r.product,r.quantity!=null?num(r.quantity):''].filter(Boolean).join(' · '),sort:['date_created',-1],
  fields:[{k:'product',label:'Product',type:'m2o',target:'products'},{k:'type',label:'Type',type:'select',opts:['purchase','manufacturing','adjustment']},{k:'quantity',label:'Quantity',type:'number'},{k:'status',label:'Status',type:'status',opts:['draft','published','archived']},{k:'note',label:'Note',type:'textarea'},created,updated],
  cols:[{label:'Product',v:r=>prodTitle(get('products',r.product))||S_(r.product),f:'product'},{label:'Type',v:r=>cap(r.type||''),f:'type'},{label:'Quantity',v:r=>r.quantity==null?'':+r.quantity,h:r=>esc(num(r.quantity))},colStatus('stock_movements'),{label:'Started by',v:r=>rows('stock_movements_initiator').filter(j=>S_(j.stock_movements_id)===S_(r.id)).map(j=>{const x=get(j.collection,j.item);return x&&C[j.collection]?C[j.collection].title(x):(j.collection||'')+' '+(j.item||'')}).join(', ')},{label:'Note',v:r=>r.note||''},colCreated],
  rel:[{kind:'m2a',label:'Started by',junction:'stock_movements_initiator',here:'stock_movements_id',allowed:['mo','po']}]}
};
for(const t in C)C[t].t=t;
const JUNC={contacts_opportunities:['contacts_id','contacts','opportunities_id','opportunities'],products_transactions:['products_id','products','transactions_id','transactions'],item_movements_contacts:['item_movements_id','item_movements','contacts_id','contacts'],products_po:['products_id','products','po_id','po'],products_bom_in:['products_id','products','bom_id','bom'],products_bom_out:['products_id','products','bom_id','bom'],bom_products_line:['products_id','products','bom_id','bom'],stock_movements_initiator:['stock_movements_id','stock_movements','item','*']};

/* ---------- navigation ---------- */
const NAVTREE=[
 {r:'c/contacts',t:'contacts',kids:[{r:'c/opportunities',t:'opportunities'}]},
 {r:'c/transactions',t:'transactions'},
 {r:'c/items',t:'items',kids:[{r:'c/item_movements',t:'item_movements'}]},
 {r:'c/products',t:'products',kids:[{r:'c/products?final',label:'Final Products',icon:'final'}]},
 {folder:'manufacturing',label:'Manufacturing',icon:'manufacturing',kids:[{r:'c/mo',t:'mo'},{r:'c/bom',t:'bom',kids:[{r:'c/products_bom_in',t:'products_bom_in'},{r:'c/products_bom_out',t:'products_bom_out'},{r:'c/bom_products_line',t:'bom_products_line'}]}]},
 {r:'c/po',t:'po'},
 {r:'c/stock_movements',t:'stock_movements'},
 {r:'activities',label:'Activities',icon:'activities'}
];
let OPEN=JSON.parse(localStorage.getItem('ini.navopen')||'{"c/contacts":true,"c/items":true,"c/products":true,"manufacturing":true,"c/bom":true}');
function navHTML(list,depth){return list.map(n=>{const key=n.r||n.folder;const lab=n.label||C[n.t].label;const ico=n.icon||C[n.t].icon;const cur=route();const on=n.r&&(cur.raw===n.r||(cur.raw.startsWith(n.r+'/')&&!n.r.includes('?')));
 const tog=n.kids?`<button class="ntog${OPEN[key]?' on':''}" data-tog="${key}" aria-label="${OPEN[key]?'Close':'Open'} ${esc(lab)}" aria-expanded="${!!OPEN[key]}">${ic('chev',16)}</button>`:'';
 const main=n.r?`<a href="#/${n.r}" class="nl${on?' cur':''}" style="padding-left:${10+depth*18}px"${on?' aria-current="page"':''}><span class="ni ni-${ico}">${ic(ico)}</span><span class="nt">${esc(lab)}</span></a>`:`<button class="nl" data-tog="${key}" style="padding-left:${10+depth*18}px" aria-expanded="${!!OPEN[key]}"><span class="ni ni-${ico}">${ic(ico)}</span><span class="nt">${esc(lab)}</span></button>`;
 return `<div class="ni-row">${main}${tog}</div>${n.kids&&OPEN[key]?navHTML(n.kids,depth+1):''}`}).join('')}
function drawNav(){NAV.innerHTML=navHTML(NAVTREE,0)}
NAV.addEventListener('click',e=>{const b=e.target.closest('[data-tog]');if(b){e.preventDefault();OPEN[b.dataset.tog]=!OPEN[b.dataset.tog];localStorage.setItem('ini.navopen',JSON.stringify(OPEN));drawNav();return}if(e.target.closest('a'))document.body.classList.remove('navon')});
document.getElementById('scrim').addEventListener('click',()=>document.body.classList.remove('navon'));

/* ---------- routing ---------- */
function route(){const h=decodeURIComponent(location.hash.replace(/^#\/?/,''))||'c/items';const[path,q]=h.split('?');const p=path.split('/');return{raw:h,kind:p[0],t:p[1],id:p.slice(2).join('/'),q:q||''}}
const go=h=>{if(location.hash==='#/'+h)render();else location.hash='#/'+h};
window.addEventListener('hashchange',()=>{F=null;render();window.scrollTo(0,0)});

/* ---------- list ---------- */
const LS={};
function lst(t,q){const k=t+(q==='final'?'?final':'');return LS[k]||(LS[k]={q:'',sort:null,f:{},show:false})}
function listRows(t,q){const s=lst(t,q);let a=rows(t).filter(r=>!C[t].junc||r.bom_id!=null||r.products_id!=null);
 if(q==='final')a=a.filter(r=>r.selling===true);
 const cols=C[t].cols;
 for(const[k,v]of Object.entries(s.f)){if(v==='')continue;const c=cols.find(x=>x.f===k);a=a.filter(r=>k==='selling'?(v==='yes'?r.selling===true:v==='no'?r.selling===false:r.selling==null):S_(r[k])===v)}
 if(s.q){const w=s.q.toLowerCase().split(/\s+/).filter(Boolean);a=a.filter(r=>{const txt=cols.map(c=>S_(c.v(r))).join(' ').toLowerCase()+' '+S_(r.note||r.notes||'').toLowerCase();return w.every(x=>txt.includes(x))})}
 const so=s.sort||{c:-1,k:C[t].sort[0],d:C[t].sort[1]};
 const val=so.c>=0?r=>cols[so.c].v(r):r=>r[so.k];
 a=a.slice().sort((x,y)=>{const A=val(x),B=val(y);if(A===B)return 0;if(A===''||A==null)return 1;if(B===''||B==null)return -1;return(typeof A==='number'&&typeof B==='number'?A-B:S_(A).localeCompare(S_(B),undefined,{numeric:true}))*so.d});
 return a}
function tbody(t,q){const a=listRows(t,q);const cols=C[t].cols;
 return a.length?a.map(r=>`<tr data-open="${esc(r.id)}" tabindex="0">${cols.map((c,i)=>{const h=c.h?c.h(r):esc(c.v(r));return`<td${i===0?' class="first"':''}>${h===''||h==null?'<span class="dim">--</span>':h}</td>`}).join('')}</tr>`).join(''):`<tr><td colspan="${cols.length}" class="none">${rows(t).length?'Nothing matches.':'Nothing here yet.'}</td></tr>`}
function countText(t,q){const n=listRows(t,q).length;return`${n} ${n===1?cap(C[t].one):C[t].label}`}
function filtHTML(t,q){const s=lst(t,q);const fs=C[t].cols.filter(c=>c.f);if(!fs.length)return'<p class="note">Nothing to filter by here.</p>';
 return`<div class="fbar">${fs.map(c=>{let opts;if(c.f==='status')opts=statusOpts(t).map(v=>[v,stLabel(t,v)]);else if(c.f==='selling')opts=[['yes','Yes'],['no','No'],['unset','Not set']];else{const fld=C[t].fields.find(f=>f.k===c.f);if(fld&&fld.type==='m2o')opts=[...new Set(rows(t).map(r=>r[c.f]).filter(v=>v!=null).map(S_))].map(v=>{const x=get(fld.target,v);return[v,x?C[fld.target].title(x):v]}).sort((a,b)=>a[1].localeCompare(b[1]));else opts=[...new Set(rows(t).map(r=>r[c.f]).filter(v=>v!=null&&v!=='').map(S_))].map(v=>[v,cap(v)])}
 return`<label class="fsel"><span>${esc(c.label)}</span><select data-filt="${c.f}"><option value="">All</option>${opts.map(([v,l])=>`<option value="${esc(v)}"${s.f[c.f]===v?' selected':''}>${esc(l)}</option>`).join('')}</select></label>`}).join('')}${Object.values(s.f).some(v=>v)?'<button class="btn" data-clearf="1">Clear filters</button>':''}</div>`}
function pageHead(icon,crumb,title,extra){return`<header class="ph"><button class="menu ico" data-menu="1" aria-label="Menu">${ic('menu',20)}</button><span class="pico ni-${icon}">${ic(icon,20)}</span><div class="pt"><small>${esc(crumb)}</small><h1>${esc(title)}</h1></div><span class="sp"></span>${extra||''}</header>`}
function crumbOf(t){const c=C[t];if(c.parent==='manufacturing')return'Manufacturing';if(c.parent)return C[c.parent].label;return'VALENTINI'}
function renderList(t,q){const s=lst(t,q);const final=q==='final';const title=final?'Final Products':C[t].label;
 const so=s.sort||{c:-1};
 V.innerHTML=pageHead(final?'final':C[t].icon,final?'Products':crumbOf(t),title,`<span class="count" id="cnt">${esc(countText(t,q))}</span><div class="srch"><span>${ic('search',17)}</span><input id="q" type="search" placeholder="Search" aria-label="Search ${esc(title)}" value="${esc(s.q)}"><button class="ico${s.show||Object.values(s.f).some(v=>v)?' on':''}" id="fbtn" aria-label="Filter" aria-expanded="${s.show}">${ic('filter',17)}</button></div><a class="plus" href="#/c/${t}/new${final?'?selling':''}" aria-label="New ${esc(C[t].one)}">${ic('plus',22)}</a>`)+
 (s.show?`<div class="fwrap">${filtHTML(t,q)}</div>`:'')+
 (final?'<p class="note pad">Products marked as selling.</p>':'')+
 `<div class="tw"><table class="tbl"><thead><tr>${C[t].cols.map((c,i)=>`<th${i===0?' class="first"':''}><button data-sort="${i}">${esc(c.label)}${so.c===i?`<span class="sarr">${so.d>0?'↑':'↓'}</span>`:''}</button></th>`).join('')}</tr></thead><tbody id="tb">${tbody(t,q)}</tbody></table></div>`;
}

/* ---------- record ---------- */
let F=null;
function startForm(t,id,q){const r=id==='new'?null:get(t,id);const vals=r?JSON.parse(JSON.stringify(r)):{status:(C[t].fields.find(f=>f.k==='status')||{}).opts?.[0]||undefined};
 if(!r){if(!C[t].fields.some(f=>f.k==='status'))delete vals.status;const p=new URLSearchParams(q);for(const[k,v]of p){if(k==='selling')vals.selling=true;else if(C[t].fields.some(f=>f.k===k))vals[k]=v}}
 F={t,id,isNew:!r,orig:JSON.parse(JSON.stringify(vals)),vals}}
const dirtyKeys=()=>F?Object.keys(F.vals).filter(k=>JSON.stringify(F.vals[k]??null)!==JSON.stringify(F.orig[k]??null)):[];
function fieldHTML(t,f,v){const id='f_'+f.k;const L=`<label for="${id}">${esc(f.label)}</label>`;
 switch(f.type){
 case'date':return F.isNew?'':`<div class="fld"><span class="lbl">${esc(f.label)}</span><div class="ro">${v?esc(fmtDT(v)):'<span class="dim">--</span>'}</div></div>`;
 case'pk':return F.isNew?`<div class="fld">${L}<input id="${id}" data-f="${f.k}" value="${esc(v)}" autocapitalize="characters" required placeholder="For example M01M01"></div>`:`<div class="fld"><span class="lbl">${esc(f.label)}</span><div class="ro">${esc(v)}</div></div>`;
 case'text':return`<div class="fld">${L}<input id="${id}" data-f="${f.k}" value="${esc(v)}"${f.input?` type="${f.input}"`:''}></div>`;
 case'textarea':return`<div class="fld wide">${L}<textarea id="${id}" data-f="${f.k}" rows="${S_(v).split('\n').length>4?8:4}">${esc(v)}</textarea></div>`;
 case'number':return`<div class="fld">${L}<input id="${id}" data-f="${f.k}" data-num="${f.int?'int':'1'}" type="number" step="${f.int?1:'any'}" inputmode="decimal" value="${esc(num(v))}"></div>`;
 case'bool':return`<div class="fld">${L}<select id="${id}" data-f="${f.k}" data-bool="1"><option value=""${v==null?' selected':''}>Not set</option><option value="1"${v===true?' selected':''}>Yes</option><option value="0"${v===false?' selected':''}>No</option></select></div>`;
 case'status':{const o=statusOpts(t);if(v&&!o.includes(v))o.push(v);return`<div class="fld">${L}<div class="stsel"><span class="pill p-${stColor(v)}"><i></i></span><select id="${id}" data-f="${f.k}">${o.map(x=>`<option value="${esc(x)}"${x===v?' selected':''}>${esc(stLabel(t,x))}</option>`).join('')}</select></div></div>`}
 case'select':{const o=f.opts.slice();if(v&&!o.includes(v))o.push(v);return`<div class="fld">${L}<select id="${id}" data-f="${f.k}"><option value=""${v?'':' selected'}>Not set</option>${o.map(x=>`<option value="${esc(x)}"${x===v?' selected':''}>${esc(cap(x))}</option>`).join('')}</select></div>`}
 case'tags':{const cur=tagsOf(v);const all=[...new Set(f.opts.concat(cur))];return`<div class="fld wide"><span class="lbl">${esc(f.label)}</span><div class="tags">${all.map(x=>`<button type="button" class="tag" data-tag="${f.k}" data-v="${esc(x)}" aria-pressed="${cur.includes(x)}">${esc(cap(x))}</button>`).join('')}</div></div>`}
 case'm2o':{const x=get(f.target,v);const lab=x?C[f.target].title(x):(v?S_(v)+' (missing)':'');return`<div class="fld"><span class="lbl">${esc(f.label)}</span><div class="m2o"><button type="button" class="btn m2ob" data-m2o="${f.k}">${lab?esc(lab):'<span class="dim">Choose…</span>'}</button>${x?`<a class="ico" href="#/c/${f.target}/${encodeURIComponent(x.id)}" aria-label="Open ${esc(lab)}">${ic('open',16)}</a>`:''}${v!=null&&v!==''?`<button type="button" class="ico" data-clr="${f.k}" aria-label="Clear ${esc(f.label)}">×</button>`:''}</div></div>`}
 }return''}
function relRows(t,r,rel){const id=S_(r.id);
 if(rel.kind==='o2m')return rows(rel.target).filter(c=>S_(c[rel.fk])===id).map(c=>({open:[rel.target,c.id],title:C[rel.target].title(c),st:c.status,tt:rel.target,date:c.date_created,un:`o2m|${rel.target}|${c.id}|${rel.fk}`}));
 if(rel.kind==='m2m')return rows(rel.junction).filter(j=>S_(j[rel.here])===id&&j[rel.there]!=null).map(j=>{const x=get(rel.target,j[rel.there]);return{open:x?[rel.target,x.id]:null,title:x?C[rel.target].title(x):S_(j[rel.there])+' (missing)',st:x&&x.status,tt:rel.target,j,un:`j|${rel.junction}|${j.id}`}});
 if(rel.kind==='m2a')return rows(rel.junction).filter(j=>S_(j[rel.here])===id).map(j=>{const x=C[j.collection]&&get(j.collection,j.item);return{open:x?[j.collection,x.id]:null,title:x?C[j.collection].title(x):(C[j.collection]?cap(C[j.collection].one):(j.collection||'?'))+' '+(j.item||'')+' (no longer exists)',kind:C[j.collection]?C[j.collection].label:j.collection,st:x&&x.status,tt:j.collection,un:`j|${rel.junction}|${j.id}`}});
 if(rel.kind==='m2arev')return rows(rel.junction).filter(j=>j.collection===t&&S_(j.item)===id).map(j=>{const x=get(rel.target,j[rel.here]);return{open:x?[rel.target,x.id]:null,title:x?C[rel.target].title(x):'Missing',st:x&&x.status,tt:rel.target,date:x&&x.date_created,un:`j|${rel.junction}|${j.id}`}});
 return[]}
function relHTML(t,r,rel,i){const list=relRows(t,r,rel);const tgt=rel.target||null;
 const canNew=rel.kind==='o2m'&&!(rel.max&&list.length>=rel.max);
 return`<section class="rel"><header><h3>${esc(rel.label)} <span class="cnt">${list.length}</span></h3><span class="sp"></span>${canNew?`<a class="btn sm" href="#/c/${rel.target}/new?${rel.fk}=${encodeURIComponent(r.id)}">New</a>`:''}${!(rel.max&&list.length>=rel.max)?`<button class="btn sm" data-link="${i}">Link</button>`:''}</header>
 ${list.length?`<ul class="rl">${list.map(x=>`<li>${x.open?`<a href="#/c/${x.open[0]}/${encodeURIComponent(x.open[1])}" class="rt">`:'<span class="rt">'}${x.kind?`<small>${esc(x.kind)}</small> `:''}${esc(x.title)}${x.open?'</a>':'</span>'}${x.st?pill(x.tt,x.st):''}${rel.extra&&x.j?rel.extra.map(e=>`<label class="jx"><span>${esc(e.label)}</span><input type="number" step="any" inputmode="decimal" value="${esc(num(x.j[e.k]))}" data-jx="${rel.junction}|${x.j.id}|${e.k}" aria-label="${esc(e.label)} for ${esc(x.title)}"></label>`).join(''):''}<button class="ico" data-unlink="${esc(x.un)}" aria-label="Remove link to ${esc(x.title)}" title="Remove link">×</button></li>`).join('')}</ul>`:'<p class="none">None linked.</p>'}</section>`}
function renderRec(t,id,q){
 if(!F||F.t!==t||S_(F.id)!==S_(id))startForm(t,id,q);
 const r=F.isNew?null:get(t,id);
 if(!F.isNew&&!r){V.innerHTML=pageHead(C[t].icon,C[t].label,'Not found')+`<p class="pad">This ${esc(C[t].one)} isn’t here. It may have been deleted. <a href="#/c/${t}">Back to ${esc(C[t].label)}</a></p>`;return}
 const title=F.isNew?'New '+C[t].one:C[t].title(r);const dk=dirtyKeys();
 const extra=`${!F.isNew?`<button class="btn warn" id="del">Delete</button>`:''}<button class="btn pri" id="save"${dk.length||F.isNew?'':' disabled'}>${F.isNew?'Create':'Save'}</button>`;
 let h=`<header class="ph"><button class="menu ico" data-menu="1" aria-label="Menu">${ic('menu',20)}</button><a class="ico back" href="#/c/${t}" aria-label="Back to ${esc(C[t].label)}">${ic('back',20)}</a><span class="pico ni-${C[t].icon}">${ic(C[t].icon,20)}</span><div class="pt"><small>${esc(C[t].label)}</small><h1>${esc(title)}</h1></div>${r&&r.status!=null?pill(t,r.status):''}<span class="sp"></span>${extra}</header>`;
 h+=`<div class="rec"><form class="form" id="form" autocomplete="off">${C[t].fields.map(f=>fieldHTML(t,f,F.vals[f.k])).join('')}</form>`;
 if(t==='items'&&r){const c=itemCustomer(r);if(c)h+=`<p class="note pad0">Customer: <a href="#/c/contacts/${c.id}">${esc(nm(c))}</a>, from its movement and transaction.</p>`}
 if(F.isNew)h+=`<p class="note pad0">Create it first, then you can link other records to it.</p>`;
 else h+=`<div class="rels">${C[t].rel.map((rel,i)=>relHTML(t,r,rel,i)).join('')}</div><section class="rel hist"><header><h3>History</h3></header><div id="hist"><p class="none">Loading…</p></div></section>`;
 h+='</div>';V.innerHTML=h;
 if(!F.isNew)loadRecHist(t,r);
}
function setSaveBtn(){const b=document.getElementById('save');if(b&&!F.isNew)b.disabled=!dirtyKeys().length}
V.addEventListener('input',e=>{const el=e.target;
 if(el.id==='q'){const r=route();const s=lst(r.t,r.q);s.q=el.value;document.getElementById('tb').innerHTML=tbody(r.t,r.q);document.getElementById('cnt').textContent=countText(r.t,r.q);return}
 if(el.dataset.f&&F){let v=el.value;if(el.dataset.num)v=v===''?null:(el.dataset.num==='int'?parseInt(v,10):Number(v));else if(el.dataset.bool)v=v===''?null:v==='1';else if(v==='')v=null;
  if(typeof v==='number'&&isNaN(v))v=null;F.vals[el.dataset.f]=v;if(el.closest('.stsel')){const p=el.closest('.stsel').querySelector('.pill');p.className='pill p-'+stColor(v)}setSaveBtn()}
});
V.addEventListener('change',async e=>{const el=e.target;
 if(el.dataset.filt){const r=route();lst(r.t,r.q).f[el.dataset.filt]=el.value;renderList(r.t,r.q);return}
 if(el.dataset.jx){const[j,jid,k]=el.dataset.jx.split('|');const v=el.value===''?null:Number(el.value);try{await upd(j,realId(j,jid),{[k]:v});toast('Saved')}catch(err){toast(errText(err));el.value=num((get(j,jid)||{})[k])}}
});
V.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.closest('tr[data-open]')){e.target.closest('tr[data-open]').click()}});
V.addEventListener('submit',e=>{if(e.target.id==='form'){e.preventDefault();save()}});
V.addEventListener('click',async e=>{const el=e.target;
 if(el.closest('[data-menu]')){document.body.classList.add('navon');return}
 const tr=el.closest('tr[data-open]');if(tr){const r=route();go(`c/${r.t}/${encodeURIComponent(tr.dataset.open)}`);return}
 const so=el.closest('[data-sort]');if(so){const r=route();const s=lst(r.t,r.q);const i=+so.dataset.sort;s.sort=s.sort&&s.sort.c===i?{c:i,d:-s.sort.d}:{c:i,d:1};renderList(r.t,r.q);return}
 if(el.closest('#fbtn')){const r=route();const s=lst(r.t,r.q);s.show=!s.show;renderList(r.t,r.q);return}
 if(el.closest('[data-clearf]')){const r=route();lst(r.t,r.q).f={};renderList(r.t,r.q);return}
 if(!F)return;
 const tg=el.closest('[data-tag]');if(tg){const k=tg.dataset.tag;let cur=tagsOf(F.vals[k]).slice();const v=tg.dataset.v;cur=cur.includes(v)?cur.filter(x=>x!==v):cur.concat(v);F.vals[k]=cur.length?cur:(F.orig[k]==null?null:[]);tg.setAttribute('aria-pressed',cur.includes(v));setSaveBtn();return}
 const mo=el.closest('[data-m2o]');if(mo){const f=C[F.t].fields.find(x=>x.k===mo.dataset.m2o);let ex=null;if(f.unique){const used=new Set(rows(F.t).filter(x=>S_(x.id)!==S_(F.id)).map(x=>S_(x[f.k])));ex=x=>used.has(S_(x.id))}
  const v=await pick(f.target,{title:'Choose '+f.label.toLowerCase(),exclude:ex,cur:F.vals[f.k]});if(v!==undefined){F.vals[f.k]=v;render()}return}
 const cl=el.closest('[data-clr]');if(cl){F.vals[cl.dataset.clr]=null;render();return}
 if(el.closest('#save')){save();return}
 if(el.closest('#del')){delRec();return}
 const lk=el.closest('[data-link]');if(lk){link(+lk.dataset.link);return}
 const un=el.closest('[data-unlink]');if(un){unlink(un.dataset.unlink);return}
});
async function save(){if(!F)return;const t=F.t;const b=document.getElementById('save');
 try{
  if(F.isNew){const o={};for(const f of C[t].fields){if(f.type==='date')continue;const v=F.vals[f.k];if(v!==undefined&&v!==null&&v!=='')o[f.k]=v}
   if(C[t].pk==='text'&&!o.id){toast('Give it a code first.');return}
   if(t==='item_movements'&&o.item&&rows('item_movements').some(x=>S_(x.item)===S_(o.item))){toast('That item already has a movement.');return}
   if(b){b.disabled=true;b.textContent='Creating…'}
   const r=await ins(t,o);F=null;toast(cap(C[t].one)+' created');go(`c/${t}/${encodeURIComponent(r.id)}`)}
  else{const p={};for(const k of dirtyKeys())p[k]=F.vals[k];if(!Object.keys(p).length)return;if(b){b.disabled=true;b.textContent='Saving…'}
   const r=await upd(t,realId(t,F.id),p);startForm(t,r.id);toast('Saved');render()}
 }catch(err){toast(errText(err));if(b){b.disabled=false;b.textContent=F&&F.isNew?'Create':'Save'}}
}
async function delRec(){const t=F.t,r=get(t,F.id);if(!r)return;
 const links=[];for(const rel of C[t].rel){const n=relRows(t,r,rel).length;if(n)links.push(`${n} in ${rel.label.toLowerCase()}`)}
 if(!confirm(`Delete ${C[t].one} “${C[t].title(r)}”? This can’t be undone.${links.length?`\n\nIts links will be removed too: ${links.join(', ')}. The linked records stay.`:''}`))return;
 try{
  for(const rel of C[t].rel){if(rel.kind==='m2m'||rel.kind==='m2a'||rel.kind==='m2arev')for(const x of relRows(t,r,rel)){const[,j,jid]=x.un.split('|');await del(j,realId(j,jid))}}
  for(const[j,def]of Object.entries(JUNC)){if(def[1]===t&&!C[t].rel.some(rl=>rl.junction===j&&rl.here===def[0]))for(const x of rows(j).filter(x=>S_(x[def[0]])===S_(r.id)))await del(j,x.id);if(def[3]===t&&!C[t].rel.some(rl=>rl.junction===j&&rl.here===def[2]))for(const x of rows(j).filter(x=>S_(x[def[2]])===S_(r.id)))await del(j,x.id)}
  await del(t,r.id);
  for(const[ct,c]of Object.entries(C))for(const f of c.fields)if(f.type==='m2o'&&f.target===t)for(const x of rows(ct))if(S_(x[f.k])===S_(r.id))x[f.k]=null;
  F=null;toast(cap(C[t].one)+' deleted');go('c/'+t)
 }catch(err){toast(errText(err));loadAll()}
}
async function link(i){const t=F.t,r=get(t,F.id),rel=C[t].rel[i];
 try{
  if(rel.kind==='o2m'){const v=await pick(rel.target,{title:'Link '+C[rel.target].one,exclude:x=>S_(x[rel.fk])===S_(r.id),note:'Picking one moves it here if it was linked elsewhere.'});if(v==null)return;
   if(rel.max&&rows(rel.target).some(x=>S_(x[rel.fk])===S_(r.id))){toast('Only one can be linked.');return}
   await upd(rel.target,v,{[rel.fk]:r.id})}
  else if(rel.kind==='m2m'){const have=new Set(rows(rel.junction).filter(j=>S_(j[rel.here])===S_(r.id)).map(j=>S_(j[rel.there])));const v=await pick(rel.target,{title:'Link '+C[rel.target].one,exclude:x=>have.has(S_(x.id))});if(v==null)return;
   const o={[rel.here]:r.id,[rel.there]:v};if(rel.extra)for(const e of rel.extra)o[e.k]=1;await ins(rel.junction,o)}
  else if(rel.kind==='m2a'){const v=await pick(rel.allowed,{title:'Started by'});if(v==null)return;await ins(rel.junction,{[rel.here]:r.id,collection:v[0],item:S_(v[1])})}
  else if(rel.kind==='m2arev'){const have=new Set(relRows(t,r,rel).map(x=>x.open&&S_(x.open[1])));const v=await pick(rel.target,{title:'Link stock movement',exclude:x=>have.has(S_(x.id))});if(v==null)return;await ins(rel.junction,{[rel.here]:v,collection:t,item:S_(r.id)})}
  toast('Linked');render()
 }catch(err){toast(errText(err))}
}
const realId=(t,id)=>{const r=get(t,id);return r?r.id:id};
async function unlink(un){const p=un.split('|');
 try{if(p[0]==='o2m'){await upd(p[1],realId(p[1],p[2]),{[p[3]]:null})}else{if(!confirm('Remove this link? Both records stay.'))return;await del(p[1],realId(p[1],p[2]))}toast('Link removed');render()}catch(err){toast(errText(err))}
}

/* ---------- picker ---------- */
let PICK=null;
function pick(t,o={}){return new Promise(res=>{const multi=Array.isArray(t);PICK={ts:multi?t:[t],cur:multi?t[0]:t,multi,o,res,q:''};drawPick();MODAL.classList.add('on');setTimeout(()=>{const i=document.getElementById('pq');if(i)i.focus()},30)})}
function pickList(){const{cur,q,o}=PICK;let a=rows(cur).filter(x=>!(o.exclude&&o.exclude(x)));const w=q.toLowerCase().split(/\s+/).filter(Boolean);
 a=a.map(x=>({x,s:C[cur].title(x)+' '+C[cur].cols.map(c=>S_(c.v(x))).join(' ')})).filter(y=>w.every(z=>y.s.toLowerCase().includes(z)));
 a.sort((A,B)=>C[cur].title(A.x).localeCompare(C[cur].title(B.x),undefined,{numeric:true}));
 return a.slice(0,200).map(({x})=>`<button class="pi${S_(o.cur)===S_(x.id)?' cur':''}" data-pick="${esc(x.id)}"><span>${esc(C[cur].title(x))}</span>${x.status!=null?pill(cur,x.status):''}</button>`).join('')||'<p class="none">Nothing to choose.</p>'}
function drawPick(){const{ts,cur,multi,o}=PICK;MB.innerHTML=`<div class="mh"><h3>${esc(o.title||'Choose')}</h3><button class="ico" data-pclose="1" aria-label="Close">×</button></div>${multi?`<div class="seg">${ts.map(x=>`<button data-pt="${x}" aria-pressed="${x===cur}">${esc(C[x].label)}</button>`).join('')}</div>`:''}<input id="pq" type="search" placeholder="Search ${esc(C[cur].label.toLowerCase())}" value="${esc(PICK.q)}" aria-label="Search">${o.note?`<p class="note">${esc(o.note)}</p>`:''}<div class="plist" id="plist">${pickList()}</div>`}
function closePick(v){if(!PICK)return;const r=PICK.res;PICK=null;MODAL.classList.remove('on');MB.innerHTML='';r(v)}
MB.addEventListener('input',e=>{if(e.target.id==='pq'&&PICK){PICK.q=e.target.value;document.getElementById('plist').innerHTML=pickList()}});
MB.addEventListener('click',e=>{if(!PICK)return;if(e.target.closest('[data-pclose]')){closePick(undefined);return}
 const pt=e.target.closest('[data-pt]');if(pt){PICK.cur=pt.dataset.pt;PICK.q='';drawPick();return}
 const b=e.target.closest('[data-pick]');if(b){const x=rows(PICK.cur).find(y=>S_(y.id)===b.dataset.pick);closePick(PICK.multi?[PICK.cur,x.id]:x.id)}});
MODAL.addEventListener('click',e=>{if(e.target===MODAL)closePick(undefined)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(PICK)closePick(undefined);document.body.classList.remove('navon')}});

/* ---------- history ---------- */
const TLABEL={contacts_opportunities:'contact and insight',products_transactions:'product and transaction',item_movements_contacts:'item movement and contact',products_po:'product and purchase',products_bom_in:'BOM input',products_bom_out:'BOM output',bom_products_line:'BOM product line',stock_movements_initiator:'stock movement source'};
function fval(t,k,v){if(v==null||v==='')return'empty';const f=C[t]&&C[t].fields.find(x=>x.k===k);
 if(f&&f.type==='m2o'){const x=get(f.target,v);return x?C[f.target].title(x):S_(v)}
 if(f&&f.type==='status')return stLabel(t,v);if(f&&f.type==='bool')return v?'Yes':'No';if(f&&f.type==='tags')return tagsOf(v).join(', ')||'empty';
 if(f&&f.type==='date')return fmtDT(v);
 if(t==='stock_movements_initiator'&&k==='item')return S_(v);
 let s=typeof v==='object'?JSON.stringify(v):S_(v);return s.length>120?s.slice(0,120)+'…':s}
function flabel(t,k){const f=C[t]&&C[t].fields.find(x=>x.k===k);if(f)return f.label;const ex={multiple:'Quantity',item:'Record',collection:'Section',products_id:'Product',bom_id:'Bill of materials'};return ex[k]||cap(k.replace(/_/g,' '))}
function recTitle(t,snap){if(!C[t])return'';try{const live=get(t,snap&&snap.id);return C[t].title(live||snap||{})}catch(e){return''}}
function juncDesc(h){const d=JUNC[h.tbl];const s=h.snapshot||{};if(!d)return'';const a=d[1],b=d[3]==='*'?s.collection:d[3];const A=get(a,s[d[0]]),B=b&&C[b]?get(b,s[d[2]]):null;
 const an=A?C[a].title(A):S_(s[d[0]]||'?'),bn=B?C[b].title(B):S_(s[d[2]]||'?');return{an,bn,a:A?[a,A.id]:null,b:B?[b,B.id]:null}}
function histItem(h,withName){const t=h.tbl;const actor=esc(who(h.actor));const time=`<time title="${esc(fmtDT(h.at))}">${esc(new Date(h.at).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}))}</time>`;
 const lnk=(o,txt)=>o?`<a href="#/c/${o[0]}/${encodeURIComponent(o[1])}">${esc(txt)}</a>`:`<b>${esc(txt)}</b>`;
 if(JUNC[h.tbl]){const j=juncDesc(h);const verb=h.action==='create'?'linked':h.action==='delete'?'removed the link between':'changed the link between';
  const ch=h.action==='edit'?Object.entries(h.changes||{}).map(([k,[a,b]])=>`<li>${esc(flabel(t,k))}: ${esc(fval(t,k,a))} → ${esc(fval(t,k,b))}</li>`).join(''):'';
  return`<li class="hi"><div>${time}<span>${actor} ${verb} ${lnk(j.a,j.an)} and ${lnk(j.b,j.bn)}${t==='products_bom_in'?' (BOM input)':t==='products_bom_out'?' (BOM output)':''}</span></div>${ch?`<ul>${ch}</ul>`:''}</li>`}
 const c=C[t];const one=c?c.one:t;const ttl=recTitle(t,h.snapshot);const live=c&&get(t,h.row_id);
 const what=withName?` ${esc(one)} ${live?lnk([t,live.id],ttl):`<b>${esc(ttl)}</b>`}`:'';
 const verb=h.action==='create'?'created':h.action==='delete'?'deleted':'edited';
 const ch=h.action==='edit'?Object.entries(h.changes||{}).map(([k,[a,b]])=>`<li>${esc(flabel(t,k))}: ${esc(fval(t,k,a))} → ${esc(fval(t,k,b))}</li>`).join(''):'';
 return`<li class="hi"><div>${time}<span>${actor} ${verb}${what||' this'}</span></div>${ch?`<ul>${ch}</ul>`:''}</li>`}
function groupDays(list,withName){if(!list.length)return'<p class="none">No changes recorded yet. Changes made from now on show here.</p>';let out='',day='';
 for(const h of list){const d=new Date(h.at).toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',year:'numeric'});if(d!==day){if(day)out+='</ul>';out+=`<h4 class="hday">${esc(d)}</h4><ul class="hl">`;day=d}out+=histItem(h,withName)}return out+'</ul>'}
async function loadRecHist(t,r){const el=()=>document.getElementById('hist');const juncs=Object.entries(JUNC).filter(([j,d])=>d[1]===t||d[3]===t||(d[3]==='*'&&(t==='mo'||t==='po'))).map(([j])=>j);
 const{data,error}=await sb.from('ini_history').select('*').in('tbl',[t].concat(juncs)).order('at',{ascending:false}).limit(1000);
 const e=el();if(!e||!F||F.t!==t||S_(F.id)!==S_(r.id))return;if(error){e.innerHTML=`<p class="none">${esc(navigator.onLine?'Couldn’t load the history.':'History needs a connection.')}</p>`;return}
 const id=S_(r.id);const mine=(data||[]).filter(h=>{if(h.tbl===t)return S_(h.row_id)===id;const d=JUNC[h.tbl],s=h.snapshot||{};if(d[1]===t&&S_(s[d[0]])===id)return true;if(d[3]===t&&S_(s[d[2]])===id)return true;if(d[3]==='*'&&s.collection===t&&S_(s.item)===id)return true;return false});
 e.innerHTML=groupDays(mine,false)+`<p class="note">History starts on ${esc(fmtDate('2026-12-12'))}. Older Directus history wasn’t copied over.</p>`}
let AF='';
async function renderActivities(){V.innerHTML=pageHead('activities','VALENTINI','Activities',`<button class="btn" id="hre">${ic('refresh',16)} Refresh</button>`)+`<div class="fwrap"><label class="fsel"><span>Section</span><select id="af"><option value="">Everything</option>${Object.keys(C).map(t=>`<option value="${t}"${AF===t?' selected':''}>${esc(C[t].label)}</option>`).join('')}</select></label></div><div class="acts-feed" id="feed"><p class="none">Loading…</p></div>`;
 document.getElementById('af').onchange=e=>{AF=e.target.value;renderActivities()};document.getElementById('hre').onclick=()=>renderActivities();
 let qq=sb.from('ini_history').select('*').order('at',{ascending:false}).limit(400);if(AF){const js=Object.entries(JUNC).filter(([j,d])=>d[1]===AF||d[3]===AF).map(([j])=>j);qq=qq.in('tbl',[AF].concat(js))}
 const{data,error}=await qq;const f=document.getElementById('feed');if(!f)return;
 if(error){f.innerHTML=`<p class="none">${esc(navigator.onLine?'Couldn’t load activities: '+error.message:'Activities need a connection.')}</p>`;return}
 f.innerHTML=groupDays(data||[],true)+'<p class="note">Every create, edit, delete and link in these sections shows here, newest first. Older Directus history wasn’t copied over.</p>'}

/* ---------- render ---------- */
function render(){if(!AUTHED&&!USER)return;drawNav();
 if(NOACCESS){V.innerHTML=pageHead('items','INI','Access refused')+`<p class="pad">Ask your admin for access.<br><span style="opacity:.7">Signed in as ${esc(EMAIL)}</span></p><p class="pad"><button class="btn" id="so2">Sign out</button></p>`;document.getElementById('so2').onclick=signOut;return}
 const r=route();
 if(r.kind==='activities'){renderActivities();return}
 if(r.kind==='c'&&C[r.t]){if(r.id)renderRec(r.t,r.id,r.q);else renderList(r.t,r.q);return}
 go('c/items')}

/* ---------- toast ---------- */
let TT;function toast(m){const e=document.getElementById('toast');e.textContent=m;e.classList.add('on');clearTimeout(TT);TT=setTimeout(()=>e.classList.remove('on'),2600)}

/* ---------- sign-in ---------- */
let LMAIL=localStorage.getItem('ini.email')||localStorage.getItem('tasks.email')||'';
function showLogin(msg){document.body.classList.add('out');
 V.innerHTML=`<div class="login"><div class="lbrand"><span class="logo">${LOGO}</span></div><p class="note">You stay signed in on this device after that.</p><form id="lf1" method="post" action="#"><div class="fld"><label for="lemail">Email</label><input id="lemail" name="email" type="email" autocomplete="username" autocapitalize="none" required value="${esc(LMAIL)}"></div><div class="fld"><label for="lpass">Password</label><input id="lpass" name="password" type="password" autocomplete="current-password" required></div><button class="btn pri" style="width:100%">Sign in</button></form><p class="lerr" id="lerr" role="alert">${esc(msg||'')}</p></div>`}
const lerr=m=>{const e=document.getElementById('lerr');if(e)e.textContent=m};
V.addEventListener('submit',async e=>{if(e.target.id!=='lf1')return;e.preventDefault();
 const m=document.getElementById('lemail').value.trim(),pw=document.getElementById('lpass').value;if(!m||!pw)return;
 LMAIL=m;localStorage.setItem('ini.email',m);lerr('');const b=e.target.querySelector('button');b.disabled=true;b.textContent='Signing in…';
 const{data,error}=await sb.auth.signInWithPassword({email:m,password:pw});
 if(error){b.disabled=false;b.textContent='Sign in';lerr(/invalid/i.test(error.message)?'Wrong email or password.':/rate|too many/i.test(error.message)?'Too many tries. Wait a few minutes.':!navigator.onLine?'You’re offline. Connect to sign in.':error.message);return}
 if(data&&data.session)signedIn(data.session)});
function signedIn(s){const id=s.user.id;if(USER!==id){USER=id;loadCache(id);localStorage.setItem('ini.lastUser',id)}EMAIL=s.user.email||EMAIL;
 if(AUTHED&&!document.body.classList.contains('out'))return;AUTHED=true;document.body.classList.remove('out');render();loadAll()}
async function signOut(){if(!confirm('Sign out of INI on this device?'))return;try{await sb.auth.signOut({scope:'local'})}catch(e){}
 localStorage.removeItem('ini.cache.'+USER);localStorage.removeItem('ini.lastUser');USER=null;AUTHED=false;DB={};IDX={};F=null;showLogin()}
document.getElementById('signout').addEventListener('click',signOut);
document.getElementById('refresh').addEventListener('click',()=>loadAll());
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&AUTHED&&Date.now()-LOADED>60000&&!dirtyKeys().length)loadAll()});
window.addEventListener('online',()=>{if(AUTHED)loadAll()});
async function boot(){
 const last=localStorage.getItem('ini.lastUser');
 if(last){USER=last;if(loadCache(last)){document.body.classList.remove('out');AUTHED=false;render()}}
 let session=null,failed=false;
 try{const{data,error}=await sb.auth.getSession();if(error)failed=true;session=data&&data.session}catch(e){failed=true}
 if(session)signedIn(session);
 else if(last&&(failed||!navigator.onLine)){status('Offline. Showing what was saved on this device.',true)}
 else{USER=null;showLogin()}
 sb.auth.onAuthStateChange((ev,s)=>{if(ev==='SIGNED_OUT'){AUTHED=false;USER=null;showLogin()}else if(s&&(ev==='SIGNED_IN'||ev==='TOKEN_REFRESHED')&&(!AUTHED||USER!==s.user.id))setTimeout(()=>signedIn(s),0)});
}
document.getElementById('brandlogo').innerHTML=LOGO;
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
boot();
