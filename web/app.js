const tg=window.Telegram?.WebApp;tg?.ready();tg?.expand();
const api=(window.CARAMEL_API||'').replace(/\/$/,'');
const state={screen:'home',lang:localStorage.getItem('caramel_lang')||'ru',branch:'branch_1',cart:{},products:[],profile:null,orders:[],instagram:'',branches:{branch_1:'Филиал №1',branch_2:'Филиал №2'},ordersEnabled:false};
const iconPaths={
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
 chevron:'<path d="m9 18 6-6-6-6"/>'
};
const ico=(name,cls='')=>'<svg class="ui-icon '+cls+'" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(iconPaths[name]||iconPaths.about)+'</svg>';
const YANDEX_ORG='https://yandex.uz/maps/org/caramel/176976315824/?ll=66.925018%2C39.643230&z=16.86';
const YANDEX_REVIEWS='https://yandex.uz/maps/org/caramel/176976315824/reviews/';
const YANDEX_ROUTE='https://yandex.uz/maps/?rtext=~39.643230%2C66.925018&rtt=auto';
const info={
 ru:{about:'О нас',legal:'Для юридических лиц',route:'Построить маршрут',reviews:'Отзывы на Яндекс Картах',location:'Наш адрес на карте',aboutTitle:'Caramel — сладкие моменты каждый день',aboutText:'Добро пожаловать в Caramel! Здесь вы можете выбрать десерты, оформить самовывоз и получать кешбэк с покупок.',legalTitle:'Для юридических лиц',legalText:'Раздел корпоративных заказов готовится. Скоро здесь появятся условия сотрудничества, реквизиты и контакты для организаций.',soon:'Информация появится позже',links:'Полезные ссылки',followInstagram:'Подписывайтесь на наш Instagram'},
 uz:{about:'Biz haqimizda',legal:'Yuridik shaxslar uchun',route:'Yo‘nalish qurish',reviews:'Yandex Xaritalardagi sharhlar',location:'Xaritadagi manzilimiz',aboutTitle:'Caramel — har kuni shirin lahzalar',aboutText:'Caramelga xush kelibsiz! Shirinliklarni tanlang, olib ketish uchun buyurtma bering va keshbek oling.',legalTitle:'Yuridik shaxslar uchun',legalText:'Korporativ buyurtmalar bo‘limi tayyorlanmoqda. Hamkorlik shartlari va tashkilotlar uchun ma’lumotlar keyinroq qo‘shiladi.',soon:'Ma’lumot keyinroq qo‘shiladi',links:'Foydali havolalar',followInstagram:'Instagram sahifamizga obuna bo‘ling'},
 tj:{about:'Дар бораи мо',legal:'Барои шахсони ҳуқуқӣ',route:'Сохтани масир',reviews:'Шарҳҳо дар Харитаҳои Яндекс',location:'Суроғаи мо дар харита',aboutTitle:'Caramel — лаҳзаҳои ширин ҳар рӯз',aboutText:'Ба Caramel хуш омадед! Шириниҳоро интихоб кунед, барои худгирӣ фармоиш диҳед ва кешбэк гиред.',legalTitle:'Барои шахсони ҳуқуқӣ',legalText:'Бахши фармоишҳои корпоративӣ омода мешавад. Шартҳои ҳамкорӣ ва маълумоти ташкилотҳо баъдтар илова мегарданд.',soon:'Маълумот баъдтар илова мешавад',links:'Пайвандҳои муфид',followInstagram:'Ба Instagram-и мо обуна шавед'}
};
const ti=k=>info[state.lang]?.[k]||info.ru[k]||k;
const safeExternal=url=>{if(tg?.openLink)tg.openLink(url);else window.open(url,'_blank','noopener,noreferrer')};
const drawer=()=>document.getElementById('drawer');
function setDrawer(open){const d=drawer();d.classList.toggle('open',open);d.setAttribute('aria-hidden',String(!open));document.getElementById('burger').setAttribute('aria-expanded',String(open));}
function renderDrawer(){
 drawer().innerHTML='<div class="drawer-shade" data-close></div><div class="drawer-panel"><div class="drawer-top"><b><span class="brand-symbol">C</span> CARAMEL</b><button class="close-menu" data-close aria-label="Закрыть">×</button></div><button class="drawer-link" data-info="about">'+ico('about')+' '+ti('about')+'</button><button class="drawer-link" data-info="legal">'+ico('legal')+' '+ti('legal')+'</button><div class="drawer-heading">'+ti('links')+'</div><button class="drawer-link" data-external="route">'+ico('route')+' '+ti('route')+'</button><button class="drawer-link" data-external="reviews">'+ico('reviews')+' '+ti('reviews')+'</button><button class="drawer-link instagram-pending" type="button" disabled aria-disabled="true">'+ico('instagram')+' '+ti('followInstagram')+'</button></div>';
 drawer().querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>setDrawer(false));
 drawer().querySelectorAll('[data-info]').forEach(b=>b.onclick=()=>{setDrawer(false);open(b.dataset.info)});
 drawer().querySelectorAll('[data-external]').forEach(b=>b.onclick=()=>{setDrawer(false);safeExternal(({route:YANDEX_ROUTE,reviews:YANDEX_REVIEWS,map:YANDEX_ORG})[b.dataset.external])});
}
const t={
ru:{home:'Главная',menu:'Меню',cart:'Корзина',orders:'Заказы',profile:'Профиль',welcome:'Десерты с любовью',subtitle:'Заказывайте любимые десерты с самовывозом',bonus:'Кешбэк 5% после получения заказа',categories:'Наши десерты',all:'Всё меню',cakes:'Торты',desserts:'Десерты',pickup:'Только самовывоз',branch:'Выберите филиал',phone:'Телефон',comment:'Комментарий',checkout:'Оформить заказ',total:'Итого',empty:'Пока пусто',status:'Статус',balance:'Доступный кешбэк',history:'История заказов',noorders:'Заказов пока нет',instagram:'Наш Instagram',demo:'Тестовое меню: реальные товары и цены ещё не добавлены',notready:'Заказы временно отключены до настройки меню и администраторов',saved:'Заказ сохранён',notconnected:'Администратор пока не подключён',error:'Ошибка'},
uz:{home:'Bosh sahifa',menu:'Menyu',cart:'Savat',orders:'Buyurtmalar',profile:'Profil',welcome:'Mehr bilan tayyorlangan shirinliklar',subtitle:'Sevimli shirinliklaringizni olib ketish uchun buyurtma bering',bonus:'Buyurtma olingandan keyin 5% keshbek',categories:'Shirinliklarimiz',all:'Barcha menyu',cakes:'Tortlar',desserts:'Desertlar',pickup:'Faqat olib ketish',branch:'Filialni tanlang',phone:'Telefon',comment:'Izoh',checkout:'Buyurtma berish',total:'Jami',empty:'Hozircha bo‘sh',status:'Holat',balance:'Keshbek balansi',history:'Buyurtmalar tarixi',noorders:'Buyurtmalar yo‘q',instagram:'Instagram sahifamiz',demo:'Namuna menyu: haqiqiy mahsulot va narxlar kiritilmagan',notready:'Menyu va administratorlar sozlanmaguncha buyurtmalar o‘chirilgan',saved:'Buyurtma saqlandi',notconnected:'Administrator hali ulanmagan',error:'Xatolik'},
tj:{home:'Асосӣ',menu:'Меню',cart:'Сабад',orders:'Фармоишҳо',profile:'Профил',welcome:'Шириниҳо бо муҳаббат',subtitle:'Шириниҳои дӯстдоштаро барои худгирӣ фармоиш диҳед',bonus:'5% кешбэк баъд аз гирифтани фармоиш',categories:'Шириниҳои мо',all:'Тамоми меню',cakes:'Тортҳо',desserts:'Шириниҳо',pickup:'Танҳо худгирӣ',branch:'Филиалро интихоб кунед',phone:'Телефон',comment:'Шарҳ',checkout:'Фармоиш додан',total:'Ҳамагӣ',empty:'Ҳоло холӣ аст',status:'Ҳолат',balance:'Кешбэки дастрас',history:'Таърихи фармоишҳо',noorders:'Ҳоло фармоиш нест',instagram:'Instagram-и мо',demo:'Менюи намунавӣ: маҳсулот ва нархҳои воқеӣ ҳоло нестанд',notready:'То танзими меню ва маъмурон фармоишҳо ғайрифаъоланд',saved:'Фармоиш сабт шуд',notconnected:'Маъмур ҳоло пайваст нест',error:'Хато'}
};
if(!t[state.lang])state.lang='ru';
const tr=k=>t[state.lang][k]||k;
const money=n=>new Intl.NumberFormat('ru-RU').format(n)+' сум';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','\'':'&#39;'}[c]));
const el=()=>document.getElementById('content');
const toast=s=>{const e=document.getElementById('toast');e.textContent=s;e.style.display='block';setTimeout(()=>e.style.display='none',3300);};
const xhr=async(path,data)=>{if(!tg?.initData)throw Error('Telegram auth required');const response=await fetch(api+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({init_data:tg.initData,lang:state.lang,...data})});if(!response.ok)throw Error(await response.text());return response.json();};
const getMenu=async()=>{try{const r=await fetch(api+'/api/menu');if(!r.ok)throw Error();const x=await r.json();state.products=x.products||[];state.ordersEnabled=!!x.orders_enabled;}catch{state.products=[];state.ordersEnabled=false;}};
const profile=async()=>{try{const x=await xhr('/api/profile',{});state.profile=x.user;state.branches=x.branches||state.branches;state.instagram=x.instagram||'';}catch{}};
const getOrders=async()=>{try{const x=await xhr('/api/orders',{});state.orders=x.orders||[];}catch{state.orders=[];}};
const qty=id=>state.cart[id]||0;
const cartRows=()=>state.products.filter(p=>qty(p.id));
const cartTotal=()=>cartRows().reduce((sum,p)=>sum+p.price*qty(p.id),0);
const product=p=>'<div class="card item product-card"><div class="emoji">'+ico('cake','product-icon')+'</div><div class="details"><b>'+esc(p.name[state.lang]||p.name.ru)+'</b><div class="price">'+money(p.price)+'</div></div><div class="count"><button data-minus="'+esc(p.id)+'">−</button><b>'+qty(p.id)+'</b><button data-plus="'+esc(p.id)+'">+</button></div></div>';
function navigation(){let pages=['home','menu','cart','orders','profile'];document.getElementById('nav').innerHTML=pages.map(k=>'<button type="button" data-page="'+k+'" class="'+(state.screen===k?'active':'')+'" aria-label="'+tr(k)+'"><span class="nav-icon">'+ico(k)+'</span>'+tr(k)+(k==='cart'&&cartRows().length?' ('+cartRows().reduce((s,p)=>s+qty(p.id),0)+')':'')+'</button>').join('');document.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>open(b.dataset.page));}
function render(){
document.documentElement.lang=state.lang;
document.querySelectorAll('[data-lang]').forEach(b=>b.classList.toggle('chosen',b.dataset.lang===state.lang));
navigation();renderDrawer();
const branchOptions=Object.entries(state.branches).map(([key,val])=>'<option value="'+esc(key)+'" '+(state.branch===key?'selected':'')+'>'+esc(val)+'</option>').join('');
let content='';
if(state.screen==='about')content='<div class="info-hero"><span class="info-mark">'+ico("cake") +'</span><h1>'+ti('aboutTitle')+'</h1><p>'+ti('aboutText')+'</p></div><div class="card"><h2>'+ti('location')+'</h2><button class="btn" data-external-page="map">'+ti('location')+'</button> <button class="btn alt" data-external-page="route">'+ti('route')+'</button></div>';
if(state.screen==='legal')content='<div class="info-hero"><span class="info-mark">'+ico("legal") +'</span><h1>'+ti('legalTitle')+'</h1><p>'+ti('legalText')+'</p></div><div class="card"><b>'+ti('soon')+'</b></div>';
if(state.screen==='home')content='<div class="hero"><div class="hero-desserts hero-desserts-left" aria-hidden="true"><span class="dessert-photo dessert-cake"></span><span class="dessert-photo dessert-pastry"></span></div><div class="hero-desserts hero-desserts-right" aria-hidden="true"><span class="dessert-photo dessert-cheesecake"></span><span class="dessert-photo dessert-donut"></span></div><div class="hero-content"><div class="hero-kicker">CARAMEL DESSERTS</div><h1 class="hero-main">'+(state.lang==='ru'?'ЛЮБИМЫЕ ДЕСЕРТЫ':state.lang==='uz'?'SEVIMLI SHIRINLIKLAR':'ШИРИНИҲОИ ДӮСТДОШТА')+'</h1><h2 class="hero-cashback">'+(state.lang==='ru'?'С КЕШБЭКОМ':state.lang==='uz'?'KESHBEK BILAN':'БО КЕШБЭК')+' <span>5%</span></h2></div></div><h2>'+tr('categories')+'</h2><div class="row wrap category-gallery"><button class="pill category-photo category-cakes" data-goto="menu"><span class="category-caption">'+tr('cakes')+'</span></button><button class="pill category-photo category-desserts" data-goto="menu"><span class="category-caption">'+tr('desserts')+'</span></button></div>'+(state.products.length?'<div class="home-products">'+state.products.slice(0,3).map(product).join('')+'</div>':'')+(state.instagram?'<p><a href="'+esc(state.instagram)+'" target="_blank" rel="noopener noreferrer">📸 '+tr('instagram')+'</a></p>':'');
if(state.screen==='menu')content='<div class="section-intro"><div class="section-eyebrow">CARAMEL COLLECTION</div><h1>'+tr('menu')+'</h1><p class="muted">'+tr('demo')+'</p></div>'+state.products.map(product).join('')+(!state.products.length?'<div class="empty">'+tr('empty')+'</div>':'');
if(state.screen==='cart')content='<div class="section-intro"><div class="section-eyebrow">CARAMEL ORDER</div><h1>'+tr('cart')+'</h1></div><p class="pickup-label">'+ico('map')+' '+tr('pickup')+'</p>'+(cartRows().length?cartRows().map(product).join(''):'<div class="empty">'+tr('empty')+'</div>')+'<div class="card checkout-card"><div class="row"><b>'+tr('total')+'</b><b>'+money(cartTotal())+'</b></div><label>'+tr('branch')+'</label><select id="branch" class="field">'+branchOptions+'</select><label>'+tr('phone')+'</label><input id="phone" class="field" type="tel" inputmode="tel" placeholder="+998..." value="'+esc(state.profile?.phone||'')+'"><label>'+tr('comment')+'</label><textarea id="comment" class="field" rows="3"></textarea><button class="btn" style="width:100%" id="checkout" '+(!state.ordersEnabled||!cartRows().length?'disabled':'')+'>'+tr('checkout')+'</button><p class="muted">'+(!state.ordersEnabled?tr('notready'):'')+'</p></div>';
if(state.screen==='orders')content='<div class="section-intro"><div class="section-eyebrow">CARAMEL HISTORY</div><h1>'+tr('history')+'</h1></div>'+(state.orders.length?state.orders.map(o=>'<div class="card order-card"><div class="row"><b>#'+o.id+'</b><span>'+esc(o.status)+'</span></div><p>'+esc(state.branches[o.branch]||o.branch)+'</p><b>'+money(o.total)+'</b></div>').join(''):'<div class="empty">'+tr('noorders')+'</div>');
if(state.screen==='profile')content='<div class="section-intro"><div class="section-eyebrow">CARAMEL CLUB</div><h1>'+tr('profile')+'</h1></div><div class="card"><h2>'+ico('profile')+' '+esc(state.profile?.name||tg?.initDataUnsafe?.user?.first_name||'Telegram')+'</h2><p class="muted">@'+esc(state.profile?.username||tg?.initDataUnsafe?.user?.username||'')+'</p><p>'+ico('gift')+' '+tr('balance')+'</p><h1>'+money(state.profile?.cashback||0)+'</h1><p>'+tr('bonus')+'</p><p>☎ '+esc(state.profile?.phone||'—')+'</p></div>'+(state.instagram?'<a href="'+esc(state.instagram)+'" target="_blank" rel="noopener noreferrer">'+tr('instagram')+'</a>':'');
el().innerHTML=content;
document.querySelectorAll('[data-goto]').forEach(b=>b.onclick=()=>open(b.dataset.goto));
document.querySelectorAll('[data-plus]').forEach(b=>b.onclick=()=>{let id=b.dataset.plus;state.cart[id]=Math.min(99,qty(id)+1);render();});
document.querySelectorAll('[data-minus]').forEach(b=>b.onclick=()=>{let id=b.dataset.minus;state.cart[id]=Math.max(0,qty(id)-1);render();});
document.querySelectorAll('[data-external-page]').forEach(b=>b.onclick=()=>safeExternal(({map:YANDEX_ORG,route:YANDEX_ROUTE})[b.dataset.externalPage]));
const select=document.getElementById('branch');if(select)select.onchange=e=>state.branch=e.target.value;
const checkout=document.getElementById('checkout');if(checkout)checkout.onclick=sendOrder;
}
async function open(page){state.screen=page;if(page==='profile')await profile();if(page==='orders')await getOrders();render();}
async function sendOrder(){if(!state.ordersEnabled||!cartRows().length)return;const phone=document.getElementById('phone').value;const comment=document.getElementById('comment').value;const branch=document.getElementById('branch').value;const btn=document.getElementById('checkout');btn.disabled=true;try{const r=await xhr('/api/order',{branch,phone,comment,items:cartRows().map(p=>({id:p.id,qty:qty(p.id)}))});state.cart={};toast(tr('saved')+' #'+r.order_id+(r.admin_notified?'':' — '+tr('notconnected')));await open('orders');}catch(e){toast(tr('error')+': '+e.message);btn.disabled=false;}}
document.getElementById('burger').onclick=()=>setDrawer(!drawer().classList.contains('open'));
document.addEventListener('keydown',e=>{if(e.key==='Escape')setDrawer(false)});
document.querySelectorAll('[data-lang]').forEach(b=>b.addEventListener('click',()=>{state.lang=b.dataset.lang;localStorage.setItem('caramel_lang',state.lang);render();}));
(async()=>{await getMenu();await profile();render();})();
