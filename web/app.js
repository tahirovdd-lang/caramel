const tg=window.Telegram?.WebApp;
// Keep Telegram Mini App startup compatible with iOS and Android.
// Native fullscreen is intentionally not requested: on some Telegram clients
// it interrupts the WebView and prevents the menu from initializing.
if(tg){
 try{tg.ready();tg.expand();}catch(e){console.warn('Telegram viewport:',e);}
 try{tg.onEvent('viewportChanged',()=>{if(!tg.isExpanded)tg.expand();});}catch(e){}
}

const worksUrl=new URL('works.json?v=20261215',document.currentScript.src).href;
const previewCatalogUrl=new URL('../backend/catalog_seed.json?v=20261215',document.currentScript.src).href;
const api=(window.SHIRONA_API||window.CARAMEL_API||'').replace(/\/$/,'');
const state={screen:'home',lang:localStorage.getItem('shirona_lang')||localStorage.getItem('caramel_lang')||'ru',branch:'branch_1',cart:{},products:[],profile:null,orders:[],instagram:'',branches:{branch_1:'Панжаб',branch_2:'Корасув'},ordersEnabled:false,previewCatalog:false,category:'all',rewards:[],promos:[],admin:false,marketing:false,adminData:null,cashbackPaymentVersion:0,cashbackUse:0,orderSubmitting:false,pendingOrder:null};
const iconPaths={
 coffee:'<path d="M3 8h15v7a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5zM18 9h2a2 2 0 0 1 0 4h-2M2 22h19M7 2v3m4-3v3m4-3v3"/>',
 tea:'<path d="M3 10h15v5a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5zM18 11h2a2 2 0 0 1 0 4h-2M2 22h19M10 10V4h4v4"/><rect x="12" y="7" width="4" height="5" rx="1"/>',
 fresh:'<path d="M5 7h14l-2 14H7L5 7zM4 7h16M13 7l3-5h5M7 13h10"/><circle cx="5" cy="4" r="2"/>',
 samsa:'<path d="M12 3 2 18q10 5 20 0L12 3zM12 7l-7 10m7-10 7 10M9 16h.01m3-2h.01m3 2h.01"/>',
 bichak:'<path d="M3 17Q3 5 12 5t9 12Q12 23 3 17zM5 16q7 3 14 0M7 14l1 1m4-2v2m4-1-1 1"/>',
 bread:'<ellipse cx="12" cy="12" rx="10" ry="8"/><ellipse cx="12" cy="12" rx="5" ry="3"/><path d="M10 12h.01m4 0h.01M12 6v1m0 10v1M4 12h1m14 0h1"/>',
 savory:'<path d="M4 17 12 3l8 14Q12 22 4 17zM5 15q7 5 14 0"/><circle cx="12" cy="9" r="1"/><circle cx="9" cy="14" r="1"/><circle cx="15" cy="14" r="1"/>',
 pastries:'<path d="M3 15a9 9 0 0 1 18 0v3H3zM6 15c0-6 12-6 12 0M9 15c0-3 6-3 6 0"/>',
 croissants:'<path d="M3 17c-1-6 3-12 9-12s10 6 9 12l-5-4-1 6H9l-1-6zM8 13l1-6m7 6-1-6M12 5v14"/>',
 cookies:'<path d="M21 12a9 9 0 1 1-9-9 4 4 0 0 0 5 5 4 4 0 0 0 4 4z"/><path d="M7 10h.01M10 15h.01M15 17h.01M6 15h.01M11 6h.01"/>',
 baklava:'<path d="m12 3 10 7-10 7L2 10zM2 10v5l10 7 10-7v-5M12 17v5M7 7l10 7m0-7L7 14"/>',
 pastry:'<path d="M4 11h16l-2 10H6zM4 11C1 9 5 5 8 6c0-5 8-5 8 0 3-1 7 3 4 5M9 13l1 6m5-6-1 6"/>',
 rolls:'<ellipse cx="7" cy="12" rx="5" ry="8"/><path d="M7 4h10a5 8 0 0 1 0 16H7M8 16c-6-1-5-9 0-8 3 1 3 5 0 5"/>',
 trifles:'<path d="M4 5h16l-3 13H7L4 5zM7 10h10M8 14h8M12 18v4m-4 0h8M9 5c0-4 6-4 6 0"/>',
 desserts:'<path d="M3 18h18M5 18v-2a7 7 0 0 1 14 0v2M8 9a4 4 0 0 1 8 0M12 5V2m0 2 3-2"/>',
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
branch_1:{ru:'Панжаб',uz:'Panjab',tj:'Панҷаб',address:{ru:'ул. Ф. Махмудова, 187В, махаллинский сход граждан Юкори Хужасоат',uz:'F. Mahmudov ko‘chasi, 187V, Yuqori Xo‘jasoat mahalla fuqarolar yig‘ini',tj:'кӯчаи Ф. Маҳмудов, 187В, маҷлиси шаҳрвандони маҳаллаи Юқори Хӯҷасоат'},phone:'+998902705424'},
branch_2:{ru:'Корасув',uz:'Qorasuv',tj:'Қорасув',address:{ru:'массив Корасув, улица Ифтихор, 2Б',uz:'Qorasuv massivi, Iftixor ko‘chasi, 2B',tj:'маҷмааи истиқоматии Қорасув, кӯчаи Ифтихор, 2Б'},phone:'+998882705424'}};
const branchLabel=id=>SHIRONA_BRANCHES[id]?.[state.lang]||state.branches[id]||id;
const branchMap=id=>'https://yandex.uz/maps/?text='+encodeURIComponent('Shirona '+SHIRONA_BRANCHES[id].address.ru+' Самарканд');
const branchCard=id=>'<div class="shirona-branch"><strong>'+ico('map')+' '+branchLabel(id)+'</strong><p>'+esc(localized(SHIRONA_BRANCHES[id].address))+'</p><a href="tel:'+SHIRONA_BRANCHES[id].phone+'">'+ico('phone')+' '+SHIRONA_BRANCHES[id].phone+'</a><a href="'+branchMap(id)+'" target="_blank" rel="noopener noreferrer">'+ti('route')+' '+ico('chevron')+'</a></div>';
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
const telegramUserId=()=>{const direct=Number(tg?.initDataUnsafe?.user?.id||0);if(direct)return direct;try{const raw=new URLSearchParams(tg?.initData||'').get('user');return Number(JSON.parse(raw||'{}').id||0);}catch{return 0;}};
const canManage=()=>Boolean(state.admin||telegramUserId()===6013591658);
const drawer=()=>document.getElementById('drawer');
function setDrawer(open){const d=drawer();d.classList.toggle('open',open);d.setAttribute('aria-hidden',String(!open));document.getElementById('burger').setAttribute('aria-expanded',String(open));}
function renderDrawer(){
 drawer().innerHTML='<div class="drawer-shade" data-close></div><div class="drawer-panel"><div class="drawer-top"><b><span class="shirona-wordmark">Shirona</span><small>'+ui('brand')+'</small></b><button class="close-menu" data-close aria-label="'+ui('close')+'">×</button></div><button class="drawer-link" data-info="about">'+ico('about')+' '+ti('about')+'</button><button class="drawer-link" data-info="legal">'+ico('legal')+' '+ti('legal')+'</button><div class="drawer-heading">'+ti('links')+'</div><button class="drawer-link" data-external="route">'+ico('route')+' '+ti('route')+'</button><button class="drawer-link" data-external="reviews">'+ico('reviews')+' '+ti('reviews')+'</button><button class="drawer-link instagram-pending" type="button" disabled aria-disabled="true">'+ico('instagram')+' '+ti('followInstagram')+'</button></div>';
 if(canManage()){const panel=drawer().querySelector('.drawer-panel');panel.insertAdjacentHTML('beforeend','<button class="drawer-link" data-admin-open>⚙️ '+({ru:'Панель управления',uz:'Boshqaruv paneli',tj:'Панели идоракунӣ'}[state.lang])+'</button>');panel.querySelector('[data-admin-open]').onclick=()=>{setDrawer(false);open('admin')};}
 drawer().querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>setDrawer(false));
 drawer().querySelectorAll('[data-info]').forEach(b=>b.onclick=()=>{setDrawer(false);open(b.dataset.info)});
 drawer().querySelectorAll('[data-external]').forEach(b=>b.onclick=()=>{setDrawer(false);safeExternal(({route:YANDEX_ROUTE,reviews:YANDEX_REVIEWS,map:YANDEX_ORG})[b.dataset.external])});
}
const t={
ru:{home:'Главная',menu:'Меню',cart:'Корзина',orders:'Заказы',profile:'Профиль',welcome:'Десерты с любовью',subtitle:'Заказывайте любимые десерты и получайте кэшбек после каждой покупки',bonus:'Кешбэк 5% после получения заказа',categories:'Категории меню',all:'Всё меню',cakes:'Торты',desserts:'Десерты',pickup:'Только самовывоз',branch:'Выберите филиал',phone:'Телефон',comment:'Комментарий',checkout:'Оформить заказ',total:'Итого',empty:'Пока пусто',status:'Статус',balance:'Доступный кешбэк',history:'История заказов',noorders:'Заказов пока нет',instagram:'Наш Instagram',demo:'Товары и цены появятся после заполнения каталога',search:'Поиск по меню',ingredients:'Состав',weight:'Вес',newItem:'Новинка',popular:'Хит продаж',view:'Подробнее',noMatches:'По вашему запросу ничего не найдено',notready:'Заказы временно отключены до настройки меню и администраторов',saved:'Заказ сохранён',notconnected:'Администратор пока не подключён',error:'Ошибка'},
uz:{home:'Bosh sahifa',menu:'Menyu',cart:'Savat',orders:'Buyurtmalar',profile:'Profil',welcome:'Mehr bilan tayyorlangan shirinliklar',subtitle:'Sevimli shirinliklaringizni olib ketish uchun buyurtma bering',bonus:'Buyurtma olingandan keyin 5% keshbek',categories:'Menyu toifalari',all:'Barcha menyu',cakes:'Tortlar',desserts:'Desertlar',pickup:'Faqat olib ketish',branch:'Filialni tanlang',phone:'Telefon',comment:'Izoh',checkout:'Buyurtma berish',total:'Jami',empty:'Hozircha bo‘sh',status:'Holat',balance:'Keshbek balansi',history:'Buyurtmalar tarixi',noorders:'Buyurtmalar yo‘q',instagram:'Instagram sahifamiz',demo:'Mahsulotlar va narxlar katalog to‘ldirilgach paydo bo‘ladi',search:'Menyudan qidirish',ingredients:'Tarkibi',weight:'Vazni',newItem:'Yangilik',popular:'Eng ko‘p sotilgan',view:'Batafsil',noMatches:'Hech narsa topilmadi',notready:'Menyu va administratorlar sozlanmaguncha buyurtmalar o‘chirilgan',saved:'Buyurtma saqlandi',notconnected:'Administrator hali ulanmagan',error:'Xatolik'},
tj:{home:'Асосӣ',menu:'Меню',cart:'Сабад',orders:'Фармоишҳо',profile:'Профил',welcome:'Шириниҳо бо муҳаббат',subtitle:'Шириниҳои дӯстдоштаро барои худгирӣ фармоиш диҳед',bonus:'5% кешбэк баъд аз гирифтани фармоиш',categories:'Бахшҳои меню',all:'Тамоми меню',cakes:'Тортҳо',desserts:'Шириниҳо',pickup:'Танҳо худгирӣ',branch:'Филиалро интихоб кунед',phone:'Телефон',comment:'Шарҳ',checkout:'Фармоиш додан',total:'Ҳамагӣ',empty:'Ҳоло холӣ аст',status:'Ҳолат',balance:'Кешбэки дастрас',history:'Таърихи фармоишҳо',noorders:'Ҳоло фармоиш нест',instagram:'Instagram-и мо',demo:'Маҳсулот ва нархҳо баъд аз пур кардани каталог пайдо мешаванд',search:'Ҷустуҷӯ дар меню',ingredients:'Таркиб',weight:'Вазн',newItem:'Нав',popular:'Маҳсулоти машҳур',view:'Муфассал',noMatches:'Чизе ёфт нашуд',notready:'То танзими меню ва маъмурон фармоишҳо ғайрифаъоланд',saved:'Фармоиш сабт шуд',notconnected:'Маъмур ҳоло пайваст нест',error:'Хато'}
};
if(!t[state.lang])state.lang='ru';
const tr=k=>t[state.lang][k]||k;
const uiText={"brand":{"ru":"Кафе и пекарня","uz":"Kafe va novvoyxona","tj":"Қаҳвахона ва нонвойхона"},"title":{"ru":"Shirona — десерты","uz":"Shirona — desertlar","tj":"Shirona — шириниҳо"},"openMenu":{"ru":"Открыть меню","uz":"Menyuni ochish","tj":"Кушодани меню"},"close":{"ru":"Закрыть","uz":"Yopish","tj":"Пӯшидан"},"dessertsSub":{"ru":"SHIRONA · ДЕСЕРТЫ","uz":"SHIRONA · DESERTLAR","tj":"SHIRONA · ШИРИНИҲО"},"cashback":{"ru":"КЕШБЭК","uz":"KESHBEK","tj":"КЕШБЭК"},"collection":{"ru":"КОЛЛЕКЦИЯ","uz":"TO‘PLAM","tj":"МАҶМӮА"},"menuSub":{"ru":"КОЛЛЕКЦИЯ SHIRONA","uz":"SHIRONA TO‘PLAMI","tj":"МАҶМӮАИ SHIRONA"},"cakeSub":{"ru":"SHIRONA · ТОРТ НА ЗАКАЗ","uz":"SHIRONA · BUYURTMA TORT","tj":"SHIRONA · ТОРТИ ФАРМОИШӢ"},"cartSub":{"ru":"ЗАКАЗ SHIRONA","uz":"SHIRONA BUYURTMASI","tj":"ФАРМОИШИ SHIRONA"},"historySub":{"ru":"ИСТОРИЯ SHIRONA","uz":"SHIRONA TARIXI","tj":"ТАЪРИХИ SHIRONA"},"club":{"ru":"Клуб Shirona","uz":"Shirona klubi","tj":"Клуби Shirona"},"adminSub":{"ru":"УПРАВЛЕНИЕ SHIRONA","uz":"SHIRONA BOSHQARUVI","tj":"ИДОРАКУНИИ SHIRONA"},"loading":{"ru":"Загрузка…","uz":"Yuklanmoqda…","tj":"Бор шуда истодааст…"},"currency":{"ru":"сум","uz":"so‘m","tj":"сӯм"},"kiloExample":{"ru":"1 кг","uz":"1 kg","tj":"1 кг"},"auth":{"ru":"Откройте приложение из Telegram","uz":"Ilovani Telegram orqali oching","tj":"Барномаро аз Telegram кушоед"},"requestFailed":{"ru":"Не удалось выполнить запрос. Попробуйте ещё раз.","uz":"So‘rov bajarilmadi. Qayta urinib ko‘ring.","tj":"Дархост иҷро нашуд. Аз нав кӯшиш кунед."},"accessDenied":{"ru":"Нет доступа","uz":"Ruxsat yo‘q","tj":"Дастрасӣ нест"},"employee":{"ru":"Сотрудник","uz":"Xodim","tj":"Корманд"}};
const ui=k=>uiText[k]?.[state.lang]||uiText[k]?.ru||k;
const cashbackText={"use":{"ru":"Списать баллы","uz":"Ballarni ishlatish","tj":"Холҳоро истифода бурдан"},"available":{"ru":"Доступно баллов","uz":"Mavjud ballar","tj":"Холҳои дастрас"},"amount":{"ru":"Сколько баллов списать","uz":"Ishlatiladigan ballar","tj":"Миқдори холҳои истифодашаванда"},"max":{"ru":"Использовать максимум","uz":"Maksimal miqdorni ishlatish","tj":"Ҳадди аксарро истифода бурдан"},"clear":{"ru":"Не списывать","uz":"Ballarni ishlatmaslik","tj":"Холҳоро истифода набурдан"},"spent":{"ru":"Оплата баллами","uz":"Ballar bilan to‘lash","tj":"Пардохт бо холҳо"},"payable":{"ru":"К оплате","uz":"To‘lash kerak","tj":"Маблағи пардохт"},"info":{"ru":"1 балл = 1 сум. Баллами можно оплатить часть заказа или всю сумму.","uz":"1 ball = 1 so‘m. Ballar bilan buyurtmaning bir qismini yoki barchasini to‘lash mumkin.","tj":"1 хол = 1 сӯм. Бо холҳо қисми фармоиш ё тамоми маблағро пардохт кардан мумкин аст."},"earnInfo":{"ru":"Новые 5% начисляются после выдачи на сумму, оплаченную деньгами.","uz":"Yangi 5% keshbek buyurtma olingandan so‘ng pul bilan to‘langan summaga hisoblanadi.","tj":"5% кешбэки нав пас аз гирифтани фармоиш аз маблағи бо пул пардохтшуда ҳисоб мешавад."},"addItems":{"ru":"Добавьте товары в корзину, затем спишите баллы.","uz":"Mahsulotlarni savatga qo‘shing, so‘ng ballarni ishlating.","tj":"Маҳсулотро ба сабад илова кунед, баъд холҳоро истифода баред."},"notAvailable":{"ru":"Списание баллов пока недоступно.","uz":"Ballarni ishlatish hozircha mavjud emas.","tj":"Истифодаи холҳо ҳоло дастрас нест."},"noBalance":{"ru":"На балансе пока нет баллов.","uz":"Balansda hozircha ballar yo‘q.","tj":"Ҳоло дар тавозун хол нест."},"earn":{"ru":"Начисление","uz":"Hisoblandi","tj":"Ҳисоб шуд"},"spend":{"ru":"Списание","uz":"Ishlatildi","tj":"Сарф шуд"},"refund":{"ru":"Возврат баллов","uz":"Ballar qaytarildi","tj":"Холҳо баргардонида шуданд"},"adjustment":{"ru":"Корректировка баланса","uz":"Balans tuzatildi","tj":"Танзими тавозун"},"fullyPaid":{"ru":"Полностью баллами","uz":"To‘liq ballar bilan","tj":"Пурра бо холҳо"},"sending":{"ru":"Оформляем заказ…","uz":"Buyurtma rasmiylashtirilmoqda…","tj":"Фармоиш сабт шуда истодааст…"}};
cashbackText.cancelled={ru:'Заказ отменён, баллы возвращены. Попробуйте снова.',uz:'Buyurtma bekor qilindi, ballar qaytarildi. Qayta urinib ko‘ring.',tj:'Фармоиш бекор шуд, холҳо баргардонида шуданд. Аз нав кӯшиш кунед.'};
const cb=k=>cashbackText[k]?.[state.lang]||cashbackText[k]?.ru||k;
const money=n=>new Intl.NumberFormat('ru-RU').format(n)+' '+ui('currency');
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
const apiErrors={"Invalid JSON":{"ru":"Некорректный запрос","uz":"Noto‘g‘ri so‘rov","tj":"Дархости нодуруст"},"Invalid JSON object":{"ru":"Некорректный запрос","uz":"Noto‘g‘ri so‘rov","tj":"Дархости нодуруст"},"Open from Telegram":{"ru":"Откройте приложение из Telegram","uz":"Ilovani Telegram orqali oching","tj":"Барномаро аз Telegram кушоед"},"Выберите филиал":{"ru":"Выберите филиал","uz":"Filialni tanlang","tj":"Филиалро интихоб кунед"},"Укажите телефон":{"ru":"Укажите телефон","uz":"Telefon raqamini kiriting","tj":"Рақами телефонро нишон диҳед"},"Укажите будущую дату до 90 дней":{"ru":"Укажите будущую дату до 90 дней","uz":"Kelgusi 90 kun ichidagi sanani kiriting","tj":"Санаи ояндаро дар давоми 90 рӯз нишон диҳед"},"Укажите вес торта":{"ru":"Укажите вес торта","uz":"Tort vaznini kiriting","tj":"Вазни тортро нишон диҳед"},"Укажите ссылку https:// на фото":{"ru":"Укажите ссылку https:// на фото","uz":"Rasm uchun https:// havolasini kiriting","tj":"Пайванди https:// ба аксро нишон диҳед"},"Администратор недоступен, свяжитесь с филиалом":{"ru":"Администратор недоступен, свяжитесь с филиалом","uz":"Administrator mavjud emas, filial bilan bog‘laning","tj":"Маъмур дастнорас аст, бо филиал тамос гиред"},"Приём заказов пока не открыт":{"ru":"Приём заказов пока не открыт","uz":"Buyurtmalar qabul qilish hali ochilmagan","tj":"Қабули фармоишҳо ҳанӯз оғоз нашудааст"},"Пустая корзина":{"ru":"Пустая корзина","uz":"Savat bo‘sh","tj":"Сабад холӣ аст"},"Invalid item":{"ru":"Некорректный товар","uz":"Noto‘g‘ri mahsulot","tj":"Маҳсулоти нодуруст"},"Invalid quantity":{"ru":"Некорректное количество","uz":"Noto‘g‘ri miqdor","tj":"Миқдори нодуруст"},"Price on request; submit a custom cake request":{"ru":"Цена по запросу. Оформите заявку на торт.","uz":"Narx so‘rov bo‘yicha. Tort uchun so‘rov yuboring.","tj":"Нарх бо дархост. Барои торт дархост фиристед."},"Total too high":{"ru":"Слишком большая сумма заказа","uz":"Buyurtma summasi juda katta","tj":"Маблағи фармоиш хеле зиёд аст"},"Некорректное время самовывоза":{"ru":"Некорректное время самовывоза","uz":"Olib ketish vaqti noto‘g‘ri","tj":"Вақти худгирӣ нодуруст аст"},"Нет доступа":{"ru":"Нет доступа","uz":"Ruxsat yo‘q","tj":"Дастрасӣ нест"},"Проверьте ID, категорию и название":{"ru":"Проверьте ID, категорию и название","uz":"ID, toifa va nomni tekshiring","tj":"ID, категория ва номро санҷед"},"Некорректная цена":{"ru":"Некорректная цена","uz":"Narx noto‘g‘ri","tj":"Нархи нодуруст"},"Фото должно иметь HTTPS ссылку":{"ru":"Фото должно иметь HTTPS ссылку","uz":"Rasm HTTPS havolasiga ega bo‘lishi kerak","tj":"Акс бояд пайванди HTTPS дошта бошад"},"Укажите название":{"ru":"Укажите название","uz":"Nomini kiriting","tj":"Номро нишон диҳед"},"Нет доступа к филиалу":{"ru":"Нет доступа к филиалу","uz":"Filialga ruxsat yo‘q","tj":"Дастрасӣ ба филиал нест"},"Некорректная сумма":{"ru":"Некорректная сумма","uz":"Summa noto‘g‘ri","tj":"Маблағи нодуруст"},"Лимит 1 000 000 сум":{"ru":"Лимит 1 000 000 сум","uz":"Limit 1 000 000 so‘m","tj":"Маҳдудият 1 000 000 сӯм"},"QR истёк или уже использован":{"ru":"QR истёк или уже использован","uz":"QR muddati tugagan yoki ishlatilgan","tj":"Муҳлати QR гузаштааст ё он истифода шудааст"},"Недостаточно бонусов":{"ru":"Недостаточно бонусов","uz":"Bonuslar yetarli emas","tj":"Бонусҳо нокифояанд"},"Введите сообщение":{"ru":"Введите сообщение","uz":"Xabarni kiriting","tj":"Паёмро ворид кунед"},"Заказ не найден":{"ru":"Заказ не найден","uz":"Buyurtma topilmadi","tj":"Фармоиш ёфт нашуд"},"Некорректная сумма списания":{"ru":"Некорректная сумма списания","uz":"Ishlatiladigan ballar miqdori noto‘g‘ri","tj":"Миқдори холҳои сарфшаванда нодуруст аст"},"Цены изменились, обновите корзину":{"ru":"Цены изменились, обновите корзину","uz":"Narxlar o‘zgardi, savatni yangilang","tj":"Нархҳо тағйир ёфтанд, сабадро нав кунед"},"Некорректный идентификатор заказа":{"ru":"Некорректный идентификатор заказа","uz":"Buyurtma ID noto‘g‘ri","tj":"ID-и фармоиш нодуруст аст"}};
const apiError=(message,status)=>apiErrors[message?.trim()]?.[state.lang]||(status===401?ui('auth'):status===403?ui('accessDenied'):ui('requestFailed'));
const xhr=async(path,data)=>{
 if(!tg?.initData)throw Error(ui('auth'));
 let response;
 try{response=await fetch(api+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({init_data:tg.initData,lang:state.lang,...data})});}catch(e){console.warn('Shirona request:',e);throw Error(ui('requestFailed'));}
 if(!response.ok){const message=await response.text();console.warn('Shirona API:',response.status,message);throw Error(apiError(message,response.status));}
 try{return await response.json();}catch(e){console.warn('Shirona response:',e);throw Error(ui('requestFailed'));}
};
const getMenu=async()=>{
 try{const r=await fetch(api+'/api/menu');if(!r.ok)throw Error();const x=await r.json();state.promos=x.promos||[];if(!x.demo){state.products=x.products||[];state.previewCatalog=false;state.ordersEnabled=!!x.orders_enabled;return;}}catch{}
 // Public read-only menu while the hosting service is being updated. Never submit these unverified prices.
 state.previewCatalog=true;state.ordersEnabled=false;
 try{const r=await fetch(previewCatalogUrl);if(!r.ok)throw Error();const items=await r.json();state.products=items.map(x=>({...x,name:{ru:x.name_ru,uz:x.name_uz,tj:x.name_tj},price_on_request:x.id==='shirona_130'&&x.price===0}));}catch{state.products=[];}
};
const profile=async()=>{try{const x=await xhr('/api/profile',{});state.profile=x.user;state.cashbackPaymentVersion=x.cashback_payment_version===1?1:0;state.branches={branch_1:'Панжаб',branch_2:'Корасув'};state.instagram=x.instagram||'';state.ordersEnabled=!!x.orders_enabled&&!state.previewCatalog;state.admin=!!x.admin;renderDrawer();}catch(e){state.cashbackPaymentVersion=0;console.warn('Shirona profile:',e);}};
const getRewards=async()=>{try{const x=await xhr('/api/rewards',{});state.rewards=x.entries||[];}catch{state.rewards=[];}};
const getOrders=async()=>{try{const x=await xhr('/api/orders',{});state.orders=x.orders||[];}catch{state.orders=[];}};
const qty=id=>state.cart[id]||0;
const cartRows=()=>state.products.filter(p=>qty(p.id)&&!p.price_on_request);
const cartTotal=()=>cartRows().reduce((sum,p)=>sum+p.price*qty(p.id),0);
const cashbackBalance=()=>Math.max(0,Math.floor(Number(state.profile?.cashback)||0));
const canSpendCashback=()=>state.cashbackPaymentVersion===1&&!state.previewCatalog&&state.ordersEnabled;
const maxCashback=()=>canSpendCashback()?Math.min(cashbackBalance(),Math.max(0,cartTotal())):0;
const clampCashback=n=>Math.max(0,Math.min(maxCashback(),Math.floor(Number(n)||0)));
const usedCashback=()=>clampCashback(state.cashbackUse);
const payableTotal=()=>Math.max(0,cartTotal()-usedCashback());
function cashbackCheckout(){
 state.cashbackUse=usedCashback();
 const disabled=maxCashback()<=0||state.orderSubmitting;
 return '<div class="cashback-checkout"><div class="row cashback-available"><b>'+ico('gift')+' '+cb('available')+'</b><strong>'+money(cashbackBalance())+'</strong></div><p class="muted">'+cb('info')+'</p><div class="cashback-controls"><label for="cashback-amount">'+cb('amount')+'</label><input id="cashback-amount" class="field" type="number" inputmode="numeric" min="0" step="1" max="'+maxCashback()+'" value="'+state.cashbackUse+'" '+(disabled?'disabled':'')+'><div class="cashback-buttons"><button class="btn alt" type="button" id="cashback-max" '+(disabled?'disabled':'')+'>'+cb('max')+'</button><button class="btn alt" type="button" id="cashback-clear" '+(!state.cashbackUse||state.orderSubmitting?'disabled':'')+'>'+cb('clear')+'</button></div></div><p class="muted">'+(!canSpendCashback()?cb('notAvailable'):!cashbackBalance()?cb('noBalance'):!cartRows().length?cb('addItems'):cb('earnInfo'))+'</p><div class="row cashback-spent"><span>'+cb('spent')+'</span><b id="cashback-spent">'+money(state.cashbackUse)+'</b></div><div class="row cashback-payable"><b>'+cb('payable')+'</b><strong id="cashback-payable">'+money(payableTotal())+'</strong></div></div>';
}
function bindCashback(){
 const input=document.getElementById('cashback-amount');if(!input)return;
 const max=document.getElementById('cashback-max'),clear=document.getElementById('cashback-clear');
 const sync=(n,force=false)=>{state.cashbackUse=clampCashback(n);if(force||Number(n)!==state.cashbackUse)input.value=String(state.cashbackUse);document.getElementById('cashback-spent').textContent=money(state.cashbackUse);document.getElementById('cashback-payable').textContent=money(payableTotal());clear.disabled=!state.cashbackUse||state.orderSubmitting;};
 input.oninput=()=>sync(input.value);input.onblur=()=>sync(input.value,true);
 max.onclick=()=>sync(maxCashback(),true);clear.onclick=()=>sync(0,true);
}
const rewardsHTML=()=>state.rewards.length?state.rewards.map(x=>{const kind=x.kind||'earn';return '<div class="row cashback-history-row"><span>'+esc(cb(kind))+(x.order_id?' · #'+esc(x.order_id):'')+'</span><b class="'+(x.amount<0?'cashback-negative':'')+'">'+(x.amount>0?'+':'')+money(x.amount)+'</b></div>';}).join(''):'<p class="muted">'+tr('empty')+'</p>';
const orderPaymentHTML=o=>Number(o.cashback_used)>0?'<div class="order-cashback"><p>'+cb(o.status==='cancelled'?'refund':'spent')+': <b>'+money(o.cashback_used)+'</b></p>'+(o.status==='cancelled'?'':'<p>'+cb('payable')+': <b>'+money(Math.max(0,o.total-o.cashback_used))+'</b></p>')+'</div>':'';

const localized=v=>typeof v==='string'?v:(v?.[state.lang]||v?.ru||v?.uz||Object.values(v||{})[0]||'');
const productPhoto=p=>{const url=p.image_url||p.photo_url||p.image||p.photo||'';return typeof url==='string'&&/^(https:\/\/|data:image\/)/i.test(url)?url:'';};
const productCategory=p=>String(p.category_id||p.category||'desserts');
const productBadge=p=>p.is_new||p.new?'newItem':p.is_popular||p.popular||p.is_hit?'popular':'';
const product=p=>{const photo=productPhoto(p),badge=productBadge(p),name=localized(p.name),weight=productWeight(p),ingredients=localized(p.ingredients||p.composition||'');return '<article class="product-tile"><button class="product-picture" data-detail="'+esc(p.id)+'" aria-label="'+esc(tr('view')+' '+name)+'">'+pictureFor(p,photo,name)+(badge?'<span class="product-badge">'+tr(badge)+'</span>':'')+'</button><div class="product-info"><button class="product-title" data-detail="'+esc(p.id)+'">'+esc(name)+'</button>'+(weight?'<span class="product-weight">'+esc(weight)+'</span>':'')+(ingredients?'<p class="product-description">'+esc(ingredients)+'</p>':'')+'<div class="product-bottom"><strong>'+priceFor(p)+'</strong><div class="product-actions">'+(p.price_on_request?'<button class="product-step add" data-detail="'+esc(p.id)+'" aria-label="'+esc(requestLabel())+'">'+ico('chevron')+'</button>':(qty(p.id)?'<button class="product-step" data-minus="'+esc(p.id)+'" aria-label="-">'+ico('minus')+'</button><b>'+qty(p.id)+'</b>':'')+'<button class="product-step add" data-plus="'+esc(p.id)+'" aria-label="+">'+ico('plus')+'</button>')+'</div></div></div></article>';};
const productGrid=items=>'<div class="product-grid">'+items.map(product).join('')+'</div>';
const categoryLabels={"coffee": {"ru": "Кофе", "uz": "Qahva", "tj": "Қаҳва"}, "tea": {"ru": "Чай", "uz": "Choy", "tj": "Чой"}, "fresh": {"ru": "Фреши", "uz": "Fresh sharbatlar", "tj": "Шарбатҳои тару тоза"}, "samsa": {"ru": "Самса", "uz": "Somsa", "tj": "Самбӯса"}, "bichak": {"ru": "Бичак", "uz": "Bichak", "tj": "Бичак"}, "bread": {"ru": "Хлеб и фатир", "uz": "Non va patir", "tj": "Нон ва фатир"}, "savory": {"ru": "Сытная выпечка", "uz": "To‘yimli pishiriqlar", "tj": "Пухтаниҳои серғизо"}, "pastries": {"ru": "Сладкая выпечка", "uz": "Shirin pishiriqlar", "tj": "Пухтаниҳои ширин"}, "croissants": {"ru": "Круассаны и дениши", "uz": "Kruassan va denishlar", "tj": "Круассанҳо ва денишҳо"}, "cookies": {"ru": "Печенье", "uz": "Pechenyelar", "tj": "Кулчақандҳо"}, "baklava": {"ru": "Пахлава", "uz": "Paxlava", "tj": "Пахлава"}, "pastry": {"ru": "Пирожные и эклеры", "uz": "Pirojniy va eklerlar", "tj": "Пирожниҳо ва эклерҳо"}, "rolls": {"ru": "Рулеты", "uz": "Ruletlar", "tj": "Рулетҳо"}, "trifles": {"ru": "Трайфлы", "uz": "Trayflar", "tj": "Трайфлҳо"}, "molded_desserts": {"ru": "Корпусные десерты", "uz": "Qobiqli desertlar", "tj": "Десертҳои қабатдор"}, "cakes": {"ru": "Торты", "uz": "Tortlar", "tj": "Тортҳо"}, "desserts": {"ru": "Десерты", "uz": "Desertlar", "tj": "Шириниҳо"}, "drinks": {"ru": "Напитки", "uz": "Ichimliklar", "tj": "Нӯшокиҳо"}, "combos": {"ru": "Комбо-наборы", "uz": "Kombo to‘plamlar", "tj": "Маҷмӯаҳо"}};
const categoryIcon=id=>ico(id==='cakes'?'cake':id==='molded_desserts'?'desserts':id==='drinks'?'coffee':id==='combos'?'gift':id==='all'?'menu':id);
// Homepage gallery: replace the empty image_url values in works.json with real work photos.
const defaultWorks=[{"category":"cakes","title":{"ru":"Торты на заказ","uz":"Buyurtma tortlar","tj":"Тортҳои фармоишӣ"},"image_url":""},{"category":"pastry","title":{"ru":"Пирожные и десерты","uz":"Pirojniy va desertlar","tj":"Пирожниҳо ва шириниҳо"},"image_url":""},{"category":"pastries","title":{"ru":"Праздничная выпечка","uz":"Bayram pishiriqlari","tj":"Пухтаниҳои идона"},"image_url":""}];
let workItems=defaultWorks;
const homeText={
 pickup:{ru:'Самовывоз доступен',uz:'Olib ketish mavjud',tj:'Худгирӣ дастрас аст'},
 delivery:{ru:'Доставка — в разработке',uz:'Yetkazib berish tayyorlanmoqda',tj:'Расондан дар ҳоли таҳия аст'},
 works:{ru:'Наши работы',uz:'Ishlarimiz',tj:'Корҳои мо'},
 worksPending:{ru:'Здесь скоро появятся фотографии наших работ.',uz:'Bu yerda tez orada ishlarimiz suratlari joylanadi.',tj:'Дар ин ҷо ба зудӣ аксҳои корҳои мо ҷойгир мешаванд.'},
 previous:{ru:'Предыдущая работа',uz:'Oldingi ish',tj:'Кори қаблӣ'},
 next:{ru:'Следующая работа',uz:'Keyingi ish',tj:'Кори навбатӣ'},
 slide:{ru:'Работа',uz:'Ish',tj:'Кор'}
};
const ht=k=>localized(homeText[k]);
const workPhoto=w=>{
 if(typeof w.image_url!=='string'||!w.image_url.trim())return '';
 try{const u=new URL(w.image_url,worksUrl);return /^https?:$/.test(u.protocol)?u.href:'';}catch{return '';}
};
async function getWorks(){
 try{const r=await fetch(worksUrl);if(!r.ok)return;const items=await r.json();if(Array.isArray(items)&&items.length&&items.every(w=>w&&w.title&&typeof w.category==='string'))workItems=items;}catch{}
}
function worksSection(){
 const hasPhotos=workItems.some(w=>workPhoto(w));
 const slides=workItems.map(w=>{const name=localized(w.title),photo=workPhoto(w);return '<article class="work-slide"><div class="work-picture">'+categoryIcon(w.category)+(photo?'<img loading="lazy" src="'+esc(photo)+'" alt="'+esc(name)+'" onerror="this.remove()">':'')+'</div><h3>'+esc(name)+'</h3></article>';}).join('');
 const dots=workItems.map((w,i)=>'<button type="button" class="works-dot" data-work-dot="'+i+'" aria-label="'+esc(ht('slide')+' '+(i+1)+': '+localized(w.title))+'" '+(i===0?'aria-current="true"':'')+'></button>').join('');
 return '<section class="mc-works" aria-label="'+esc(ht('works'))+'"><div class="works-heading"><h2>'+ht('works')+'</h2>'+(workItems.length>1?'<div class="works-actions"><button type="button" data-work-prev aria-label="'+esc(ht('previous'))+'" disabled>'+ico('chevron','works-arrow-left')+'</button><button type="button" data-work-next aria-label="'+esc(ht('next'))+'">'+ico('chevron')+'</button></div>':'')+'</div>'+(!hasPhotos?'<p class="works-pending">'+ht('worksPending')+'</p>':'')+'<div class="works-track">'+slides+'</div>'+(workItems.length>1?'<div class="works-dots">'+dots+'</div>':'')+'</section>';
}
function bindWorksCarousel(){
 const section=document.querySelector('.mc-works');if(!section)return;
 const track=section.querySelector('.works-track'),slides=[...track.querySelectorAll('.work-slide')],dots=[...section.querySelectorAll('[data-work-dot]')],prev=section.querySelector('[data-work-prev]'),next=section.querySelector('[data-work-next]');
 let active=0;
 const left=i=>slides[i].getBoundingClientRect().left-track.getBoundingClientRect().left+track.scrollLeft;
 const sync=()=>{let nearest=0;for(let i=1;i<slides.length;i++)if(Math.abs(left(i)-track.scrollLeft)<Math.abs(left(nearest)-track.scrollLeft))nearest=i;active=nearest;dots.forEach((d,i)=>{if(i===active)d.setAttribute('aria-current','true');else d.removeAttribute('aria-current');});if(prev)prev.disabled=active===0;if(next)next.disabled=active===slides.length-1;};
 const go=i=>{const n=Math.max(0,Math.min(slides.length-1,i));active=n;const target=left(n);if(track.scrollTo)track.scrollTo({left:target,behavior:window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});else track.scrollLeft=target;};
 track.addEventListener('scroll',sync,{passive:true});if(prev)prev.onclick=()=>go(active-1);if(next)next.onclick=()=>go(active+1);dots.forEach((d,i)=>d.onclick=()=>go(i));sync();
}
const catalogCategories=()=>[{id:'all',label:tr('all')},...Array.from(new Set(state.products.map(productCategory))).sort((a,b)=>(Object.keys(categoryLabels).indexOf(a)+1||99)-(Object.keys(categoryLabels).indexOf(b)+1||99)).map(id=>({id,label:localized(categoryLabels[id])||localized(state.products.find(p=>productCategory(p)===id)?.category_name)||id}))];
const categoryButton=c=>'<button class="pill catalog-category '+(state.category===c.id?'active':'')+'" data-category="'+esc(c.id)+'" aria-pressed="'+(state.category===c.id)+'">'+categoryIcon(c.id)+'<span>'+esc(c.label)+'</span></button>';
// A catalogue measure is not always a weight. Keep stored data unchanged.
const productMeasure=p=>{
 const raw=p.weight||p.weight_g||'';
 const w=String(raw).trim();
 if(!w)return {value:'',label:''};
 const units={portion:{ru:'порция',uz:'porsiya',tj:'порсия'},piece:{ru:'шт.',uz:'dona',tj:'дона'},slice:{ru:'кусок',uz:'bo‘lak',tj:'пора'},sheet:{ru:'лист',uz:'list',tj:'лист'}};
 const number='[0-9]+(?:[.,][0-9]+)?';
 const match=w.match(new RegExp('^('+number+')\\s*(мл|ml|л|l|литр(?:а|ов)?|liter|litr)$','i'));
 if(match){
  const milli=/^(мл|ml)$/i.test(match[2]);
  return {value:match[1]+' '+(state.lang==='uz'?(milli?'ml':'l'):(milli?'мл':'л')),label:localized({ru:'Объём',uz:'Hajmi',tj:'Ҳаҷм'})};
 }
 const portion=w.match(new RegExp('^(?:('+number+')\\s*)?(?:порци[яи]|порсия|porsiya|portion)$','i'));
 if(portion)return {value:(portion[1]||'1')+' '+localized(units.portion),label:''};
 const piece=w.match(new RegExp('^(?:('+number+')\\s*)?(?:шт\\.?|дона|dona|pcs?)$','i'));
 if(piece)return {value:(piece[1]||'1')+' '+localized(units.piece),label:''};
 const slice=w.match(/^кусок(?:\s*\((.+)\))?$/i);
 if(slice)return {value:'1 '+localized(units.slice)+(slice[1]?' ('+slice[1].replace(' см',state.lang==='uz'?' cm':' см')+')':''),label:''};
 const sheet=w.match(new RegExp('^('+number+')\\s*(?:лист|list)$','i'));
 if(sheet)return {value:sheet[1]+' '+localized(units.sheet),label:''};
 const mass=w.match(new RegExp('^('+number+')\\s*(кг|kg|г|g|гр\\.?)$','i'));
 if(mass||typeof raw==='number'||p.weight_g&&!p.weight&&new RegExp('^'+number+'$').test(w)){
  const kilo=mass&&/^(кг|kg)$/i.test(mass[2]);
  return {value:(mass?mass[1]:w)+' '+(state.lang==='uz'?(kilo?'kg':'g'):(kilo?'кг':'г')),label:tr('weight')};
 }
 // Unknown measurements stay as entered, without claiming that they are grams.
 return {value:w,label:''};
};
const productWeight=p=>productMeasure(p).value;
const productMeasureText=p=>{const m=productMeasure(p);return m.label?m.label+': '+m.value:m.value;};
const requestPrice=()=>localized({ru:'Цена по запросу',uz:'Narxi so‘rov bo‘yicha',tj:'Нарх бо дархост'});
const requestLabel=()=>localized({ru:'Оформить заявку',uz:'So‘rov yuborish',tj:'Ирсоли дархост'});
const priceFor=p=>p.price_on_request?requestPrice():money(p.price);
const pictureFor=(p,photo,name)=>'<span class="product-placeholder">'+categoryIcon(productCategory(p))+'</span>'+(photo?'<img loading="lazy" src="'+esc(photo)+'" alt="'+esc(name)+'" onerror="this.remove()">':'');
const categoryRank=id=>{const i=Object.keys(categoryLabels).indexOf(id);return i<0?999:i;};
const menuContent=(term='')=>{const cats=catalogCategories(),q=term.toLocaleLowerCase();const filtered=state.products.filter(p=>(state.category==='all'||productCategory(p)===state.category)&&(!q||(localized(p.name)+' '+localized(p.ingredients||p.composition||'')).toLocaleLowerCase().includes(q))).sort((a,b)=>categoryRank(productCategory(a))-categoryRank(productCategory(b)));return '<div class="category-scroller">'+cats.map(categoryButton).join('')+'</div><div id="catalog-results">'+(filtered.length?productGrid(filtered):'<div class="empty">'+tr(state.products.length?'noMatches':'empty')+'</div>')+'</div>';};
const detailModal=p=>{const photo=productPhoto(p),name=localized(p.name),weight=productWeight(p),ingredients=localized(p.ingredients||p.composition||'');return '<div class="detail-backdrop" data-detail-close><div class="detail-panel" role="dialog" aria-modal="true" aria-label="'+esc(name)+'"><button class="detail-close" data-detail-close aria-label="'+ui('close')+'">'+ico('close')+'</button><div class="detail-photo">'+pictureFor(p,photo,name)+'</div><div class="detail-body"><h2>'+esc(name)+'</h2>'+(weight?'<p>'+esc(productMeasureText(p))+'</p>':'')+(ingredients?'<p><b>'+tr('ingredients')+':</b> '+esc(ingredients)+'</p>':'')+'<div class="detail-footer"><strong>'+priceFor(p)+'</strong>'+(p.price_on_request?'<button class="btn" data-request-cake>'+requestLabel()+'</button>':'<button class="btn" data-plus="'+esc(p.id)+'">'+ico('plus')+' '+tr('cart')+'</button>')+'</div></div></div></div>';};
function bindCatalog(){document.querySelectorAll('[data-detail]').forEach(b=>b.onclick=()=>{const p=state.products.find(p=>String(p.id)===b.dataset.detail);if(!p)return;document.getElementById('detail-root').innerHTML=detailModal(p);const modal=document.querySelector('.detail-backdrop');modal.onclick=e=>{if(e.target.closest('[data-detail-close]')&&!e.target.closest('.detail-panel'))modal.remove();else if(e.target.closest('.detail-close'))modal.remove();};const request=modal.querySelector('[data-request-cake]');if(request)request.onclick=()=>{modal.remove();open('cake');};const add=modal.querySelector('[data-plus]');if(add)add.onclick=()=>{animateCartAdd(modal.querySelector('[data-plus]'));state.cart[p.id]=Math.min(99,qty(p.id)+1);modal.remove();render();};});}
function navigation(){let pages=['home','menu','cart','orders','profile'];document.getElementById('nav').innerHTML=pages.map(k=>'<button type="button" data-page="'+k+'" class="'+(state.screen===k?'active':'')+'" aria-label="'+tr(k)+'"><span class="nav-icon">'+ico(k)+'</span>'+tr(k)+(k==='cart'&&cartRows().length?' ('+cartRows().reduce((s,p)=>s+qty(p.id),0)+')':'')+'</button>').join('');document.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>open(b.dataset.page));}
function render(){
document.documentElement.lang=state.lang==='tj'?'tg':state.lang;
document.title=ui('title');
const headerBrand=document.querySelector('.brand small');if(headerBrand)headerBrand.textContent=ui('brand');
document.getElementById('burger')?.setAttribute('aria-label',ui('openMenu'));
document.querySelectorAll('[data-lang]').forEach(b=>b.classList.toggle('chosen',b.dataset.lang===state.lang));
navigation();renderDrawer();
const branchOptions=Object.keys(state.branches).map(key=>'<option value="'+esc(key)+'" '+(state.branch===key?'selected':'')+'>'+esc(branchLabel(key))+'</option>').join('');
let content='';
if(state.screen==='about')content='<div class="info-hero shirona-info"><span class="shirona-wordmark">Shirona</span><h1>'+ti('aboutTitle')+'</h1><p>'+ti('aboutText')+'</p></div>'+branchSection();
if(state.screen==='legal')content='<div class="info-hero shirona-info"><span class="shirona-wordmark">Shirona</span><h1>'+ti('legalTitle')+'</h1><p>'+ti('legalText')+'</p></div><div class="card"><a class="shirona-email" href="mailto:shironabakery@gmail.com">shironabakery@gmail.com</a></div>';
if(state.screen==='home')content='<div class="mc-home"><section class="mc-showcase"><div class="mc-hero-copy"><span class="mc-eyebrow">'+ui('dessertsSub')+'</span><span class="mc-hero-script">Shirona</span><h1>'+(state.lang==='ru'?'Сладкие моменты каждый день':state.lang==='uz'?'Har kuni shirin lahzalar':'Лаҳзаҳои ширин ҳар рӯз')+'</h1><p>'+tr('subtitle')+'</p><button class="mc-hero-button" data-goto="menu">'+tr('all')+' '+ico('chevron')+'</button></div><div class="mc-hero-visual" aria-hidden="true"><div class="mc-hero-photo"></div><span class="mc-photo-ring"></span></div><div class="mc-hero-stamp">5%<small>'+ui('cashback')+'</small></div></section><div class="mc-perks"><div>'+ico('gift')+' <span>'+tr('bonus')+'</span></div><div class="mc-fulfillment">'+ico('map')+' <span><b>'+ht('pickup')+'</b><small>'+ht('delivery')+'</small></span></div></div><div class="mc-section-title"><div><span class="mc-overline">'+ui('collection')+'</span><h2>'+tr('categories')+'</h2></div><button data-goto="menu">'+tr('all')+' '+ico('chevron')+'</button></div><div class="mc-category-grid catalog-home-grid">'+catalogCategories().filter(c=>c.id!=='all').map(c=>'<button class="catalog-home-category" data-goto="menu" data-home-category="'+esc(c.id)+'">'+categoryIcon(c.id)+'<span>'+esc(c.label)+'</span></button>').join('')+'</div><div class="card"><h2>🎂 '+({ru:'Торт на заказ',uz:'Buyurtma tort',tj:'Торт барои фармоиш'}[state.lang])+'</h2><p class="muted">'+({ru:'Выберите начинку, вес, дизайн и дату получения.',uz:'Vazn, bezak va sanani tanlang.',tj:'Вазн, ороиш ва санаро интихоб кунед.'}[state.lang])+'</p><button class="btn" data-goto="cake">'+({ru:'Заказать торт',uz:'Tort buyurtma qilish',tj:'Фармоиши торт'}[state.lang])+'</button></div>' +branchSection()+worksSection()+'</div>';
if(state.screen==='admin')content=window.shironaFeatures?.adminHTML()||'<div class="card">'+ui('loading')+'</div>';
if(state.screen==='menu')content='<div class="section-intro"><div class="section-eyebrow">'+ui('menuSub')+'</div><h1>'+tr('menu')+'</h1>'+(state.products.length?'':'<p class="muted">'+tr('demo')+'</p>')+'</div><div class="card"><b>🎂 '+({ru:'Индивидуальные торты',uz:'Maxsus tortlar',tj:'Тортҳои фармоишӣ'}[state.lang])+'</b><p class="muted">'+({ru:'Заявка на изготовление по вашим пожеланиям',uz:'Sizning xohishingiz bo‘yicha',tj:'Мувофиқи хоҳиши шумо'}[state.lang])+'</p><button class="btn" data-goto="cake">'+({ru:'Оформить заявку',uz:'So‘rov yuborish',tj:'Ирсоли дархост'}[state.lang])+'</button></div><div class="catalog-search">'+ico('search')+'<input id="catalog-search" type="search" placeholder="'+tr('search')+'" autocomplete="off"></div>'+menuContent();
if(state.screen==='cake')content='<div class="section-intro"><div class="section-eyebrow">'+ui('cakeSub')+'</div><h1>'+({ru:'Торт на заказ',uz:'Buyurtma tort',tj:'Торт барои фармоиш'}[state.lang])+'</h1></div><div class="card checkout-card"><p class="muted">'+({ru:'Это заявка, не оплаченный заказ. Администратор подтвердит цену и возможность изготовления.',uz:'Bu so‘rov. Narx va tayyorlash imkoniyatini administrator tasdiqlaydi.',tj:'Ин дархост аст. Нарх ва имкони омодасозиро маъмур тасдиқ мекунад.'}[state.lang])+'</p><label>'+tr('branch')+'</label><select id="cake-branch" class="field">'+branchOptions+'</select><label>'+tr('phone')+'</label><input id="cake-phone" type="tel" class="field" placeholder="+998..." value="'+esc(state.profile?.phone||'')+'"><label>'+({ru:'Вес торта',uz:'Tort vazni',tj:'Вазни торт'}[state.lang])+'</label><input id="cake-weight" class="field" maxlength="40" placeholder="'+ui('kiloExample')+'"><label>'+({ru:'Начинка',uz:'Ichki masalliq',tj:'Пуркунанда'}[state.lang])+'</label><input id="cake-filling" class="field" maxlength="150"><label>'+({ru:'Оформление и пожелания',uz:'Bezak va istaklar',tj:'Ороиш ва хоҳишҳо'}[state.lang])+'</label><textarea id="cake-design" class="field" rows="3" maxlength="500"></textarea><label>'+({ru:'Надпись на торте',uz:'Tort ustidagi yozuv',tj:'Навиштаҷот дар торт'}[state.lang])+'</label><input id="cake-inscription" class="field" maxlength="120"><label>'+({ru:'Ссылка на фото-образец (необязательно)',uz:'Namuna rasmi havolasi (ixtiyoriy)',tj:'Пайванд ба акс (ихтиёрӣ)'}[state.lang])+'</label><input id="cake-reference" class="field" type="url" placeholder="https://..."><label>'+({ru:'Дата и время получения',uz:'Olib ketish sanasi va vaqti',tj:'Сана ва вақти гирифтан'}[state.lang])+'</label><input id="cake-date" class="field" type="datetime-local"><button id="cake-submit" class="btn" style="width:100%">'+({ru:'Отправить заявку',uz:'So‘rov yuborish',tj:'Ирсоли дархост'}[state.lang])+'</button></div>';
if(state.screen==='cart')content='<div class="section-intro"><div class="section-eyebrow">'+ui('cartSub')+'</div><h1>'+tr('cart')+'</h1></div><p class="pickup-label">'+ico('map')+' '+tr('pickup')+'</p>'+(cartRows().length?productGrid(cartRows()):'<div class="empty">'+tr('empty')+'</div>')+'<div id="selected-branch-details">'+branchCard(state.branch)+'</div><div class="card checkout-card"><div class="row"><b>'+tr('total')+'</b><b>'+money(cartTotal())+'</b></div>'+cashbackCheckout()+'<label>'+tr('branch')+'</label><select id="branch" class="field">'+branchOptions+'</select><label>'+tr('phone')+'</label><input id="phone" class="field" type="tel" inputmode="tel" placeholder="+998..." value="'+esc(state.profile?.phone||'')+'"><label>'+({ru:'Дата и время самовывоза (необязательно)',uz:'Olib ketish vaqti (ixtiyoriy)',tj:'Вақти гирифтан (ихтиёрӣ)'}[state.lang])+'</label><input id="pickup-at" class="field" type="datetime-local"><label>'+tr('comment')+'</label><textarea id="comment" class="field" rows="3"></textarea><button class="btn" style="width:100%" id="checkout" '+(!state.ordersEnabled||state.previewCatalog||!cartRows().length||state.orderSubmitting?'disabled':'')+'>'+(state.orderSubmitting?cb('sending'):tr('checkout'))+'</button><p class="muted">'+(!state.ordersEnabled||state.previewCatalog?tr('notready'):'')+'</p></div>';
if(state.screen==='orders')content='<div class="section-intro"><div class="section-eyebrow">'+ui('historySub')+'</div><h1>'+tr('history')+'</h1></div>'+(state.orders.length?state.orders.map(o=>'<div class="card order-card"><div class="row"><b>#'+o.id+'</b><span>'+esc(({new:{ru:'Новый',uz:'Yangi',tj:'Нав'},accepted:{ru:'Принят',uz:'Qabul qilindi',tj:'Қабул шуд'},preparing:{ru:'Готовится',uz:'Tayyorlanmoqda',tj:'Омода мешавад'},ready:{ru:'Готов',uz:'Tayyor',tj:'Омода'},completed:{ru:'Выдан',uz:'Berildi',tj:'Супорида шуд'},cancelled:{ru:'Отменён',uz:'Bekor qilingan',tj:'Бекор шуд'}}[o.status]?.[state.lang]||o.status))+'</span></div><p>'+esc(branchLabel(o.branch))+'</p><b>'+money(o.total)+'</b>'+orderPaymentHTML(o)+'</div>').join(''):'<div class="empty">'+tr('noorders')+'</div>');
if(state.screen==='profile')content='<div class="section-intro"><div class="section-eyebrow">'+ui('club')+'</div><h1>'+tr('profile')+'</h1></div><div class="card"><h2>'+ico('profile')+' '+esc(state.profile?.name||tg?.initDataUnsafe?.user?.first_name||'Telegram')+'</h2><p class="muted">@'+esc(state.profile?.username||tg?.initDataUnsafe?.user?.username||'')+'</p><p>'+ico('gift')+' '+tr('balance')+'</p><h1>'+money(cashbackBalance())+'</h1><p>'+tr('bonus')+'</p><p class="muted">'+cb('earnInfo')+'</p><button id="spend-balance" class="btn" type="button" '+(!canSpendCashback()||!cashbackBalance()?'disabled':'')+'>'+ico('gift')+' '+cb('use')+'</button>'+(!canSpendCashback()&&cashbackBalance()?'<p class="muted">'+cb('notAvailable')+'</p>':'')+'<p>☎ '+esc(state.profile?.phone||'—')+'</p></div><div class="card"><h2>'+({ru:'История кешбэка',uz:'Keshbek tarixi',tj:'Таърихи кешбэк'}[state.lang])+'</h2>'+rewardsHTML()+'</div>'+(state.instagram?'<a href="'+esc(state.instagram)+'" target="_blank" rel="noopener noreferrer">'+tr('instagram')+'</a>':'');
if(state.screen==='home'&&state.promos.length)content+='<section class="card"><h2>🎁 '+({ru:'Акции Shirona',uz:'Shirona aksiyalari',tj:'Аксияҳои Shirona'}[state.lang])+'</h2>'+state.promos.map(p=>'<p><b>'+esc(localized(p.title))+'</b><br>'+esc(localized(p.description||''))+'</p>').join('')+'</section>';
if(state.screen==='profile')content+=window.shironaFeatures?.profileHTML()||'';
el().innerHTML=content;
window.shironaFeatures?.bind();
animateContent();
bindCatalog();
bindWorksCarousel();
bindCashback();
const spendButton=document.getElementById('spend-balance');if(spendButton)spendButton.onclick=()=>{if(!cartRows().length){toast(cb('addItems'));open('menu');}else open('cart');};
document.querySelectorAll('[data-category]').forEach(b=>b.onclick=()=>{state.category=b.dataset.category;const search=document.getElementById('catalog-search');const term=search?.value||'';const wrap=document.querySelector('.category-scroller');const next=document.createElement('div');next.innerHTML=menuContent(term);wrap.replaceWith(next.querySelector('.category-scroller'));document.getElementById('catalog-results').innerHTML=next.querySelector('#catalog-results').innerHTML;bindCatalog();bindQuantity();document.querySelectorAll('[data-category]').forEach(x=>x.onclick=()=>{state.category=x.dataset.category;render();});});
const search=document.getElementById('catalog-search');if(search)search.oninput=()=>{const tmp=document.createElement('div');tmp.innerHTML=menuContent(search.value);document.getElementById('catalog-results').innerHTML=tmp.querySelector('#catalog-results').innerHTML;bindCatalog();bindQuantity();};
function bindQuantity(){document.querySelectorAll('[data-plus]').forEach(b=>b.onclick=()=>{let id=b.dataset.plus;animateCartAdd(b);state.cart[id]=Math.min(99,qty(id)+1);render();});document.querySelectorAll('[data-minus]').forEach(b=>b.onclick=()=>{let id=b.dataset.minus;state.cart[id]=Math.max(0,qty(id)-1);render();});}
document.querySelectorAll('[data-goto]').forEach(b=>b.onclick=()=>{if(b.dataset.goto==='menu')state.category=b.dataset.homeCategory||'all';open(b.dataset.goto);});
bindQuantity();
document.querySelectorAll('[data-external-page]').forEach(b=>b.onclick=()=>safeExternal(({map:YANDEX_ORG,route:YANDEX_ROUTE})[b.dataset.externalPage]));
const select=document.getElementById('branch');if(select)select.onchange=e=>{state.branch=e.target.value;const d=document.getElementById('selected-branch-details');if(d)d.innerHTML=branchCard(state.branch);};
const checkout=document.getElementById('checkout');if(checkout)checkout.onclick=sendOrder;
const cakeSubmit=document.getElementById('cake-submit');if(cakeSubmit)cakeSubmit.onclick=sendCakeRequest;
}
async function open(page){state.screen=page;if(page==='admin'&&(canManage()))await window.shironaFeatures?.loadAdmin();if(page==='admin'&&!canManage()){state.screen='home';}if(page==='cart')await profile();if(page==='profile'){await profile();await getRewards();await window.shironaFeatures?.loadProfile();}if(page==='orders')await getOrders();render();}
async function sendCakeRequest(){const b=document.getElementById('cake-submit');b.disabled=true;try{const data={branch:document.getElementById('cake-branch').value,phone:document.getElementById('cake-phone').value,weight:document.getElementById('cake-weight').value,filling:document.getElementById('cake-filling').value,design:document.getElementById('cake-design').value,inscription:document.getElementById('cake-inscription').value,reference_url:document.getElementById('cake-reference').value,pickup_at:document.getElementById('cake-date').value};const x=await xhr('/api/cake-request',data);toast(({ru:'Заявка отправлена #',uz:'So‘rov yuborildi #',tj:'Дархост фиристода шуд #'})[state.lang]+x.request_id);await open('home');}catch(e){toast(tr('error')+': '+e.message);b.disabled=false;}}
function newOrderRequestId(){if(window.crypto?.randomUUID)return window.crypto.randomUUID();if(window.crypto?.getRandomValues)return Array.from(window.crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');return Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)+'-'+Math.random().toString(36).slice(2);}
async function sendOrder(){
 if(state.previewCatalog||!state.ordersEnabled||!cartRows().length||state.orderSubmitting)return;
 const phone=document.getElementById('phone').value,comment=document.getElementById('comment').value,branch=document.getElementById('branch').value,btn=document.getElementById('checkout');
 const data={branch,phone,comment,pickup_at:document.getElementById('pickup-at')?.value||'',items:cartRows().map(p=>({id:p.id,qty:qty(p.id)})),cashback_used:usedCashback(),expected_total:cartTotal()};
 const signature=JSON.stringify(data);
 if(state.pendingOrder?.signature!==signature)state.pendingOrder={signature,id:newOrderRequestId()};
 state.orderSubmitting=true;btn.disabled=true;btn.textContent=cb('sending');
 try{
  const r=await xhr('/api/order',{...data,request_id:state.pendingOrder.id});
  if(typeof r.cashback_balance==='number'&&state.profile)state.profile.cashback=r.cashback_balance;
  if(r.status==='cancelled'){state.pendingOrder=null;state.orderSubmitting=false;toast(cb('cancelled'));if(btn.isConnected){btn.disabled=false;btn.textContent=tr('checkout');}return;}
  state.cart={};state.cashbackUse=0;state.pendingOrder=null;
  const payment=typeof r.payable==='number'?' · '+cb('payable')+': '+money(r.payable):'';
  toast(tr('saved')+' #'+r.order_id+payment+(!r.admin_notified&&!r.duplicate?' — '+tr('notconnected'):''));
  state.orderSubmitting=false;await open('orders');
 }catch(e){state.orderSubmitting=false;toast(tr('error')+': '+e.message);if(btn.isConnected){btn.disabled=false;btn.textContent=tr('checkout');}}
}

document.getElementById('detail-root')?.addEventListener('click',e=>{if(e.target.classList.contains('detail-backdrop'))e.target.remove();});
document.getElementById('burger').onclick=()=>setDrawer(!drawer().classList.contains('open'));
document.addEventListener('keydown',e=>{if(e.key==='Escape'){setDrawer(false);document.querySelector('.detail-backdrop')?.remove();}});
document.querySelectorAll('[data-lang]').forEach(b=>b.addEventListener('click',()=>{state.lang=b.dataset.lang;localStorage.setItem('shirona_lang',state.lang);render();}));
(async()=>{try{render();}catch(e){console.error('Initial Shirona render:',e);}await Promise.allSettled([getMenu(),profile(),getWorks()]);try{render();}catch(e){console.error('Shirona render:',e);}})();



