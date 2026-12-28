(() => {
 'use strict';
 const data=window.RESTAURANTS||[];
 const categories=window.FOOD_CATEGORIES||[];
 const el=id=>document.getElementById(id);
 const esc=text=>String(text).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const mobile=()=>matchMedia('(max-width:700px)').matches;
 const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const storageKey='tasting-tour-favorites-v1';
 const orderStorageKey='tasting-tour-favorite-order-v1';
 const tastedStorageKey='tasting-tour-tasted-v1';
 const pinSizeStorageKey='tasting-tour-pin-size-v1';
 const clusterSizeStorageKey='tasting-tour-cluster-size-v1';
 const availabilityStorageKey='tasting-tour-availability-v1';
 const availabilityApi='https://timisoara-tasting-availability.ecuras.chatgpt.site/availability';
 const analyticsApi='https://timisoara-tasting-availability.ecuras.chatgpt.site/track';
 let map,clusters,selected,lastFocus,view='restaurants',category='all',searchQuery='';
 let lightboxFocus;
 let settingsFocus,pinSize=90,clusterSize=85;
 let favorites=new Set(),tasted=new Set(),favoriteOrder=[];
 let availability=new Map(),availabilityFetchedAt=null,availabilityLive=false;
 const markers=new Map();

 try{favorites=new Set(JSON.parse(localStorage.getItem(storageKey)||'[]').filter(id=>data.some(r=>r.id===id)));}catch(_){favorites=new Set();}
 try{tasted=new Set(JSON.parse(localStorage.getItem(tastedStorageKey)||'[]').filter(id=>data.some(r=>r.id===id)));}catch(_){tasted=new Set();}
 try{favoriteOrder=JSON.parse(localStorage.getItem(orderStorageKey)||'[]').filter(id=>favorites.has(id));}catch(_){favoriteOrder=[];}
 const clampSize=value=>Math.min(120,Math.max(70,Math.round(value/5)*5));
 try{const stored=Number(localStorage.getItem(pinSizeStorageKey));if(Number.isFinite(stored)&&stored)pinSize=clampSize(stored);}catch(_){}
 try{const stored=Number(localStorage.getItem(clusterSizeStorageKey));if(Number.isFinite(stored)&&stored)clusterSize=clampSize(stored);}catch(_){}
 const normalizeName=name=>String(name).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'');
 const availabilityAliases={bruckbrasserie:'bruckbraserie',tucanocoffeevenezuelaiulliustown:'tucanocoffeevenezuelaiuliustown'};
 const availabilityKey=name=>availabilityAliases[normalizeName(name)]||normalizeName(name);
 const normalizeSearch=value=>String(value).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
 const matchesSearch=r=>!searchQuery||normalizeSearch(`${r.name} ${r.dish} ${r.description} ${r.address}`).includes(searchQuery);
 try{const cached=JSON.parse(localStorage.getItem(availabilityStorageKey)||'null');if(Array.isArray(cached?.items)){availability=new Map(cached.items.map(item=>[normalizeName(item.name),Number(item.available)]));availabilityFetchedAt=cached.fetchedAt||null;}}catch(_){}
 favoriteOrder=[...new Set([...favoriteOrder,...favorites])];
 const isFavorite=id=>favorites.has(id);
 const isTasted=id=>tasted.has(id);
 const heart=id=>isFavorite(id)?'♥':'♡';
 const orderedFavorites=()=>favoriteOrder.map(id=>data.find(r=>r.id===id)).filter(Boolean);
 const visibleData=()=>{
  const base=view==='favorites'?orderedFavorites():view==='tasted'?data.filter(r=>isTasted(r.id)):view==='food'&&category!=='all'?data.filter(r=>r.category===category):data;
  return base.filter(matchesSearch);
 };
 const saveList=(key,list)=>{try{localStorage.setItem(key,JSON.stringify(list));}catch(_){}};
 const track=(event,{itemId='',detail=''}={})=>{
  if(navigator.globalPrivacyControl===true)return;
  const body=JSON.stringify({event,itemId,detail,device:mobile()?'mobile':'desktop'});
  fetch(analyticsApi,{method:'POST',headers:{'content-type':'text/plain;charset=UTF-8'},body,keepalive:true,mode:'cors',credentials:'omit'}).catch(()=>{});
 };

 document.querySelector('.directory-tabs').insertAdjacentHTML('beforeend','<button id="show-favorites" type="button" aria-pressed="false" aria-controls="restaurant-list"><span aria-hidden="true">♡</span> Favorite <strong id="favorite-count">0</strong></button><button id="show-tasted" type="button" aria-pressed="false" aria-controls="restaurant-list"><span aria-hidden="true">✓</span> Gustate <strong id="tasted-count">0</strong></button>');
 el('restaurant-list').insertAdjacentHTML('beforebegin','<section id="route-summary" class="route-summary" hidden><div><strong>Traseul meu</strong><span id="route-progress"></span></div><p>Schimbă ordinea cu săgețile. Numerele de pe hartă urmează traseul.</p></section>');
 el('close-detail').insertAdjacentHTML('beforebegin','<button id="detail-tasted" class="detail-tasted" type="button" aria-pressed="false" aria-label="Marchează ca gustat"><span aria-hidden="true">✓</span></button><button id="detail-favorite" class="detail-favorite" type="button" aria-pressed="false" aria-label="Adaugă la favorite"><span aria-hidden="true">♡</span></button>');
 document.body.insertAdjacentHTML('beforeend','<dialog id="photo-lightbox" class="photo-lightbox" aria-labelledby="lightbox-caption"><button id="close-lightbox" class="close-lightbox" type="button" aria-label="Închide fotografia">×</button><figure><img id="lightbox-image" alt=""><figcaption id="lightbox-caption"></figcaption></figure></dialog>');
 el('fit-map').insertAdjacentHTML('afterend','<button id="map-settings-button" class="map-settings-button" type="button" aria-label="Setări dimensiune marcaje" title="Setări hartă"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Zm8.2 3.5c0-.5-.1-1-.2-1.5l2-1.5-2-3.4-2.4 1a8.5 8.5 0 0 0-2.6-1.5L14.7 2h-4l-.4 3.1a8.5 8.5 0 0 0-2.6 1.5l-2.4-1-2 3.4 2 1.5A8 8 0 0 0 5.2 12c0 .5.1 1 .2 1.5l-2 1.5 2 3.4 2.4-1a8.5 8.5 0 0 0 2.6 1.5l.4 3.1h4l.4-3.1a8.5 8.5 0 0 0 2.6-1.5l2.4 1 2-3.4-2-1.5c.1-.5.2-1 .2-1.5Z"/></svg></button>');
 document.body.insertAdjacentHTML('beforeend','<dialog id="map-settings-dialog" class="map-settings-dialog" aria-labelledby="map-settings-title"><div class="settings-head"><div><span class="settings-eyebrow">SETĂRI HARTĂ</span><h2 id="map-settings-title">Dimensiunea marcajelor</h2></div><button id="close-map-settings" type="button" aria-label="Închide setările">×</button></div><div class="size-setting"><label for="pin-size"><span>Pinuri individuale</span><output id="pin-size-value" for="pin-size"></output></label><input id="pin-size" type="range" min="70" max="120" step="5"></div><div class="size-setting"><label for="cluster-size"><span>Grupuri de locații</span><output id="cluster-size-value" for="cluster-size"></output></label><input id="cluster-size" type="range" min="70" max="120" step="5"></div><button id="reset-map-settings" class="reset-map-settings" type="button">Revino la dimensiunile recomandate</button><div class="settings-export"><div><strong>Lista Gustate</strong><span>Copiază doar numele restaurantelor.</span></div><button id="copy-tasted" type="button">Copiază în clipboard</button></div><p>Alegerile rămân salvate pe acest telefon.</p></dialog>');

 function applyMapSizes(){
  document.documentElement.style.setProperty('--pin-scale',String(pinSize/100));
  document.documentElement.style.setProperty('--cluster-scale',String(clusterSize/100));
  el('pin-size').value=String(pinSize);el('pin-size-value').value=`${pinSize}%`;
  el('cluster-size').value=String(clusterSize);el('cluster-size-value').value=`${clusterSize}%`;
 }
 function setMapSize(type,value){
  const size=clampSize(Number(value));
  if(type==='pin'){pinSize=size;try{localStorage.setItem(pinSizeStorageKey,String(size));}catch(_){}}
  else{clusterSize=size;try{localStorage.setItem(clusterSizeStorageKey,String(size));}catch(_){}}
  applyMapSizes();
 }
 function openMapSettings(){
  const dialog=el('map-settings-dialog');settingsFocus=document.activeElement;
  track('settings_open');
  if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');
  el('pin-size').focus();
 }
 function closeMapSettings(){const dialog=el('map-settings-dialog');if(typeof dialog.close==='function'&&dialog.open)dialog.close();else dialog.removeAttribute('open');}
 async function copyTastedNames(){
  const names=data.filter(r=>isTasted(r.id)).map(r=>r.name);
  const button=el('copy-tasted'),original='Copiază în clipboard';
  if(!names.length){el('announcement').textContent='Nu ai niciun restaurant marcat ca gustat.';button.textContent='Lista este goală';setTimeout(()=>button.textContent=original,1800);return;}
  const text=names.join('\n');
  try{
   if(navigator.clipboard?.writeText)await navigator.clipboard.writeText(text);
   else{const area=document.createElement('textarea');area.value=text;area.style.position='fixed';area.style.opacity='0';document.body.appendChild(area);area.select();if(!document.execCommand('copy'))throw Error('Copy failed');area.remove();}
   button.textContent=`Copiate ${names.length} nume ✓`;el('announcement').textContent=`${names.length} nume copiate în clipboard.`;
  }catch(_){button.textContent='Nu s-a putut copia';el('announcement').textContent='Lista nu a putut fi copiată.';}
  setTimeout(()=>button.textContent=original,1800);
 }
 applyMapSizes();

 const availableFor=r=>availability.get(availabilityKey(r.name));
 function availabilityInfo(r){
  const count=availableFor(r);
  if(!Number.isFinite(count))return {label:'Se verifică…',className:'is-loading'};
  if(count<=0)return {label:'Epuizat',className:'is-sold-out'};
  if(count<=100)return {label:`Doar ${count.toLocaleString('ro-RO')} porții`,className:'is-low'};
  return {label:`${count.toLocaleString('ro-RO')} porții disponibile`,className:'is-available'};
 }
 function availabilityMarkup(r){const info=availabilityInfo(r);return `<span class="availability-badge ${info.className}" data-availability-id="${r.id}">${info.label}</span>`;}
 function updateAvailabilityNode(node,r){const info=availabilityInfo(r);node.textContent=info.label;node.className=`availability-badge ${node.id==='detail-availability'?'detail-availability ':''}${info.className}`;}
 function updateAvailabilityStatus(){
  const status=el('availability-status'),time=availabilityFetchedAt?new Date(availabilityFetchedAt).toLocaleTimeString('ro-RO',{timeZone:'Europe/Bucharest',hour:'2-digit',minute:'2-digit',second:'2-digit'}):'';
  status.className=`availability-status ${availabilityLive?'is-live':availability.size?'is-cached':'is-error'}`;
  status.innerHTML=`<span></span>${availabilityLive?`LIVE · actualizat la ${time}`:availability.size?`Ultimele porții · ${time}`:'Porțiile nu pot fi actualizate momentan'}`;
 }
 function updateAvailabilityUI(){
  document.querySelectorAll('[data-availability-id]').forEach(node=>{const r=data.find(item=>item.id===node.dataset.availabilityId);if(r)updateAvailabilityNode(node,r);});
  if(selected){const r=data.find(item=>item.id===selected);if(r)updateAvailabilityNode(el('detail-availability'),r);}
  updateAvailabilityStatus();refreshMarkerIcons();
 }
 async function refreshAvailability(){
  try{
   const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),15000);
   const response=await fetch(`${availabilityApi}?t=${Date.now()}`,{cache:'no-store',signal:controller.signal});clearTimeout(timeout);
   if(!response.ok)throw Error('Availability unavailable');
   const payload=await response.json();if(!Array.isArray(payload.items)||payload.items.length<60)throw Error('Incomplete availability');
   availability=new Map(payload.items.map(item=>[normalizeName(item.name),Number(item.available)]));availabilityFetchedAt=payload.fetchedAt||new Date().toISOString();availabilityLive=true;
   try{localStorage.setItem(availabilityStorageKey,JSON.stringify({items:payload.items,fetchedAt:availabilityFetchedAt}));}catch(_){}
  }catch(_){availabilityLive=false;}
  updateAvailabilityUI();
 }

 function renderRestaurantList(){
  const items=visibleData();
  el('restaurant-list').innerHTML=items.length?items.map(r=>{
   const originalIndex=data.indexOf(r),routeIndex=favoriteOrder.indexOf(r.id);
   const orderLabel=view==='favorites'?`Oprirea ${routeIndex+1}`:String(originalIndex+1).padStart(2,'0');
   const reorder=view==='favorites'?`<span class="route-controls" aria-label="Schimbă poziția în traseu"><button type="button" data-move-id="${r.id}" data-direction="up" aria-label="Mută ${esc(r.name)} mai devreme" ${routeIndex===0?'disabled':''}>↑</button><button type="button" data-move-id="${r.id}" data-direction="down" aria-label="Mută ${esc(r.name)} mai târziu" ${routeIndex===items.length-1?'disabled':''}>↓</button></span>`:'';
   return `<article class="restaurant-item${isTasted(r.id)?' is-tasted':''}${selected===r.id?' is-active':''}"><button class="item-photo-button" type="button" data-photo-id="${r.id}" data-photo-src="${esc(r.image)}" data-photo-title="${esc(r.dish)} — ${esc(r.name)}" aria-label="Mărește fotografia: ${esc(r.dish)}"><img class="item-photo" src="${r.image}" alt="" width="66" height="66" loading="lazy"></button><button class="restaurant-open" type="button" data-open-id="${r.id}" aria-label="${esc(r.name)} : ${esc(r.dish)}" aria-pressed="${selected===r.id}"><span class="item-content"><span class="item-number">${orderLabel}${isTasted(r.id)?' · GUSTAT':''}</span><span class="item-name">${esc(r.name)}</span><span class="item-dish">${esc(r.dish)}</span>${availabilityMarkup(r)}</span></button><span class="item-actions">${reorder}<button type="button" class="tasted-button${isTasted(r.id)?' is-tasted':''}" data-tasted-id="${r.id}" aria-pressed="${isTasted(r.id)}" aria-label="${isTasted(r.id)?'Marchează ca negustat':'Marchează ca gustat'}: ${esc(r.name)}"><span aria-hidden="true">✓</span></button><button type="button" class="favorite-button${isFavorite(r.id)?' is-favorite':''}" data-favorite-id="${r.id}" aria-pressed="${isFavorite(r.id)}" aria-label="${isFavorite(r.id)?'Elimină din favorite':'Adaugă la favorite'}: ${esc(r.name)}"><span aria-hidden="true">${heart(r.id)}</span></button></span></article>`;
  }).join(''):searchQuery?`<div class="search-empty"><span aria-hidden="true">⌕</span><h2>N-am găsit rezultate</h2><p>Încearcă alt nume de restaurant, preparat sau adresă.</p><button type="button" id="empty-clear-search">Șterge căutarea</button></div>`:view==='tasted'?`<div class="favorites-empty"><span aria-hidden="true">✓</span><h2>N-ai marcat încă nimic</h2><p>Marchează preparatele sau băuturile după ce le-ai gustat și le vei găsi aici.</p><button type="button" id="browse-all">Vezi toate locațiile</button></div>`:`<div class="favorites-empty"><span aria-hidden="true">♡</span><h2>N-ai adăugat încă nimic</h2><p>Apasă inimioara unui preparat sau a unei băuturi, apoi îl vei găsi aici.</p><button type="button" id="browse-all">Vezi toate locațiile</button></div>`;
  el('favorite-count').textContent=favorites.size;
  el('tasted-count').textContent=tasted.size;
  el('route-summary').hidden=view!=='favorites'||!items.length;
  el('route-progress').textContent=`${items.filter(r=>isTasted(r.id)).length}/${items.length} gustate`;
 }

 function renderFood(){
  const searchable=data.filter(matchesSearch);
  const filters=[{id:'all',label:'Toate'},...categories];
  el('category-filters').innerHTML=filters.map(c=>`<button type="button" class="category-chip" data-category="${c.id}" aria-pressed="${category===c.id}">${esc(c.label)}<span>${c.id==='all'?searchable.length:searchable.filter(r=>r.category===c.id).length}</span></button>`).join('');
  const groups=category==='all'?categories:categories.filter(c=>c.id===category);
  const count=category==='all'?searchable.length:searchable.filter(r=>r.category===category).length;
  el('food-count').textContent=`${count} ${count===1?'opțiune':'opțiuni'} · selectează pentru localizare`;
  el('food-results').innerHTML=groups.map(c=>{
   const items=searchable.filter(r=>r.category===c.id);
   if(!items.length)return '';
   return `<section class="food-group" aria-labelledby="group-${c.id}"><h3 id="group-${c.id}">${esc(c.label)} <span>${items.length}</span></h3>${items.map(r=>`<article class="food-card${isTasted(r.id)?' is-tasted':''}"><button class="food-photo-button" type="button" data-photo-id="${r.id}" data-photo-src="${esc(r.image)}" data-photo-title="${esc(r.dish)} — ${esc(r.name)}" aria-label="Mărește fotografia: ${esc(r.dish)}"><img src="${r.image}" alt="" loading="lazy" width="84" height="84"></button><button type="button" class="food-open" data-open-id="${r.id}" aria-label="Vezi pe hartă: ${esc(r.dish)}, ${esc(r.name)}"><span class="food-card-content"><strong>${esc(r.dish)}</strong><span>${esc(r.name)}${isTasted(r.id)?' · Gustat':''}</span>${availabilityMarkup(r)}<span class="food-map-link">Vezi pe hartă ↗</span></span></button><span class="item-actions"><button type="button" class="tasted-button${isTasted(r.id)?' is-tasted':''}" data-tasted-id="${r.id}" aria-pressed="${isTasted(r.id)}" aria-label="${isTasted(r.id)?'Marchează ca negustat':'Marchează ca gustat'}: ${esc(r.dish)}"><span aria-hidden="true">✓</span></button><button type="button" class="favorite-button${isFavorite(r.id)?' is-favorite':''}" data-favorite-id="${r.id}" aria-pressed="${isFavorite(r.id)}" aria-label="${isFavorite(r.id)?'Elimină din favorite':'Adaugă la favorite'}: ${esc(r.dish)}"><span aria-hidden="true">${heart(r.id)}</span></button></span></article>`).join('')}</section>`;
  }).join('');
  if(!count)el('food-results').innerHTML=`<div class="search-empty"><span aria-hidden="true">⌕</span><h2>N-am găsit rezultate</h2><p>Încearcă alt nume de restaurant, preparat sau adresă.</p><button type="button" id="empty-clear-search">Șterge căutarea</button></div>`;
 }

 function updateSearch(value){
  searchQuery=normalizeSearch(value);
  const input=el('restaurant-search');if(input.value!==value)input.value=value;
  el('clear-search').hidden=!searchQuery;
  renderRestaurantList();renderFood();
  if(selected&&!visibleData().some(r=>r.id===selected))closeDetail(false);
  updateMapFilter();
  const count=visibleData().length;
  el('search-status').textContent=searchQuery?`${count} ${count===1?'rezultat găsit':'rezultate găsite'}`:'';
 }

 function setList(on){
  document.body.classList.toggle('list-open',on);
  el('mobile-list-toggle').setAttribute('aria-expanded',String(on));
  const resultCount=visibleData().length;
  el('mobile-list-toggle').querySelector('span').textContent=on?'Înapoi la hartă':searchQuery?`${resultCount} ${resultCount===1?'rezultat':'rezultate'}`:view==='food'?'Alege din meniu':view==='favorites'?'Favoritele mele':view==='tasted'?`${resultCount} gustate`:`Vezi cele ${data.length} de locații`;
 }

 function fitMap(){
  const items=visibleData();
  if(!map||!items.length)return;
  const padding=mobile()?{paddingTopLeft:[34,75],paddingBottomRight:[55,245]}:{paddingTopLeft:[60,90],paddingBottomRight:[65,65]};
  map.fitBounds(items.map(r=>[r.lat,r.lng]),{...padding,maxZoom:16,animate:!reduced});
 }

 function markerIcon(r,label){
  return L.divIcon({className:`food-marker${isTasted(r.id)?' is-tasted':''}${availableFor(r)===0?' is-sold-out':''}`,html:`<div class="pin"><svg viewBox="0 0 38 43" aria-hidden="true"><path d="M19 1C9.3 1 2 8.1 2 17.2 2 27.5 19 41 19 41s17-13.5 17-23.8C36 8.1 28.7 1 19 1Z"/><text x="19" y="18">${label}</text></svg></div>`,iconSize:[38,43],iconAnchor:[19,41],tooltipAnchor:[0,-38]});
 }

 function refreshMarkerIcons(){
  if(!window.L)return;
  data.forEach((r,i)=>{
   const marker=markers.get(r.id);if(!marker)return;
   const routeIndex=favoriteOrder.indexOf(r.id);
   marker.setIcon(markerIcon(r,view==='favorites'&&routeIndex>=0?routeIndex+1:i+1));
   if(r.id===selected)marker.getElement()?.classList.add('selected');
  });
 }

 function updateMapFilter(){
  const items=visibleData();
  refreshMarkerIcons();
  if(clusters){clusters.clearLayers();clusters.addLayers(items.map(r=>markers.get(r.id)));}
  document.querySelector('.map-note strong').textContent=`${items.length} ${items.length===1?'locație':'locații'}`;
  document.querySelector('.note-detail').textContent=view==='favorites'?'În ordinea traseului tău':view==='tasted'?'Doar ce ai gustat':'Mâncare și băuturi de la festival';
  fitMap();
 }

 function setView(next){
  track('view_change',{detail:next});
  closeDetail(false);view=next;
  document.body.classList.toggle('food-view',view==='food');
  document.body.classList.toggle('favorites-view',view==='favorites');
  document.body.classList.toggle('tasted-view',view==='tasted');
  el('show-restaurants').setAttribute('aria-pressed',String(view==='restaurants'));
  el('show-food').setAttribute('aria-pressed',String(view==='food'));
  el('show-favorites').setAttribute('aria-pressed',String(view==='favorites'));
  el('show-tasted').setAttribute('aria-pressed',String(view==='tasted'));
  el('restaurant-list').hidden=view==='food';el('food-browser').hidden=view!=='food';
  document.querySelector('.directory-help').hidden=view==='food';
  document.querySelector('.directory-help').textContent=view==='favorites'?'Doar locurile salvate de tine.':view==='tasted'?'Doar preparatele și băuturile gustate de tine.':'Alege o locație sau atinge un pin.';
  renderRestaurantList();setList(view==='food'||view==='favorites'||view==='tasted');updateMapFilter();
 }

 function updateDetailFavorite(id){
  const button=el('detail-favorite'),on=isFavorite(id);
  button.classList.toggle('is-favorite',on);button.setAttribute('aria-pressed',String(on));button.setAttribute('aria-label',on?'Elimină din favorite':'Adaugă la favorite');button.querySelector('span').textContent=heart(id);
 }

 function updateDetailTasted(id){
  const button=el('detail-tasted'),on=isTasted(id);
  button.classList.toggle('is-tasted',on);button.setAttribute('aria-pressed',String(on));button.setAttribute('aria-label',on?'Marchează ca negustat':'Marchează ca gustat');
 }

 function toggleFavorite(id){
  const removing=isFavorite(id);
  track(removing?'favorite_remove':'favorite_add',{itemId:id});
  if(removing){favorites.delete(id);favoriteOrder=favoriteOrder.filter(item=>item!==id);}else{favorites.add(id);favoriteOrder.push(id);}
  saveList(storageKey,[...favorites]);saveList(orderStorageKey,favoriteOrder);
  if(view==='favorites'&&removing&&selected===id)closeDetail(false);
  renderRestaurantList();renderFood();
  if(selected===id)updateDetailFavorite(id);
  updateMapFilter();
  el('announcement').textContent=removing?'Eliminat din favorite':'Adăugat la favorite';
 }

 function toggleTasted(id){
  const removing=isTasted(id);
  track(removing?'tasted_remove':'tasted_add',{itemId:id});
  if(removing)tasted.delete(id);else tasted.add(id);
  if(view==='tasted'&&removing&&selected===id)closeDetail(false);
  saveList(tastedStorageKey,[...tasted]);renderRestaurantList();renderFood();
  if(selected===id)updateDetailTasted(id);
  updateMapFilter();
  el('announcement').textContent=removing?'Marcat ca negustat':'Marcat ca gustat';
 }

 function moveFavorite(id,direction){
  const index=favoriteOrder.indexOf(id),next=index+(direction==='up'?-1:1);
  if(index<0||next<0||next>=favoriteOrder.length)return;
  track('route_move',{itemId:id,detail:direction});
  [favoriteOrder[index],favoriteOrder[next]]=[favoriteOrder[next],favoriteOrder[index]];
  saveList(orderStorageKey,favoriteOrder);renderRestaurantList();updateMapFilter();
  document.querySelector(`[data-move-id="${id}"][data-direction="${direction}"]`)?.focus({preventScroll:true});
  el('announcement').textContent=`Mutat la oprirea ${next+1}`;
 }

 function openPhoto(src,title,trigger){
  const dialog=el('photo-lightbox');lightboxFocus=trigger||document.activeElement;
  el('lightbox-image').src=src;el('lightbox-image').alt=title;el('lightbox-caption').textContent=title;
  if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');
  el('close-lightbox').focus({preventScroll:true});
 }

 function closePhoto(){
  const dialog=el('photo-lightbox');
  if(dialog.open&&typeof dialog.close==='function')dialog.close();else dialog.removeAttribute('open');
 }

 function centerSelected(r,keepZoom=false){
  if(!map)return;
  if(!keepZoom)map.setView([r.lat,r.lng],18,{animate:false});
  const size=map.getSize(),panel=el('detail').getBoundingClientRect();
  const target=mobile()?L.point(size.x/2,Math.max(95,(size.y-panel.height)/2)):L.point(Math.max(65,(size.x-panel.width-40)/2),size.y/2);
  const current=map.latLngToContainerPoint([r.lat,r.lng]);map.panBy(current.subtract(target),{animate:false});
 }

 function select(id,trigger){
  const r=data.find(x=>x.id===id);if(!r)return;
  lastFocus=trigger||document.activeElement;
  if(selected){markers.get(selected)?.getElement()?.classList.remove('selected');markers.get(selected)?.setZIndexOffset(0);}
  selected=id;setList(false);document.body.classList.add('detail-open');el('detail').hidden=false;
  const routeIndex=favoriteOrder.indexOf(id);
  el('detail-number').textContent=String(view==='favorites'&&routeIndex>=0?routeIndex+1:data.indexOf(r)+1).padStart(2,'0');el('detail-name').textContent=r.name;el('detail-address').textContent=r.address;el('detail-dish').textContent=r.dish;el('detail-description').textContent=r.description;updateDetailFavorite(id);updateDetailTasted(id);
  el('detail-availability').dataset.availabilityId=r.id;updateAvailabilityNode(el('detail-availability'),r);
  const img=el('detail-photo');el('photo-error').hidden=true;img.hidden=false;img.alt=r.dish+' — '+r.name;img.src=r.image;
  img.dataset.photoSrc=r.image;img.dataset.photoTitle=r.dish+' — '+r.name;img.setAttribute('aria-label','Mărește fotografia: '+r.dish);
  el('detail-source').href=r.source;el('detail-navigation').href=r.navigation||`https://www.google.com/maps/search/?api=1&query=${r.lat},${r.lng}`;
  el('detail').querySelector('.detail-scroll').scrollTop=0;
  document.querySelectorAll('.restaurant-open').forEach(b=>{const active=b.dataset.openId===id;b.closest('.restaurant-item').classList.toggle('is-active',active);b.setAttribute('aria-pressed',String(active));});
  if(map){centerSelected(r);clusters.zoomToShowLayer(markers.get(id),()=>{markers.get(id).getElement()?.classList.add('selected');markers.get(id).setZIndexOffset(1000);centerSelected(r,true);});}
  el('announcement').textContent=r.name+' : '+r.dish;el('detail-name').focus({preventScroll:true});
 }

 function closeDetail(restoreBrowse=true){
  if(el('detail').hidden)return;
  el('detail').hidden=true;document.body.classList.remove('detail-open');markers.get(selected)?.getElement()?.classList.remove('selected');markers.get(selected)?.setZIndexOffset(0);
  document.querySelectorAll('.restaurant-open').forEach(b=>{b.closest('.restaurant-item').classList.remove('is-active');b.setAttribute('aria-pressed','false');});
  selected=null;if(restoreBrowse&&(view==='food'||view==='favorites'||view==='tasted'))setList(true);lastFocus?.focus?.({preventScroll:true});
 }

 function handleCardClick(e){
  const photo=e.target.closest('[data-photo-src]');if(photo){track('photo_open',{itemId:photo.dataset.photoId||selected||'',detail:view});openPhoto(photo.dataset.photoSrc,photo.dataset.photoTitle,photo);return;}
  const move=e.target.closest('[data-move-id]');if(move){moveFavorite(move.dataset.moveId,move.dataset.direction);return;}
  const tastedButton=e.target.closest('[data-tasted-id]');if(tastedButton){toggleTasted(tastedButton.dataset.tastedId);return;}
  const favorite=e.target.closest('[data-favorite-id]');if(favorite){toggleFavorite(favorite.dataset.favoriteId);return;}
  const open=e.target.closest('[data-open-id]');if(open){track('item_open',{itemId:open.dataset.openId,detail:view});select(open.dataset.openId,open);}else if(e.target.closest('#browse-all'))setView('restaurants');else if(e.target.closest('#empty-clear-search')){updateSearch('');el('restaurant-search').focus();}
 }

 renderRestaurantList();renderFood();updateAvailabilityStatus();refreshAvailability();
 track('page_view');
 setInterval(refreshAvailability,15000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshAvailability();});
 el('restaurant-list').addEventListener('click',handleCardClick);
 el('restaurant-search').addEventListener('input',e=>updateSearch(e.target.value));
 el('restaurant-search').addEventListener('focus',()=>{if(mobile())setList(true);});
 el('restaurant-search').addEventListener('keydown',e=>{if(e.key==='Escape'&&searchQuery){e.stopPropagation();updateSearch('');}});
 el('clear-search').addEventListener('click',()=>{updateSearch('');el('restaurant-search').focus();});
 el('show-restaurants').addEventListener('click',()=>setView('restaurants'));
 el('show-food').addEventListener('click',()=>setView('food'));
 el('show-favorites').addEventListener('click',()=>setView('favorites'));
 el('show-tasted').addEventListener('click',()=>setView('tasted'));
 el('category-filters').addEventListener('click',e=>{const button=e.target.closest('[data-category]');if(!button)return;category=button.dataset.category;track('category_filter',{detail:category});const scroll=el('category-filters').scrollLeft;renderFood();el('food-results').scrollTop=0;el('category-filters').scrollLeft=scroll;el('category-filters').querySelector(`[data-category="${category}"]`).focus({preventScroll:true});updateMapFilter();});
 el('food-results').addEventListener('click',handleCardClick);
 el('detail-favorite').addEventListener('click',()=>{if(selected)toggleFavorite(selected);});
 el('detail-tasted').addEventListener('click',()=>{if(selected)toggleTasted(selected);});
 el('detail-photo').setAttribute('role','button');el('detail-photo').setAttribute('tabindex','0');
 el('detail-photo').addEventListener('click',e=>{if(e.currentTarget.dataset.photoSrc){track('photo_open',{itemId:selected||'',detail:'detail'});openPhoto(e.currentTarget.dataset.photoSrc,e.currentTarget.dataset.photoTitle,e.currentTarget);}});
 el('detail-photo').addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.currentTarget.dataset.photoSrc){e.preventDefault();track('photo_open',{itemId:selected||'',detail:'detail'});openPhoto(e.currentTarget.dataset.photoSrc,e.currentTarget.dataset.photoTitle,e.currentTarget);}});
 el('close-lightbox').addEventListener('click',closePhoto);
 el('photo-lightbox').addEventListener('click',e=>{if(e.target===e.currentTarget)closePhoto();});
 el('photo-lightbox').addEventListener('close',()=>lightboxFocus?.focus?.({preventScroll:true}));
 el('close-detail').addEventListener('click',closeDetail);
 el('mobile-list-toggle').addEventListener('click',()=>setList(!document.body.classList.contains('list-open')));
 el('fit-map').addEventListener('click',()=>{closeDetail(false);category='all';updateSearch('');setList(false);});
 el('map-settings-button').addEventListener('click',openMapSettings);
 el('close-map-settings').addEventListener('click',closeMapSettings);
 el('map-settings-dialog').addEventListener('click',e=>{if(e.target===e.currentTarget)closeMapSettings();});
 el('map-settings-dialog').addEventListener('close',()=>settingsFocus?.focus?.({preventScroll:true}));
 el('pin-size').addEventListener('input',e=>setMapSize('pin',e.target.value));
 el('cluster-size').addEventListener('input',e=>setMapSize('cluster',e.target.value));
 el('pin-size').addEventListener('change',e=>track('marker_size_change',{detail:`pin_${e.target.value}`}));
 el('cluster-size').addEventListener('change',e=>track('marker_size_change',{detail:`cluster_${e.target.value}`}));
 el('reset-map-settings').addEventListener('click',()=>{setMapSize('pin',90);setMapSize('cluster',85);});
 el('copy-tasted').addEventListener('click',copyTastedNames);
 el('detail-navigation').addEventListener('click',()=>{if(selected)track('maps_open',{itemId:selected});});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(el('photo-lightbox').open)return;closeDetail();setList(false);}});
 el('detail-photo').addEventListener('error',()=>{el('detail-photo').hidden=true;el('photo-error').hidden=false;});

 try{
  if(!window.L||!L.markerClusterGroup)throw Error('Map library unavailable');
  map=L.map('map',{zoomControl:false,minZoom:12,maxZoom:20,scrollWheelZoom:true});L.control.zoom({position:'topright',zoomInTitle:'Mărește harta',zoomOutTitle:'Micșorează harta'}).addTo(map);
  const tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxNativeZoom:19,maxZoom:20,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>'}).addTo(map);
  let failures=0,reportedMapError=false;tiles.on('tileerror',()=>{if(++failures>=5){el('map-error').hidden=false;if(!reportedMapError){reportedMapError=true;track('map_error',{detail:'tiles'});}}});tiles.on('tileload',()=>{failures=0;reportedMapError=false;el('map-error').hidden=true;});
  clusters=L.markerClusterGroup({maxClusterRadius:28,showCoverageOnHover:false,spiderfyOnMaxZoom:true,spiderfyDistanceMultiplier:1.7,animate:!reduced,iconCreateFunction:c=>L.divIcon({html:`<span class="cluster-bubble">${c.getChildCount()}</span>`,className:'cluster-icon',iconSize:[43,43]})});
  data.forEach((r,i)=>{
   const icon=markerIcon(r,i+1);
   const marker=L.marker([r.lat,r.lng],{icon,title:r.name,alt:r.name,keyboard:true,riseOnHover:true});marker.bindTooltip(esc(r.name),{direction:'top'});marker.on('click',()=>{track('item_open',{itemId:r.id,detail:'map'});select(r.id,marker.getElement());});
   marker.on('add',()=>{const node=marker.getElement();node?.setAttribute('aria-label',r.name+' : '+r.dish);if(r.id===selected)node?.classList.add('selected');});markers.set(r.id,marker);clusters.addLayer(marker);
  });
  map.addLayer(clusters);fitMap();
  let timer;window.addEventListener('resize',()=>{clearTimeout(timer);timer=setTimeout(()=>{map.invalidateSize();if(selected)centerSelected(data.find(r=>r.id===selected));else fitMap();},200);});
 }catch(error){track('map_error',{detail:'library'});map=null;el('map-error').hidden=false;el('fit-map').disabled=true;}
})();
