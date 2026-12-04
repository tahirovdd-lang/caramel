const tg=window.Telegram?.WebApp;tg?.ready();tg?.expand();
const api=(window.SHIRONA_API||window.CARAMEL_API||'').replace(/\/$/,'');
const state={screen:'home',lang:localStorage.getItem('shirona_lang')||localStorage.getItem('caramel_lang')||'ru',branch:'branch_1',cart:{},products:[],profile:null,orders:[],instagram:'',branches:{branch_1:'Панжаб',branch_2:'Корасув'},ordersEnabled:false,category:'all'};
const iconPaths={
 phone:'<path d="M22 16.92v3a2 2 0 0 1-2.18 2A19.79 19.79 0 0 1 3.09 5.18 2 2 0 0 1 5.08 3h3a2 2 0 0 1 2 1.72l.55 3a2 2 0 0 1-.57 1.74L8.2 11.3a16 16 0 0 0 4.5 4.5l1.84-1.86a2 2 0 0 1 1.74-.57l3 .55A2 2 0 0 1 22 16.92z"/>',
 home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
 menu:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
 cart:'<circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 2h3l2.4 12.4a2 2 0 0 0 2 1.6h10a2 2 0 0 0 2-1.6L22 6H5"/>',
 orders:'<path d="M8 3h8l2 2v16H6V5z"/><path d="M9 9h6M9 13h6M9 17h4"/>',
 profile:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
 about:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
 legal:'<rect x="4" y="4" width="16" height="17" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
 route:'<path d="M3 17 9 3l4 9 8-4-5 13-4-9z"/>',
 instagram:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>',
 reviews:'<path d="m12 2 3.1 6.3 7 .9-5.1 5 .9 7-5.9-3.2-6 3.2 1-7-5.1-5 7-.9z"/>',
 map:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
 gift:'<rect x="3" y="8" width="18" height="13" rx="2"/><path d="M12 8v13M3 12h18M12 8c-5 0-7-6-3-6 2 0 3 3 3 6Zm0 0c5 0 7-6 3-6-2 0-3 3-3 6Z"/>',
 cake:'<path d="M3 13h18v8H3zM3 13c3-4 6 4 9 0s6 4 9 0M12 3v5M9 8h6"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 minus:'<path d="M5 12h14"/>',
 search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
 close:'<path d="M5 5l14 14M19 5 5 19"/>',
 chevron:'<path d="m9 18 6-6-6-6"/>'
};
const ico=(name,cls='')=>'<svg class="ui-icon '+cls+'" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(iconPaths[name]||iconPaths.about)+'</svg>';
const SHIRONA_BRANCHES={
branch_1:{ru:'Панжаб',uz:'Panjab',tj:'Панҷаб',address:'ул. Ф. Махмудова, 187В, махаллинский сход граждан Юкори Хужасоат',phone:'+998902705424'},
branch_2:{ru:'Корасув',uz:'Qorasuv',tj:'Қорасув',address:'массив Корасув, улица Ифтихор, 2Б',phone:'+998882705424'}};
const branchLabel=id=>SHIRONA_BRANCHES[id]?.[state.lang]||state.branches[id]||id;
const branchMap=id=>'https://yandex.uz/maps/?text='+encodeURIComponent('Shirona '+SHIRONA_BRANCHES[id].address+' Самарканд');
const branchCard=id=>'<div class="shirona-branch"><strong>'+ico('map')+' '+branchLabel(id)+'</strong><p>'+SHIRONA_BRANCHES[id].address+'</p><a href="tel:'+SHIRONA_BRANCHES[id].phone+'">'+ico('phone')+' '+SHIRONA_BRANCHES[id].phone+'</a><a href="'+branchMap(id)+'" target="_blank" rel="noopener noreferrer">'+ti('route')+' '+ico('chevron')+'</a></div>';
const branchSection=()=>'<section class="shirona-branches"><h2>'+({ru:'Наши филиалы',uz:'Filiallarimiz',tj:'Филиалҳои мо'}[state.lang])+'</h2>'+Object.keys(SHIRONA_BRANCHES).map(branchCard).join('')+'</section>';
const YANDEX_ORG=branchMap('branch_1');
const YANDEX_REVIEWS='https://yandex.uz/maps/?text=Shirona%20Cafe%20Bakery%20Samarkand';
const YANDEX_ROUTE=branchMap('branch_1');
const info={
 ru:{about:'О нас',legal:'Для юридических лиц',route:'Построить маршрут',reviews:'Отзывы на Яндекс Картах',location:'Наш адрес на карте',aboutTitle:'Shirona — сладкие моменты каждый день',aboutText:'Добро пожаловать в Shirona! Здесь вы можете выбрать десерты, оформить самовывоз и получать кешбэк с покупок.',legalTitle:'Для юридических лиц',legalText:'Для сотрудничества и корпоративных заказов напишите на нашу электронную почту.',soon:'Информация появится позже',links:'Полезные ссылки',followInstagram:'Подписывайтесь на наш Instagram'},
 uz:{about:'Biz haqimizda',legal:'Yuridik shaxslar uchun',route:'Yo‘nalish qurish',reviews:'Yandex Xaritalardagi sharhlar',location:'Xaritadagi manzilimiz',aboutTitle:'Shirona — har kuni shirin lahzalar',aboutText:'Shironaga xush kelibsiz! Shirinliklarni tanlang, olib ketish uchun buyurtma bering va keshbek oling.',legalTitle:'Yuridik shaxslar uchun',legalText:'Hamkorlik va korporativ buyurtmalar uchun elektron pochtamizga yozing.',soon:'Ma’lumot keyinroq qo‘shiladi',links:'Foydali havolalar',followInstagram:'Instagram sahifamizga obuna bo‘ling'},
 tj:{about:'Дар бораи мо',legal:'Барои шахсони ҳуқуқӣ',route:'Сохтани масир',reviews:'Шарҳҳо дар Харитаҳои Яндекс',location:'Суроғаи мо дар харита',aboutTitle:'Shirona — лаҳзаҳои ширин ҳар рӯз',aboutText:'Ба Shirona хуш омадед! Шириниҳоро интихоб кунед, барои худгирӣ фармоиш диҳед ва кешбэк гиред.',legalTitle:'Барои шахсони ҳуқуқӣ',legalText:'Барои ҳамкорӣ ва фармоишҳои корпоративӣ ба почтаи электронӣ нависед.',soon:'Маълумот баъдтар илова мешавад',links:'Пайвандҳои муфид',followInstagram:'Ба Instagram-и мо обуна шавед'}
};
const ti=k=>info[state.lang]?.[k]||info.ru[k]||k;
const safeExternal=url=>{if(tg?.openLink)tg.openLink(url);else window.open(url,'_blank','noopener,noreferrer')};
const drawer=()=>document.getElementById('drawer');
function setDrawer(open){const d=drawer();d.classList.toggle('open',open);d.setAttribute('aria-hidden',String(!open));document.getElementById('burger').setAttribute('aria-expanded',String(open));}
function renderDrawer(){
 drawer().innerHTML='<div class="drawer-shade" data-close></div><div class="drawer-panel"><div class="drawer-top"><b><span class="shirona-wordmark">Shirona</span><small>CAFÉ & BAKERY</small></b><button class="close-menu" data-close aria-label="Закрыть">×</button></div><button class="drawer-link" data-info="about">'+ico('about')+' '+ti('about')+'</button><button class="drawer-link" data-info="legal">'+ico('legal')+' '+ti('legal')+'</button><div class="drawer-heading">'+ti('links')+'</div><button class="drawer-link" data-external="route">'+ico('route')+' '+ti('route')+'</button><button class="drawer-link" data-external="reviews">'+ico('reviews')+' '+ti('reviews')+'</button><button class="drawer-link instagram-pending" type="button" disabled aria-disabled="true">'+ico('instagram')+' '+ti('followInstagram')+'</button></div>';
 drawer().querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>setDrawer(false));
 drawer().querySelectorAll('[data-info]').forEach(b=>b.onclick=()=>{setDrawer(false);open(b.dataset.info)});
 drawer().querySelectorAll('[data-external]').forEach(b=>b.onclick=()=>{setDrawer(false);safeExternal(({route:YANDEX_ROUTE,reviews:YANDEX_REVIEWS,map:YANDEX_ORG})[b.dataset.external])});
}
const t={
ru:{home:'Главная',menu:'Меню',cart:'Корзина',orders:'Заказы',profile:'Профиль',welcome:'Десерты с любовью',subtitle:'Заказывайте любимые десерты и получайте кэшбек после каждой покупки',bonus:'Кешбэк 5% после получения заказа',categories:'Наши десерты',all:'Всё меню',cakes:'Торты',desserts:'Десерты',pickup:'Только самовывоз',branch:'Выберите филиал',phone:'Телефон',comment:'Комментарий',checkout:'Оформить заказ',total:'Итого',empty:'Пока пусто',status:'Статус',balance:'Доступный кешбэк',history:'История заказов',noorders:'Заказов пока нет',instagram:'Наш Instagram',demo:'Товары и цены появятся после заполнения каталога',search:'Поиск десертов',ingredients:'Состав',weight:'Вес',newItem:'Новинка',popular:'Хит продаж',view:'Подробнее',noMatches:'По вашему запросу ничего не найдено',notready:'Заказы временно отключены до настройки меню и администраторов',saved:'Заказ сохранён',notconnected:'Администратор пока не подключён',error:'Ошибка'},
uz:{home:'Bosh sahifa',menu:'Menyu',cart:'Savat',orders:'Buyurtmalar',profile:'Profil',welcome:'Mehr bilan tayyorlangan shirinliklar',subtitle:'Sevimli shirinliklaringizni olib ketish uchun buyurtma bering',bonus:'Buyurtma olingandan keyin 5% keshbek',categories:'Shirinliklarimiz',all:'Barcha menyu',cakes:'Tortlar',desserts:'Desertlar',pickup:'Faqat olib ketish',branch:'Filialni tanlang',phone:'Telefon',comment:'Izoh',checkout:'Buyurtma berish',total:'Jami',empty:'Hozircha bo‘sh',status:'Holat',balance:'Keshbek balansi',history:'Buyurtmalar tarixi',noorders:'Buyurtmalar yo‘q',instagram:'Instagram sahifamiz',demo:'Mahsulotlar va narxlar katalog to‘ldirilgach paydo bo‘ladi',search:'Shirinliklarni qidirish',ingredients:'Tarkibi',weight:'Vazni',newItem:'Yangilik',popular:'Eng ko‘p sotilgan',view:'Batafsil',noMatches:'Hech narsa topilmadi',notready:'Menyu va administratorlar sozlanmaguncha buyurtmalar o‘chirilgan',saved:'Buyurtma saqlandi',notconnected:'Administrator hali ulanmagan',error:'Xatolik'},
tj:{home:'Асосӣ',menu:'Меню',cart:'Сабад',orders:'Фармоишҳо',profile:'Профил',welcome:'Шириниҳо бо муҳаббат',subtitle:'Шириниҳои дӯстдоштаро барои худгирӣ фармоиш диҳед',bonus:'5% кешбэк баъд аз гирифтани фармоиш',categories:'Шириниҳои мо',all:'Тамоми меню',cakes:'Тортҳо',desserts:'Шириниҳо',pickup:'Танҳо худгирӣ',branch:'Филиалро интихоб кунед',phone:'Телефон',comment:'Шарҳ',checkout:'Фармоиш додан',total:'Ҳамагӣ',empty:'Ҳоло холӣ аст',status:'Ҳолат',balance:'Кешбэки дастрас',history:'Таърихи фармоишҳо',noorders:'Ҳоло фармоиш нест',instagram:'Instagram-и мо',demo:'Маҳсулот ва нархҳо баъд аз пур кардани каталог пайдо мешаванд',search:'Ҷустуҷӯи шириниҳо',ingredients:'Таркиб',weight:'Вазн',newItem:'Нав',popular:'Маҳсулоти машҳур',view:'Муфассал',noMatches:'Чизе ёфт нашуд',notready:'То танзими меню ва маъмурон фармоишҳо ғайрифаъоланд',saved:'Фармоиш сабт шуд',notconnected:'Маъмур ҳоло пайваст нест',error:'Хато'}
};
if(!t[state.lang])state.lang='ru';
const tr=k=>t[state.lang][k]||k;
const money=n=>new Intl.NumberFormat('ru-RU').format(n)+' сум';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','\'':'&#39;'}[c]));
const el=()=>document.getElementById('content');
const motionReduced=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches||false;
let revealObserver=null,cartPulseTimeout=null;
function animateContent(){
 const content=el();content.classList.remove('mc-screen-enter');void content.offsetWidth;content.classList.add('mc-screen-enter');
 if(revealObserver)revealObserver.disconnect();
 const items=content.querySelectorAll('.mc-showcase,.mc-perks,.mc-section-title,.mc-category-card,.product-tile,.section-intro,.card,.empty,.mc-bottom-note,.catalog-search');
 if(motionReduced()||!('IntersectionObserver' in window)){items.forEach(n=>n.classList.add('mc-revealed'));return;}
 revealObserver=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('mc-revealed');revealObserver.unobserve(entry.target);}});},{threshold:.08,rootMargin:'0px 0px 35px 0px'});
 items.forEach((n,i)=>{n.classList.add('mc-reveal');n.style.setProperty('--mc-delay',Math.min(i%5,4)*55+'ms');revealObserver.observe(n);});
}
function animateCartAdd(source){
 const nav=document.querySelector('#nav [data-page="cart"] .nav-icon');
 if(!nav)return;
 const icon=nav.closest('button');icon.classList.remove('mc-cart-bump');void icon.offsetWidth;icon.classList.add('mc-cart-bump');
 if(cartPulseTimeout)clearTimeout(cartPulseTimeout);cartPulseTimeout=setTimeout(()=>icon.classList.remove('mc-cart-bump'),700);
 if(motionReduced()||!source)return;
 const from=source.closest('.product-tile')?.querySelector('.product-picture img,.product-placeholder')||source.closest('.detail-panel')?.querySelector('.detail-photo img,.product-placeholder')||source;
 const a=from.getBoundingClientRect(),b=nav.getBoundingClientRect();
 if(!a.width||!b.width)return;
 const dot=document.createElement('div');dot.className='mc-cart-fly';dot.style.left=(a.left+a.width/2-14)+'px';dot.style.top=(a.top+a.height/2-14)+'px';
 if(from.tagName==='IMG'){dot.style.backgroundImage='url("'+from.currentSrc.replace(/"/g,'%22')+'")';}else dot.innerHTML=ico('cake');
 document.body.appendChild(dot);
 const dx=b.left+b.width/2-(a.left+a.width/2),dy=b.top+b.height/2-(a.top+a.height/2);
 const animation=dot.animate([{transform:'translate3d(0,0,0) scale(1)',opacity:1},{transform:'translate3d('+dx*.5+'px,'+(dy*.45-55)+'px,0) scale(.8)',opacity:.95,offset:.48},{transform:'translate3d('+dx+'px,'+dy+'px,0) scale(.2)',opacity:.2}],{duration:620,easing:'cubic-bezier(.2,.65,.25,1)'});
 animation.onfinish=()=>dot.remove();animation.oncancel=()=>dot.remove();
}

const toast=s=>{const e=document.getElementById('toast');e.textContent=s;e.style.display='block';setTimeout(()=>e.style.display='none',3300);};
const xhr=async(path,data)=>{if(!tg?.initData)throw Error('Telegram auth required');const response=await fetch(api+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({init_data:tg.initData,lang:state.lang,...data})});if(!response.ok)throw Error(await response.text());return response.json();};
const getMenu=async()=>{try{const r=await fetch(api+'/api/menu');if(!r.ok)throw Error();const x=await r.json();state.products=x.products||[];state.ordersEnabled=!!x.orders_enabled;}catch{state.products=[];state.ordersEnabled=false;}};
const profile=async()=>{try{const x=await xhr('/api/profile',{});state.profile=x.user;state.branches={branch_1:'Панжаб',branch_2:'Корасув'};state.instagram=x.instagram||'';state.ordersEnabled=!!x.orders_enabled;}catch{}};
const getOrders=async()=>{try{const x=await xhr('/api/orders',{});state.orders=x.orders||[];}catch{state.orders=[];}};
const qty=id=>state.cart[id]||0;
const cartRows=()=>state.products.filter(p=>qty(p.id));
const cartTotal=()=>cartRows().reduce((sum,p)=>sum+p.price*qty(p.id),0);
const localized=v=>typeof v==='string'?v:(v?.[state.lang]||v?.ru||v?.uz||Object.values(v||{})[0]||'');
const productPhoto=p=>{const url=p.image_url||p.photo_url||p.image||p.photo||'';return typeof url==='string'&&/^(https:\/\/|data:image\/)/i.test(url)?url:'';};
const productCategory=p=>String(p.category_id||p.category||'desserts');
const productBadge=p=>p.is_new||p.new?'newItem':p.is_popular||p.popular||p.is_hit?'popular':'';
const product=p=>{const photo=productPhoto(p),badge=productBadge(p),name=localized(p.name),weight=p.weight||p.weight_g||'',ingredients=localized(p.ingredients||p.composition||'');return '<article class="product-tile"><button class="product-picture" data-detail="'+esc(p.id)+'" aria-label="'+esc(tr('view')+' '+name)+'">'+(photo?'<img loading="lazy" src="'+esc(photo)+'" alt="'+esc(name)+'">':'<span class="product-placeholder">'+ico('cake')+'</span>')+(badge?'<span class="product-badge">'+tr(badge)+'</span>':'')+'</button><div class="product-info"><button class="product-title" data-detail="'+esc(p.id)+'">'+esc(name)+'</button>'+(weight?'<span class="product-weight">'+esc(weight)+(typeof weight==='number'?' г':'')+'</span>':'')+(ingredients?'<p class="product-description">'+esc(ingredients)+'</p>':'')+'<div class="product-bottom"><strong>'+money(p.price)+'</strong><div class="product-actions">'+(qty(p.id)?'<button class="product-step" data-minus="'+esc(p.id)+'" aria-label="-">'+ico('minus')+'</button><b>'+qty(p.id)+'</b>':'')+'<button class="product-step add" data-plus="'+esc(p.id)+'" aria-label="+">'+ico('plus')+'</button></div></div></div></article>';};
const productGrid=items=>'<div class="product-grid">'+items.map(product).join('')+'</div>';
const catalogCategories=()=>[{id:'all',label:tr('all')},...Array.from(new Set(state.products.map(productCategory))).map(id=>({id,label:id==='cakes'?tr('cakes'):id==='desserts'?tr('desserts'):localized(state.products.find(p=>productCategory(p)===id)?.category_name)||id}))];
const menuContent=(term='')=>{const cats=catalogCategories(),q=term.toLocaleLowerCase();const filtered=state.products.filter(p=>(state.category==='all'||productCategory(p)===state.category)&&(!q||(localized(p.name)+' '+localized(p.ingredients||p.composition||'')).toLocaleLowerCase().includes(q)));return '<div class="category-scroller">'+cats.map(c=>'<button class="pill '+(state.category===c.id?'active':'')+'" data-category="'+esc(c.id)+'">'+esc(c.label)+'</button>').join('')+'</div><div id="catalog-results">'+(filtered.length?productGrid(filtered):'<div class="empty">'+tr(state.products.length?'noMatches':'empty')+'</div>')+'</div>';};
const detailModal=p=>{const photo=productPhoto(p),name=localized(p.name),weight=p.weight||p.weight_g||'',ingredients=localized(p.ingredients||p.composition||'');return '<div class="detail-backdrop" data-detail-close><div class="detail-panel" role="dialog" aria-modal="true" aria-label="'+esc(name)+'"><button class="detail-close" data-detail-close aria-label="Close">'+ico('close')+'</button><div class="detail-photo">'+(photo?'<img src="'+esc(photo)+'" alt="'+esc(name)+'">':'<span class="product-placeholder">'+ico('cake')+'</span>')+'</div><div class="detail-body"><h2>'+esc(name)+'</h2>'+(weight?'<p>'+tr('weight')+': '+esc(weight)+(typeof weight==='number'?' г':'')+'</p>':'')+(ingredients?'<p><b>'+tr('ingredients')+':</b> '+esc(ingredients)+'</p>':'')+'<div class="detail-footer"><strong>'+money(p.price)+'</strong><button class="btn" data-plus="'+esc(p.id)+'">'+ico('plus')+' '+tr('cart')+'</button></div></div></div></div>';};
function bindCatalog(){document.querySelectorAll('[data-detail]').forEach(b=>b.onclick=()=>{const p=state.products.find(p=>String(p.id)===b.dataset.detail);if(!p)return;document.getElementById('detail-root').innerHTML=detailModal(p);const modal=document.querySelector('.detail-backdrop');modal.onclick=e=>{if(e.target.closest('[data-detail-close]')&&!e.target.closest('.detail-panel'))modal.remove();else if(e.target.closest('.detail-close'))modal.remove();};modal.querySelector('[data-plus]').onclick=()=>{animateCartAdd(modal.querySelector('[data-plus]'));state.cart[p.id]=Math.min(99,qty(p.id)+1);modal.remove();render();};});}
function navigation(){let pages=['home','menu','cart','orders','profile'];document.getElementById('nav').innerHTML=pages.map(k=>'<button type="button" data-page="'+k+'" class="'+(state.screen===k?'active':'')+'" aria-label="'+tr(k)+'"><span class="nav-icon">'+ico(k)+'</span>'+tr(k)+(k==='cart'&&cartRows().length?' ('+cartRows().reduce((s,p)=>s+qty(p.id),0)+')':'')+'</button>').join('');document.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>open(b.dataset.page));}
function render(){
document.documentElement.lang=state.lang;
document.querySelectorAll('[data-lang]').forEach(b=>b.classList.toggle('chosen',b.dataset.lang===state.lang));
navigation();renderDrawer();
const branchOptions=Object.entries(state.branches).map(([key,val])=>'<option value="'+esc(key)+'" '+(state.branch===key?'selected':'')+'>'+esc(val)+'</option>').join('');
let content='';
if(state.screen==='about')content='<div class="info-hero shirona-info"><span class="shirona-wordmark">Shirona</span><h1>'+ti('aboutTitle')+'</h1><p>'+ti('aboutText')+'</p></div>'+branchSection();
if(state.screen==='legal')content='<div class="info-hero shirona-info"><span class="shirona-wordmark">Shirona</span><h1>'+ti('legalTitle')+'</h1><p>'+ti('legalText')+'</p></div><div class="card"><a class="shirona-email" href="mailto:shironabakery@gmail.com">shironabakery@gmail.com</a></div>';
if(state.screen==='home')content='<div class="mc-home"><section class="mc-showcase"><div class="mc-hero-copy"><span class="mc-eyebrow">SHIRONA · DESSERTS</span><span class="mc-hero-script">Shirona</span><h1>'+(state.lang==='ru'?'Сладкие моменты каждый день':state.lang==='uz'?'Har kuni shirin lahzalar':'Лаҳзаҳои ширин ҳар рӯз')+'</h1><p>'+tr('subtitle')+'</p><button class="mc-hero-button" data-goto="menu">'+tr('all')+' '+ico('chevron')+'</button></div><div class="mc-hero-visual" aria-hidden="true"><div class="mc-hero-photo"></div><span class="mc-photo-ring"></span></div><div class="mc-hero-stamp">5%<small>CASHBACK</small></div></section><div class="mc-perks"><div>'+ico('gift')+' <span>'+tr('bonus')+'</span></div><div>'+ico('map')+' <span>'+tr('pickup')+'</span></div></div><div class="mc-section-title"><div><span class="mc-overline">THE COLLECTION</span><h2>'+tr('categories')+'</h2></div><button data-goto="menu">'+tr('all')+' '+ico('chevron')+'</button></div><div class="mc-category-grid"><button class="mc-category-card mc-cakes" data-goto="menu"><span class="mc-category-image"></span><span class="mc-category-label"><b>'+tr('cakes')+'</b>'+ico('chevron')+'</span></button><button class="mc-category-card mc-desserts" data-goto="menu"><span class="mc-category-image"></span><span class="mc-category-label"><b>'+tr('desserts')+'</b>'+ico('chevron')+'</span></button></div>' +branchSection()+(state.products.length?'<div class="mc-section-title"><div><span class="mc-overline">MADE WITH LOVE</span><h2>'+tr('all')+'</h2></div></div>'+productGrid(state.products.slice(0,4)):'<div class="mc-bottom-note"><span class="brand-symbol">C</span><div><b>SHIRONA DESSERTS</b><p>'+tr('welcome')+'</p></div></div>')+'</div>';
if(state.screen==='menu')content='<div class="section-intro"><div class="section-eyebrow">SHIRONA COLLECTION</div><h1>'+tr('menu')+'</h1>'+(state.products.length?'':'<p class="muted">'+tr('demo')+'</p>')+'</div><div class="catalog-search">'+ico('search')+'<input id="catalog-search" type="search" placeholder="'+tr('search')+'" autocomplete="off"></div>'+menuContent();
if(state.screen==='cart')content='<div class="section-intro"><div class="section-eyebrow">SHIRONA ORDER</div><h1>'+tr('cart')+'</h1></div><p class="pickup-label">'+ico('map')+' '+tr('pickup')+'</p>'+(cartRows().length?productGrid(cartRows()):'<div class="empty">'+tr('empty')+'</div>')+'<div id="selected-branch-details">'+branchCard(state.branch)+'</div><div class="card checkout-card"><div class="row"><b>'+tr('total')+'</b><b>'+money(cartTotal())+'</b></div><label>'+tr('branch')+'</label><select id="branch" class="field">'+branchOptions+'</select><label>'+tr('phone')+'</label><input id="phone" class="field" type="tel" inputmode="tel" placeholder="+998..." value="'+esc(state.profile?.phone||'')+'"><label>'+tr('comment')+'</label><textarea id="comment" class="field" rows="3"></textarea><button class="btn" style="width:100%" id="checkout" '+(!state.ordersEnabled||!cartRows().length?'disabled':'')+'>'+tr('checkout')+'</button><p class="muted">'+(!state.ordersEnabled?tr('notready'):'')+'</p></div>';
if(state.screen==='orders')content='<div class="section-intro"><div class="section-eyebrow">SHIRONA HISTORY</div><h1>'+tr('history')+'</h1></div>'+(state.orders.length?state.orders.map(o=>'<div class="card order-card"><div class="row"><b>#'+o.id+'</b><span>'+esc(o.status)+'</span></div><p>'+esc(branchLabel(o.branch))+'</p><b>'+money(o.total)+'</b></div>').join(''):'<div class="empty">'+tr('noorders')+'</div>');
if(state.screen==='profile')content='<div class="section-intro"><div class="section-eyebrow">SHIRONA CLUB</div><h1>'+tr('profile')+'</h1></div><div class="card"><h2>'+ico('profile')+' '+esc(state.profile?.name||tg?.initDataUnsafe?.user?.first_name||'Telegram')+'</h2><p class="muted">@'+esc(state.profile?.username||tg?.initDataUnsafe?.user?.username||'')+'</p><p>'+ico('gift')+' '+tr('balance')+'</p><h1>'+money(state.profile?.cashback||0)+'</h1><p>'+tr('bonus')+'</p><p>☎ '+esc(state.profile?.phone||'—')+'</p></div>'+(state.instagram?'<a href="'+esc(state.instagram)+'" target="_blank" rel="noopener noreferrer">'+tr('instagram')+'</a>':'');
el().innerHTML=content;
animateContent();
bindCatalog();
document.querySelectorAll('[data-category]').forEach(b=>b.onclick=()=>{state.category=b.dataset.category;const search=document.getElementById('catalog-search');const term=search?.value||'';const wrap=document.querySelector('.category-scroller');const next=document.createElement('div');next.innerHTML=menuContent(term);wrap.replaceWith(next.querySelector('.category-scroller'));document.getElementById('catalog-results').innerHTML=next.querySelector('#catalog-results').innerHTML;bindCatalog();bindQuantity();document.querySelectorAll('[data-category]').forEach(x=>x.onclick=()=>{state.category=x.dataset.category;render();});});
const search=document.getElementById('catalog-search');if(search)search.oninput=()=>{const tmp=document.createElement('div');tmp.innerHTML=menuContent(search.value);document.getElementById('catalog-results').innerHTML=tmp.querySelector('#catalog-results').innerHTML;bindCatalog();bindQuantity();};
function bindQuantity(){document.querySelectorAll('[data-plus]').forEach(b=>b.onclick=()=>{let id=b.dataset.plus;animateCartAdd(b);state.cart[id]=Math.min(99,qty(id)+1);render();});document.querySelectorAll('[data-minus]').forEach(b=>b.onclick=()=>{let id=b.dataset.minus;state.cart[id]=Math.max(0,qty(id)-1);render();});}
document.querySelectorAll('[data-goto]').forEach(b=>b.onclick=()=>open(b.dataset.goto));
bindQuantity();
document.querySelectorAll('[data-external-page]').forEach(b=>b.onclick=()=>safeExternal(({map:YANDEX_ORG,route:YANDEX_ROUTE})[b.dataset.externalPage]));
const select=document.getElementById('branch');if(select)select.onchange=e=>{state.branch=e.target.value;const d=document.getElementById('selected-branch-details');if(d)d.innerHTML=branchCard(state.branch);};
const checkout=document.getElementById('checkout');if(checkout)checkout.onclick=sendOrder;
}
async function open(page){state.screen=page;if(page==='profile')await profile();if(page==='orders')await getOrders();render();}
async function sendOrder(){if(!state.ordersEnabled||!cartRows().length)return;const phone=document.getElementById('phone').value;const comment=document.getElementById('comment').value;const branch=document.getElementById('branch').value;const btn=document.getElementById('checkout');btn.disabled=true;try{const r=await xhr('/api/order',{branch,phone,comment,items:cartRows().map(p=>({id:p.id,qty:qty(p.id)}))});state.cart={};toast(tr('saved')+' #'+r.order_id+(r.admin_notified?'':' — '+tr('notconnected')));await open('orders');}catch(e){toast(tr('error')+': '+e.message);btn.disabled=false;}}
document.getElementById('detail-root')?.addEventListener('click',e=>{if(e.target.classList.contains('detail-backdrop'))e.target.remove();});
document.getElementById('burger').onclick=()=>setDrawer(!drawer().classList.contains('open'));
document.addEventListener('keydown',e=>{if(e.key==='Escape'){setDrawer(false);document.querySelector('.detail-backdrop')?.remove();}});
document.querySelectorAll('[data-lang]').forEach(b=>b.addEventListener('click',()=>{state.lang=b.dataset.lang;localStorage.setItem('shirona_lang',state.lang);render();}));
(async()=>{await getMenu();await profile();render();})();
