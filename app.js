/* Duo V3: one language pair powers every activity. */
(() => {
  'use strict';

  const DATA = window.APP_DATA || [];
  const STORAGE = 'duoV3_local_v1';
  const OLD_KEYS = ['arabicEasyQuizy_v5','arabicEasyQuizy_v4','arabicEasyQuizy_v3'];
  const LANGS = {
    arz: {name:'Египетский арабский', short:'Египетский', voice:'ar-EG'},
    arb: {name:'Арабский фусха', short:'Фусха', voice:'ar-SA'},
    ru: {name:'Русский', short:'Русский', voice:'ru-RU'},
    en: {name:'English', short:'English', voice:'en-GB'},
    tg: {name:'Таджикский', short:'Таджикский', voice:'tg-TJ'},
    uz: {name:'Узбекский', short:'Узбекский', voice:'uz-UZ'}
  };
  const LANGUAGE_ORDER = ['arz','arb','ru','en','tg','uz'];
  const UI_LOCALES = window.APP_LOCALES || {};
  const UI_NAMES = window.APP_LANGUAGE_NAMES || {};

  /* These are explicitly mapped Modern Standard Arabic equivalents, not automatic transliterations. */
  const MSA = {
    0:'أَنَا',1:'أَنْتَ',2:'أَنْتِ',3:'هُوَ',4:'هِيَ',5:'نَحْنُ',6:'أَنْتُمْ',7:'هُمْ',8:'هَذَا',9:'هَذِهِ',10:'هَؤُلَاءِ',
    11:'كُلّ',12:'كُلُّنَا',13:'كُلُّهُ',14:'كُلُّهَا',15:'شَخْص',16:'لَا أَحَد',17:'شَيْء',18:'لَا شَيْءَ',19:'وَاحِد',20:'وَاحِدَة',
    21:'أَرْغَبُ',22:'نَفْسَكَ',23:'نَفْسَكِ',24:'وَحْدِي',25:'مَاذَا',26:'مَنْ',27:'أَيْنَ',28:'مَتَى',29:'لِمَاذَا',30:'كَيْفَ',
    31:'كَمْ',32:'أَيُّ',33:'وَ',34:'أَوْ',35:'فَقَطْ',36:'لِأَنَّ',37:'إِنْ',38:'عِنْدَمَا',39:'بَعْدَ أَنْ',40:'قَبْلَ أَنْ',
    41:'أَيْضًا',42:'هَكَذَا',43:'مِثْلَ',44:'يَعْنِي',45:'رُبَّمَا',46:'بِالتَّأْكِيد',47:'بِالطَّبْعِ',48:'تَقْرِيبًا',49:'مَثَلًا',
    50:'الآنَ',51:'الْيَوْمَ',52:'غَدًا',53:'أَمْسِ',54:'الصَّبَاح',55:'الظُّهْر',56:'الْعَصْر',57:'الْمَغْرِب',58:'فِي اللَّيْل',
    59:'مُبَكِّرًا',60:'مُتَأَخِّر',61:'قَلِيلًا',62:'دَقِيقَة',63:'سَاعَة',64:'يَوْم',65:'أُسْبُوع',66:'شَهْر',67:'سَنَة',
    68:'النَّهَار',69:'اللَّيْل',70:'أَوَّلًا',71:'بَعْدَ ذَلِكَ',72:'قَبْل',73:'بَعْد',74:'لَا يَزَال',75:'مَامَا',76:'بَابَا',
    77:'أُمِّي',78:'أَبِي',79:'أَخِي',80:'أُخْتِي',81:'زَوْجِي',82:'زَوْجَتِي',83:'خَطِيبِي',84:'خَطِيبَتِي',85:'حَبِيبِي',
    86:'حَبِيبَتِي',87:'بِنْت',88:'وَلَد',89:'طِفْل',90:'عَائِلَة',91:'أَهْل',92:'أَقَارِب',93:'صَدِيق',94:'صَدِيقَة',
    95:'نَاس',96:'رَجُل',97:'امْرَأَة',98:'شَيْخ',99:'طَبِيب'
  };
  const MSA_PRON = {
    0:'anā',1:'anta',2:'anti',3:'huwa',4:'hiya',5:'naḥnu',6:'antum',7:'hum',8:'hādhā',9:'hādhihi',10:'hā’ulā’i',
    11:'kull',12:'kullunā',13:'kulluhu',14:'kulluhā',15:'shakhṣ',16:'lā aḥad',17:'shay’',18:'lā shay’a',19:'wāḥid',20:'wāḥida',
    21:'arghabu',22:'nafsaka',23:'nafsaki',24:'waḥdī',25:'mādhā',26:'man',27:'ayna',28:'matā',29:'limādhā',30:'kayfa',
    31:'kam',32:'ayy',33:'wa',34:'aw',35:'faqaṭ',36:'li’anna',37:'in',38:'ʿindamā',39:'baʿda an',40:'qabla an',
    41:'ayḍan',42:'hakadhā',43:'mithla',44:'yaʿnī',45:'rubbamā',46:'bit-ta’kīd',47:'bit-tabʿ',48:'taqrīban',49:'mathalan',
    50:'al-ān',51:'al-yawm',52:'ghadan',53:'ams',54:'aṣ-ṣabāḥ',55:'aẓ-ẓuhr',56:'al-ʿaṣr',57:'al-maghrib',58:'fi-l-layl',
    59:'mubakkiran',60:'muta’akhkhir',61:'qalīlan',62:'daqīqa',63:'sāʿa',64:'yawm',65:'usbūʿ',66:'shahr',67:'sana',
    68:'an-nahār',69:'al-layl',70:'awwal-an',71:'baʿda dhālik',72:'qabl',73:'baʿd',74:'lā yazāl',75:'māmā',76:'bābā',
    77:'ummī',78:'abī',79:'akhī',80:'ukhtī',81:'zawjī',82:'zawjatī',83:'khaṭībī',84:'khaṭībatī',85:'ḥabībī',
    86:'ḥabībatī',87:'bint',88:'walad',89:'ṭifl',90:'ʿā’ila',91:'ahl',92:'aqārib',93:'ṣadīq',94:'ṣadīqa',
    95:'nās',96:'rajul',97:'imra’a',98:'shaykh',99:'ṭabīb'
  };
  const TOPIC_RANGES = [
    [0,49,'Вопросы и базовые слова'],[50,74,'Время'],[75,99,'Семья и люди'],[100,149,'Общение и чувства'],[150,199,'Дом'],
    [200,224,'Повседневные дела'],[225,249,'Здоровье'],[250,274,'Одежда'],[275,299,'Транспорт'],[300,324,'Работа'],
    [325,349,'Описание'],[350,399,'Действия'],[400,449,'Состояния'],[450,499,'Разговор'],[500,549,'Дом и вещи'],
    [550,649,'Еда'],[650,699,'Места'],[700,749,'Движение'],[750,799,'Чувства'],[800,849,'Действия'],
    [850,899,'Дом и глаголы'],[900,949,'Вопросы и короткие фразы'],[950,996,'Повседневное общение']
  ];
  const $ = (s,root=document) => root.querySelector(s);
  const esc = value => String(value == null ? '' : value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const shuffle = array => { const a=array.slice(); for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]} return a };
  const normalizeText = value => String(value||'').toLocaleLowerCase().replace(/[\u064B-\u065F\u0670]/g,'').replace(/[.,;:!?؟،؛()]/g,'').replace(/\s+/g,' ').trim();
  const seededShuffle = (array,seed) => {const a=array.slice();let x=(seed>>>0)||1;const next=()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/4294967296};for(let i=a.length-1;i>0;i--){const j=Math.floor(next()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  function uiText(value){
    let result=String(value==null?'':value);const dictionary=UI_LOCALES[state.settings.uiLang]||{};
    const keys=Object.keys(dictionary).sort((a,b)=>b.length-a.length);
    for(const key of keys)if(key&&result.includes(key))result=result.split(key).join(dictionary[key]);
    return result;
  }
  function localizeDom(root=document.body){
    const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let node;
    while((node=walker.nextNode())){
      const parent=node.parentElement;
      if(!parent||parent.closest('.arabic,.question-main,.question-pron,.option-text,.match-tile,.error-part,.error-prompt,.error-translation,.error-pron,.error-ar,.word-card,.picture-credit'))continue;
      node.nodeValue=uiText(node.nodeValue);
    }
  }
  function applyStaticUi(){
    const lang=state.settings.uiLang;document.documentElement.lang=lang==='arz'||lang==='arb'?'ar':lang;
    document.body.classList.toggle('ui-arabic',lang==='arz'||lang==='arb');
    document.body.classList.toggle('theme-dark',state.settings.theme==='dark');
    document.querySelectorAll('[data-i18n]').forEach(node=>{node.textContent=uiText(node.dataset.i18n)});
    document.querySelectorAll('[data-ui-language]').forEach(button=>{button.classList.toggle('active',button.dataset.uiLanguage===lang);button.title=languageName(button.dataset.uiLanguage);button.setAttribute('aria-label',languageName(button.dataset.uiLanguage))});
    const brandTagline=$('#brandTagline');if(brandTagline)brandTagline.textContent=uiText('Языки для всей семьи');
    const theme=$('#themeToggle');if(theme){theme.textContent=state.settings.theme==='dark'?'☀':'☾';theme.title=uiText(state.settings.theme==='dark'?'Светлая тема':'Тёмная тема')}
    const repeat=$('#audioRepeat');if(repeat){repeat.title=uiText('Повторить произношение');repeat.setAttribute('aria-label',repeat.title)}
    const modal=$('#welcomeOverlay'),name=$('#userNameInput');if(modal&&name){modal.classList.toggle('hide',!!state.userName);name.placeholder=uiText('Ваше имя')}
    const welcomeTitle=$('#welcomeTitle'),welcomeText=$('#welcomeText'),welcomeSubmit=$('#welcomeSubmit');
    if(welcomeTitle)welcomeTitle.textContent=uiText('Как вас зовут?');
    if(welcomeText)welcomeText.textContent=uiText('Имя сохраняется только в этом браузере на этом устройстве.');
    if(welcomeSubmit)welcomeSubmit.textContent=uiText('Сохранить');
    const editName=$('[data-edit-name]');if(editName)editName.textContent=uiText('Изменить имя');
    setConnection();
  }
  const itemById = new Map(DATA.map(item => [item.id,item]));
  let state = loadState();
  let page = 'home';
  let session = null;
  let matchSession = null;
  let lastErrors = [];
  let toastTimer = null;
  let speechBatch = 0;
  let voices = [];

  function normalizeState(saved){
    saved = saved || {};
    saved.items = saved.items || {};
    saved.answered = Number(saved.answered)||0;
    saved.correct = Number(saved.correct)||0;
    saved.matchCorrect = Number(saved.matchCorrect)||0;
    saved.listeningCorrect = Number(saved.listeningCorrect)||0;
    saved.settings = Object.assign({source:'arz',target:'ru',answerStyle:'translation',rate:0.72,uiLang:'ru',theme:'light'},saved.settings||{});
    if(!LANGS[saved.settings.source]) saved.settings.source='arz';
    if(!LANGS[saved.settings.target] || saved.settings.target===saved.settings.source) saved.settings.target=saved.settings.source==='ru'?'arz':'ru';
    if(!UI_LOCALES[saved.settings.uiLang])saved.settings.uiLang='ru';
    if(!['light','dark'].includes(saved.settings.theme))saved.settings.theme='light';
    if(!['translation','picture','both'].includes(saved.settings.answerStyle)) saved.settings.answerStyle='translation';
    return saved;
  }
  function loadState(){
    try{const current=JSON.parse(localStorage.getItem(STORAGE));if(current&&current.items)return normalizeState(current)}catch(_e){}
    for(const key of OLD_KEYS){try{const old=JSON.parse(localStorage.getItem(key));if(old&&old.items){const migrated=normalizeState(old);localStorage.setItem(STORAGE,JSON.stringify(migrated));return migrated}}catch(_e){}}
    return normalizeState({items:{},answered:0,correct:0});
  }
  function save(){try{localStorage.setItem(STORAGE,JSON.stringify(state))}catch(_e){toast('Браузер не смог сохранить прогресс на устройстве')}updateStats()}
  function rec(id){if(!state.items[id])state.items[id]={c:0,w:0,streak:0,learned:false};return state.items[id]}
  function record(id,ok,kind){const r=rec(id);state.answered++;if(ok){state.correct++;r.c++;r.streak++;if(r.streak>=2)r.learned=true;if(kind==='match')state.matchCorrect++;if(kind==='listen')state.listeningCorrect++}else{r.w++;r.streak=0;r.learned=false}save()}
  function learnedCount(){return DATA.reduce((sum,item)=>sum+(rec(item.id).learned?1:0),0)}
  function errorItems(){return DATA.filter(item=>rec(item.id).w>0&&!rec(item.id).learned).sort((a,b)=>(rec(b.id).w-rec(a.id).w)||(rec(a.id).c-rec(b.id).c))}
  function textFor(item,language){if(!item)return '';if(language==='arz')return item.arz||item.w||'';if(language==='arb')return item.arb||MSA[item.id]||'';if(language==='ru')return item.r||'';if(language==='en')return item.e||'';if(language==='tg')return item.tg||'';if(language==='uz')return item.uz||'';return ''}
  function promptText(item){return textFor(item,state.settings.source)}
  function answerText(item){return textFor(item,state.settings.target)}
  function hasPair(item){return !!textFor(item,state.settings.source)&&!!textFor(item,state.settings.target)}
  function pairPool(){return DATA.filter(hasPair)}
  function compatibleErrors(){return errorItems().filter(hasPair)}
  function pairDescription(){return languageName(state.settings.source)+' → '+languageName(state.settings.target)}
  function topicId(item){const range=TOPIC_RANGES.find(r=>item.id>=r[0]&&item.id<=r[1]);return range?range[0]:-1}
  function topicName(item){const range=TOPIC_RANGES.find(r=>item.id>=r[0]&&item.id<=r[1]);return uiText(range?range[2]:'Слова')}
  function pronunciation(item){if(state.settings.source==='arz')return item.id===90?'ʿēla':(item.l||'');if(state.settings.source==='arb')return MSA_PRON[item.id]||item.l||'';return ''}
  function audioTextFor(item,language){if(language==='arz')return item.id===90?'عِيلَة':(item.v||item.arz||item.w);if(language==='arb')return item.arb||MSA[item.id]||textFor(item,language);return textFor(item,language)}
  function audioText(item){return audioTextFor(item,state.settings.source)}
  function langClass(language){return language==='arz'||language==='arb'?'arabic':''}
  function languageName(language){return (UI_NAMES[state.settings.uiLang]||UI_NAMES.ru||{})[language]||LANGS[language].name}
  const IMAGE_STORAGE='duoV3_image_index_v1';
  let imageRecords={};
  try{imageRecords=JSON.parse(localStorage.getItem(IMAGE_STORAGE)||'{}')||{}}catch(_e){}
  function imageTerm(item){
    let value=String(item&&item.imageTerm||item&&item.e||item&&item.r||item&&item.w||'').trim();
    if(value.includes(':'))value=value.split(':').pop().trim();
    value=value.replace(/\([^)]*\)/g,' ').replace(/[?!.,;:]/g,' ').replace(/\s+/g,' ').trim();
    return value.split(' ').slice(0,5).join(' ');
  }
  function imageKey(term){return normalizeText(term).replace(/[^\p{L}\p{N} ]/gu,'').trim()}
  function imageSource(item){return imageKey(imageTerm(item))||String(item&&item.id||'')}
  function artKind(item){
    const h=[item.e,item.r,item.w,item.arb].join(' ').toLowerCase();
    const rules=[
      ['family',/\bfamily\b|семь|عائلة|عيلة/],['home',/\bhome\b|\bhouse\b|дом|بيت/],['phone',/\bphone\b|телефон|موبايل|هاتف/],
      ['transport',/\bcar\b|\bbus\b|\btrain\b|\bplane\b|машин|автобус|поезд|самол[её]т|عربية|قطار/],
      ['book',/\bbook\b|книг|كتاب/],['food',/\bfood\b|\bbread\b|\bcheese\b|\bapple\b|\bmeat\b|\bfish\b|еда|хлеб|сыр|яблок|мяс|рыб|طعام|خبز|جبن|تفاح/],
      ['drink',/\bwater\b|\btea\b|\bcoffee\b|\bmilk\b|вода|чай|кофе|молок|ماء|مياه|شاي|قهوة/],
      ['school',/\bschool\b|\bclass\b|школ|учеб|مدرسة|كتاب/],['medical',/\bdoctor\b|\bhospital\b|врач|больниц|طبيب|مستشفى/],
      ['clothes',/\bclothes\b|\bshirt\b|\bshoe\b|одежд|рубаш|обув|ملابس/],['money',/\bmoney\b|\bcoin\b|\bprice\b|деньг|монет|цена|فلوس|مال/],
      ['clock',/\btime\b|\bclock\b|\bhour\b|время|час|وقت|ساعة/],['place',/\bmarket\b|\bshop\b|\bstore\b|\brestaurant\b|рынок|магазин|ресторан|سوق|مطعم/],
      ['work',/\bwork\b|\bjob\b|работ|должност|شغل|عمل/],['key',/\bkey\b|ключ|مفتاح/],['door',/\bdoor\b|двер|باب/],
      ['bed',/\bbed\b|кроват|سرير/],['window',/\bwindow\b|окно|شباك/],['heart',/\blove\b|\bheart\b|любов|сердц|حب/],
      ['person',/\bmother\b|\bfather\b|\bman\b|\bwoman\b|\bchild\b|мать|отец|мужчин|женщин|реб[её]нок|أم|أب|رجل|امرأة/],
      ['place',/\bcity\b|\bcountry\b|город|страна|مدينة|بلد/]
    ];
    return (rules.find(rule=>rule[1].test(h))||['word',null])[0];
  }
  function artSvg(item){
    const kind=artKind(item);
    const drawings={
      family:'<circle cx="58" cy="53" r="16" fill="#f4c49a"/><circle cx="112" cy="43" r="19" fill="#d89d75"/><circle cx="164" cy="53" r="16" fill="#efba8c"/><path d="M30 138c3-34 11-52 28-52s25 18 28 52M78 143c3-42 13-64 34-64s31 22 34 64M136 138c3-34 11-52 28-52s25 18 28 52" fill="#2f8c5c" stroke="#155b39" stroke-width="5" stroke-linejoin="round"/>',
      home:'<path d="M30 85 110 25l80 60v70H30z" fill="#e8c78d" stroke="#805d34" stroke-width="7"/><path d="m20 86 90-70 90 70" fill="none" stroke="#b84f3d" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><path d="M89 155v-45h42v45M49 94h30v27H49zM145 94h30v27h-30z" fill="#fbf8ed" stroke="#805d34" stroke-width="5"/>',
      phone:'<rect x="67" y="18" width="86" height="142" rx="17" fill="#315f77" stroke="#193e51" stroke-width="7"/><rect x="76" y="34" width="68" height="106" rx="6" fill="#d8f1ed"/><circle cx="110" cy="151" r="4" fill="#fff"/><path d="M91 75h36M91 91h26M91 107h32" stroke="#418f80" stroke-width="7" stroke-linecap="round"/>',
      transport:'<path d="M39 115 54 72q5-14 20-14h64q13 0 20 14l14 43" fill="#3c91b3" stroke="#245d78" stroke-width="7"/><path d="M32 112h146v30H32z" rx="9" fill="#e96e4b" stroke="#9e452f" stroke-width="7"/><circle cx="64" cy="145" r="13" fill="#343b3d"/><circle cx="149" cy="145" r="13" fill="#343b3d"/><path d="M68 78h74l14 31H55z" fill="#d6f0f4" stroke="#245d78" stroke-width="5"/>',
      book:'<path d="M28 43q41-15 82 6v104q-42-22-82-7zM192 43q-41-15-82 6v104q42-22 82-7z" fill="#f8e8a6" stroke="#7f6130" stroke-width="7"/><path d="M109 52v102M47 65q20-5 43 3M47 84q20-5 43 3M47 103q20-5 43 3M127 65q20-5 43 3M127 84q20-5 43 3M127 103q20-5 43 3" stroke="#a98750" stroke-width="5" stroke-linecap="round"/>',
      food:'<path d="M44 87q66 62 132 0" fill="#e96c49" stroke="#a4442e" stroke-width="7"/><path d="M43 86h134" stroke="#805d34" stroke-width="8" stroke-linecap="round"/><circle cx="79" cy="71" r="24" fill="#efc84e"/><circle cx="121" cy="65" r="26" fill="#72ad60"/><circle cx="151" cy="76" r="20" fill="#d95c50"/><path d="M79 47q0-20 17-21M121 39q7-17 23-12M151 56q3-13 15-14" stroke="#537a44" stroke-width="6" stroke-linecap="round"/>',
      drink:'<path d="M69 50h82l-8 98H78z" fill="#bde7e4" stroke="#427f7c" stroke-width="7"/><path d="M74 91h74l-5 54H79z" fill="#55b7b6"/><path d="M151 68q40 0 24 42h-27" fill="none" stroke="#427f7c" stroke-width="8"/><path d="M110 33c-18 23 18 25 0 46" fill="none" stroke="#74a975" stroke-width="6" stroke-linecap="round"/>',
      school:'<path d="M28 67 110 25l82 42v95H28z" fill="#f2d88d" stroke="#77613a" stroke-width="7"/><path d="M25 70h170M79 161v-45h62v45M46 87h23v24H46zM151 87h23v24h-23z" fill="#fff8dc" stroke="#77613a" stroke-width="5"/><path d="M110 21v-13M110 8h35l-12 12h-23" fill="#d95b4c" stroke="#94423b" stroke-width="5"/>',
      medical:'<rect x="39" y="38" width="142" height="119" rx="16" fill="#fff" stroke="#629d7d" stroke-width="7"/><path d="M94 61h32v27h27v32h-27v27H94v-27H67V88h27z" fill="#d95450"/>',
      clothes:'<path d="m72 37 22 15q16 8 32 0l22-15 35 26-21 31-18-11v76H66V83L48 94 27 63z" fill="#5da3c2" stroke="#316a84" stroke-width="7" stroke-linejoin="round"/><path d="M94 52q16 17 32 0" fill="none" stroke="#fff" stroke-width="6"/>',
      money:'<ellipse cx="110" cy="128" rx="65" ry="24" fill="#e5b64e" stroke="#98732e" stroke-width="7"/><path d="M45 103v25q5 23 65 24 60-1 65-24v-25" fill="#edca72" stroke="#98732e" stroke-width="7"/><ellipse cx="110" cy="101" rx="65" ry="24" fill="#f4d783" stroke="#98732e" stroke-width="7"/><circle cx="110" cy="100" r="12" fill="#d59a38"/><path d="M55 66h110" stroke="#597b55" stroke-width="8" stroke-linecap="round"/>',
      clock:'<circle cx="110" cy="92" r="65" fill="#fff7dc" stroke="#627f6c" stroke-width="8"/><path d="M110 45v49l34 18" fill="none" stroke="#b74f41" stroke-width="8" stroke-linecap="round"/><path d="M110 19v10M183 92h-10M110 165v-10M37 92h10" stroke="#627f6c" stroke-width="6" stroke-linecap="round"/>',
      place:'<path d="M110 161s-58-58-58-95a58 58 0 1 1 116 0c0 37-58 95-58 95" fill="#e36b53" stroke="#a34033" stroke-width="7"/><circle cx="110" cy="65" r="21" fill="#fff5dc"/><path d="M33 158h154" stroke="#6b8d63" stroke-width="9" stroke-linecap="round"/>',
      work:'<rect x="31" y="58" width="158" height="97" rx="13" fill="#4d8fb0" stroke="#315f77" stroke-width="7"/><path d="M77 58V39q0-12 13-12h40q13 0 13 12v19M31 96h158M91 91h38v17H91z" fill="#d9edf0" stroke="#315f77" stroke-width="7"/>',
      key:'<circle cx="75" cy="85" r="37" fill="#e8bd58" stroke="#9b752c" stroke-width="8"/><circle cx="75" cy="85" r="14" fill="#f9f0d3"/><path d="M107 85h76v18h-21v20h-20v-20h-35" fill="#e8bd58" stroke="#9b752c" stroke-width="8" stroke-linejoin="round"/>',
      door:'<rect x="56" y="24" width="109" height="142" rx="5" fill="#bd8050" stroke="#744b32" stroke-width="8"/><path d="M78 46h66v120H78z" fill="#d9a36b" stroke="#744b32" stroke-width="6"/><circle cx="132" cy="104" r="6" fill="#f4d477"/>',
      bed:'<path d="M34 125V70M34 116h151v42M45 84h53q18 0 18 20v12H45z" fill="#80b6c5" stroke="#466d78" stroke-width="7"/><path d="M34 125h151M51 158v12M170 158v12" stroke="#735739" stroke-width="8" stroke-linecap="round"/>',
      window:'<rect x="39" y="30" width="142" height="130" rx="6" fill="#c9eaf0" stroke="#795b3d" stroke-width="9"/><path d="M110 34v122M43 95h134" stroke="#795b3d" stroke-width="8"/><path d="M55 45h42v39H55zM123 45h42v39h-42z" fill="#eaf8f8"/>',
      heart:'<path d="M110 153 47 94C5 48 68 14 110 59c42-45 105-11 63 35z" fill="#e76b63" stroke="#a33e43" stroke-width="8"/><path d="M49 142h122" stroke="#63966a" stroke-width="8" stroke-linecap="round"/>',
      person:'<circle cx="110" cy="58" r="31" fill="#eec49b"/><path d="M49 159c3-46 25-70 61-70s58 24 61 70" fill="#4f9a68" stroke="#2e6945" stroke-width="8"/><path d="M82 56q28 15 56 0" fill="none" stroke="#8b5840" stroke-width="5" stroke-linecap="round"/>',
      word:'<path d="M47 34h126v126H47z" rx="12" fill="#eff4e9" stroke="#6f9076" stroke-width="7"/><path d="M70 69h80M70 94h59M70 119h72" stroke="#438456" stroke-width="8" stroke-linecap="round"/><circle cx="161" cy="45" r="17" fill="#edc354" stroke="#9c7728" stroke-width="5"/>'
    };
    return '<svg class="local-art" viewBox="0 0 220 190" role="img" aria-label="'+esc(imageTerm(item))+'"><rect x="0" y="0" width="220" height="190" rx="18" fill="#f3f7ef"/>'+drawings[kind]+'</svg>';
  }
  function iconFor(item){
    const term=imageTerm(item);
    return '<span class="picture-frame" data-picture-id="'+item.id+'" data-image-term="'+esc(term)+'">'+artSvg(item)+'<img class="photo-img" alt="'+esc(term)+'" loading="lazy" decoding="async"></span>';
  }
  function metaText(value){const doc=new DOMParser().parseFromString(String(value||''),'text/html');return (doc.body.textContent||'').replace(/\s+/g,' ').trim()}
  async function findImage(term){
    const key=imageKey(term);if(!key)return null;if(Object.prototype.hasOwnProperty.call(imageRecords,key))return imageRecords[key]||null;
    if(!navigator.onLine)return null;
    try{
      const query=new URLSearchParams({action:'query',format:'json',origin:'*',generator:'search',gsrsearch:key+' photo',gsrnamespace:'6',gsrlimit:'8',gsrsort:'popular',prop:'imageinfo',iiprop:'url|extmetadata',iiurlwidth:'480'});
      const response=await fetch('https://commons.wikimedia.org/w/api.php?'+query.toString());if(!response.ok)throw new Error('Image search failed');
      const json=await response.json(),pages=Object.values(json.query&&json.query.pages||{});
      const reject=/logo|icon|flag|map|diagram|screenshot|poster|banner|coat of arms/i;
      const page=pages.find(p=>p.imageinfo&&p.imageinfo[0]&&p.imageinfo[0].thumburl&&!reject.test(p.title||''))||pages.find(p=>p.imageinfo&&p.imageinfo[0]&&p.imageinfo[0].thumburl);
      if(!page){imageRecords[key]=false;saveImageRecords();return null}
      const info=page.imageinfo[0],meta=info.extmetadata||{};
      const record={url:info.thumburl,title:page.title||key,source:info.descriptionurl||'',artist:metaText(meta.Artist&&meta.Artist.value),license:metaText(meta.LicenseShortName&&meta.LicenseShortName.value)};
      imageRecords[key]=record;saveImageRecords();return record;
    }catch(_e){return null}
  }
  function saveImageRecords(){try{localStorage.setItem(IMAGE_STORAGE,JSON.stringify(imageRecords))}catch(_e){}}
  async function hydrateImages(root=document){
    const frames=[...root.querySelectorAll('.picture-frame[data-picture-id]')];
    for(const frame of frames){
      if(frame.dataset.hydrated==='1')continue;frame.dataset.hydrated='1';
      const term=frame.dataset.imageTerm||'',item=itemById.get(Number(frame.dataset.pictureId));const record=await findImage(term);
      if(!record||!frame.isConnected)continue;
      const img=frame.querySelector('.photo-img');if(!img)continue;
      try{const response=await fetch(record.url,{mode:'cors'});if(!response.ok)continue}catch(_e){continue}
      img.src=record.url;img.onload=()=>frame.classList.add('has-photo');
      const credit=(frame.parentElement&&frame.parentElement.querySelector('[data-image-credit-id="'+Number(frame.dataset.pictureId)+'"]'))||root.querySelector('[data-image-credit-id="'+Number(frame.dataset.pictureId)+'"]');
      if(credit&&record.source){credit.href=record.source;credit.textContent=[record.title.replace(/^File:/,''),record.artist,record.license].filter(Boolean).join(' · ');credit.classList.remove('hide')}
    }
  }
  async function downloadPairImages(){
    const terms=Array.from(new Set(pairPool().map(imageTerm).filter(Boolean))),status=$('#offlineImagesStatus'),progress=$('#offlineImagesProgress');
    if(!terms.length){toast('Для этой пары нет картинок для загрузки');return}
    if(!navigator.onLine){toast('Для загрузки фотографий нужно подключение к интернету');return}
    let done=0,photos=0,index=0;const concurrency=4;
    if(status)status.textContent=uiText('Подготовка картинок для офлайн-доступа')+' 0 / '+terms.length;
    const bar=progress&&progress.querySelector('i');
    const worker=async()=>{while(index<terms.length){const term=terms[index++];const record=await findImage(term);if(record&&record.url){try{const response=await fetch(record.url);if(response.ok)photos++}catch(_e){}}done++;if(status)status.textContent=uiText('Подготовка картинок для офлайн-доступа')+' '+done+' / '+terms.length;if(bar)bar.style.width=Math.round(done/terms.length*100)+'%'}};
    await Promise.all(Array.from({length:concurrency},worker));
    toast(uiText('Готово для офлайн-доступа')+': '+photos+' / '+terms.length);
  }
  function availableItems(){return pairPool().length}

  function showToast(message){const node=$('#toast');if(!node)return;node.textContent=uiText(message);node.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>node.classList.remove('show'),2600)}
  function toast(message){showToast(message)}
  function setConnection(){const node=$('#connectionState');if(!node)return;const online=navigator.onLine;node.classList.toggle('online',online);node.innerHTML='<i></i> '+uiText(online?'онлайн':'офлайн')}
  function updateStats(){
    const total=state.answered?Math.round(state.correct/state.answered*100):0;
    const note=$('#pairNote');if(note){const pool=availableItems();note.textContent=uiText('Доступно в выбранной паре')+': '+pool+' · '+uiText('произносится только язык слева')+'. '+(state.settings.answerStyle==='picture'?uiText('Ответы показаны картинками.'):state.settings.answerStyle==='both'?uiText('Ответы показаны картинкой и переводом.'):uiText('Ответы показаны переводом.'))}
    const rate=$('#rateLabel');if(rate)rate.textContent=Number(state.settings.rate).toFixed(2).replace('.',',')+'×';
    localizeDom();
  }
  function fillControls(){
    const from=$('#sourceLanguage'),to=$('#targetLanguage');
    from.innerHTML=LANGUAGE_ORDER.map(code=>'<option value="'+code+'">'+esc(languageName(code))+'</option>').join('');
    to.innerHTML=LANGUAGE_ORDER.map(code=>'<option value="'+code+'">'+esc(languageName(code))+'</option>').join('');
    const style=$('#answerStyle');style.options[0].text=uiText('Перевод');style.options[1].text=uiText('Картинки');style.options[2].text=uiText('Перевод + картинка');
    from.value=state.settings.source;to.value=state.settings.target;style.value=state.settings.answerStyle;$('#speechRate').value=String(state.settings.rate);applyStaticUi();updateStats();
  }
  function setPage(next){page=next;render();document.querySelectorAll('#bottomNav button').forEach(button=>button.classList.toggle('active',button.dataset.page===navTarget(next)));window.scrollTo({top:0,behavior:'smooth'})}
  function navTarget(current){if(current==='session')return session&&session.kind==='dict'?'dictSetup':'quizSetup';if(current==='quiz'||current==='listenSetup'||current==='listen')return 'quizSetup';if(current==='dict')return 'dictSetup';if(current==='match')return 'matchSetup';if(current==='errors'||current==='stats')return 'more';return current}
  function baseHome(){
    const learned=learnedCount(),errors=errorItems().length,acc=state.answered?Math.round(state.correct/state.answered*100):0,pool=availableItems();
    return '<section class="home-hero"><h1>Изучайте слова в своём темпе</h1><p>'+esc(pairDescription())+' · автоматически слушайте фразу, выбирайте перевод или картинку.</p>'+(state.userName?'<div class="home-user">'+uiText('Добро пожаловать')+', '+esc(state.userName)+'</div>':'')+'<div class="stat-strip"><div class="stat"><b>'+pool+'</b><span>карточек в выбранной паре</span></div><div class="stat"><b>'+learned+'</b><span>выучено</span></div><div class="stat"><b>'+acc+'%</b><span>точность</span></div></div></section>'+
      '<div class="section-head"><h2>Выберите занятие</h2></div><div class="mode-grid">'+
      '<button class="mode-card" data-open="quizSetup"><span class="mode-icon">🎧</span><strong>Quiz</strong><small>50 вопросов · правильный ответ ведёт дальше</small></button>'+
      '<button class="mode-card" data-open="dictSetup"><span class="mode-icon">⚡</span><strong>Быстро · 100 слов</strong><small>Одно слово — один ответ. Верный ответ автоматически открывает следующую карточку.</small></button>'+
      '<button class="mode-card" data-open="pictureSetup"><span class="mode-icon">🖼️</span><strong>Словарь с картинками</strong><small>Слушайте язык источника и выбирайте изображение с переводом.</small></button>'+
      '<button class="mode-card" data-open="listenSetup"><span class="mode-icon">🔊</span><strong>Слушание</strong><small>Слушайте выбранный язык и отвечайте</small></button>'+
      '<button class="mode-card" data-open="matchSetup"><span class="mode-icon">🧩</span><strong>Matching 5×5</strong><small>Соединяйте пять фраз с ответами</small></button>'+
      '<button class="mode-card" data-open="errors"><span class="mode-icon">📝</span><strong>Ошибки · '+errors+'</strong><small>Повторяйте карточки, где ошиблись</small></button>'+
      '<button class="mode-card" data-open="stats"><span class="mode-icon">📈</span><strong>Прогресс</strong><small>Результаты и сохранённые слова</small></button></div>'+
      '<div class="note-box" style="margin-top:12px"><b>Доступный словарь сейчас:</b> '+DATA.length+' слов и фраз в базе. Для выбранной пары доступны '+pool+' карточек; число зависит от языков.</div>'+
      '<div class="home-links"><button class="offline-images-button" data-download-images>Скачать фотографии и картинки для офлайн-доступа</button><div id="offlineImagesStatus" class="tiny"></div><div class="offline-images-progress" id="offlineImagesProgress"><i></i></div><a class="telegram-link" href="https://t.me/duov3" target="_blank" rel="noopener">Следить за обновлениями и поддержать автора · t.me/duov3</a></div><div class="home-credit">Специально для вас от Мухаммада · <button type="button" class="link-button" data-edit-name>Изменить имя</button></div>';
  }
  function renderHome(){return baseHome()}
  function makeQuizVariants(){return Array.from({length:80},(_,i)=>({index:i,items:makeDeck(pairPool(),50,i+1)}))}
  function makeDeck(pool,count,index){if(!pool.length)return [];const n=pool.length;const ordered=seededShuffle(pool,82453+index*997);const start=(Math.max(0,index-1)*count)%n;const result=[];for(let i=0;i<Math.min(count,n);i++)result.push(ordered[(start+i)%n]);return result}
  function renderQuizSetup(){
    const count=availableItems();if(!count)return '<div class="empty"><b>Для этой пары пока нет слов</b>Выберите египетский арабский, русский или английский. Фусха пока заполнена для части слов.</div>';
    const variants=makeQuizVariants();
    return '<section class="setup-card"><h2>Quiz</h2><p>'+esc(pairDescription())+' · из '+count+' доступных карточек выберите набор из 50 заданий. Наборы меняются, чтобы повторение возвращалось.</p><div class="deck-list">'+variants.map(v=>'<button class="deck-button" data-start-quiz="'+v.index+'"><b>Вариант '+(v.index+1)+'</b><small>'+v.items.length+' вопросов · '+esc(topicName(v.items[0]||{id:0}))+'</small></button>').join('')+'</div><button class="btn secondary full" data-random-quiz="1" style="margin-top:10px">Случайные 50</button></section>';
  }
  function makeDictionaryDecks(){const pool=pairPool();if(!pool.length)return [];return Array.from({length:40},(_,i)=>makeDeck(pool,100,i+1))}
  function renderDictionarySetup(){
    const pool=pairPool(),decks=makeDictionaryDecks();
    if(!pool.length)return '<div class="empty"><b>Для этой пары пока нет слов</b>Выберите другой язык. Фусха пока заполнена не полностью.</div>';
    return '<section class="setup-card"><h2>Быстрое изучение</h2><p>В каждой карточке один вариант перевода или одна картинка. Приложение произнесёт слово, вы нажмёте единственную кнопку, и откроется следующая карточка.</p><div class="hint">В выбранной паре доступно <b>'+pool.length+' разных карточек</b>. Подготовлено 40 вариантов по 100 карточек; если в паре меньше 4 000 слов, некоторые слова повторяются в разных вариантах.</div><div class="deck-list" style="margin-top:11px">'+decks.map((items,i)=>'<button class="deck-button" data-start-dict="'+i+'"><b>Вариант '+(i+1)+'</b><small>'+items.length+' карточек · '+esc(topicName(items[0]))+'</small></button>').join('')+'</div></section>';
  }
  function renderPictureSetup(){
    const pool=pairPool(),decks=makeDictionaryDecks();
    if(!pool.length)return '<div class="empty"><b>Для этой пары пока нет слов</b>Выберите другой язык.</div>';
    return '<section class="setup-card"><h2>Словарь с картинками</h2><p>'+esc(pairDescription())+' · '+uiText('Приложение произнесёт слово или фразу. Откройте картинку с переводом, затем переходите дальше.')+'</p><div class="hint">'+uiText('В выбранной паре доступно')+' '+pool.length+' '+uiText('карточек')+'. '+uiText('Фотографии и рисунки загружаются из Wikimedia Commons при наличии интернета; локальные рисунки доступны офлайн. Нажмите на главной странице кнопку загрузки, чтобы сохранить найденные изображения.')+'</div><div class="deck-list" style="margin-top:11px">'+decks.map((items,i)=>'<button class="deck-button" data-start-picture="'+i+'"><b>'+uiText('Вариант ')+(i+1)+'</b><small>'+uiText('100 карточек с изображениями')+'</small></button>').join('')+'</div></section>';
  }
  function renderListenSetup(){return '<section class="setup-card"><h2>Слушание</h2><p>Карточка сначала произносится на выбранном языке: <b>'+esc(languageName(state.settings.source))+'</b>. Нажмите ответ. Верный ответ автоматически откроет следующий.</p><div class="hint">Вопросы составляются из '+availableItems()+' доступных карточек языковой пары.</div><button class="btn full" data-start-listen="1" style="margin-top:14px">Начать слушать →</button><button class="btn secondary full" data-listen-errors="1" style="margin-top:8px">Повторить ошибки</button></section>'}
  function renderMatchSetup(){return '<section class="setup-card"><h2>Matching 5×5</h2><p>Сначала приложение произнесёт вслух пять фраз. Нажмите карточку слева, затем соответствующий ответ справа. Нажатие на левую фразу повторяет произношение.</p><div class="hint">В игре используется пара <b>'+esc(pairDescription())+'</b> и ваш выбор ответов: <b>'+styleName()+'</b>.</div><button class="btn full" data-start-match="1" style="margin-top:14px">Начать Matching →</button><button class="btn secondary full" data-match-errors="1" style="margin-top:8px">Собрать Matching из ошибок</button></section>'}
  function styleName(){return state.settings.answerStyle==='picture'?'картинки':state.settings.answerStyle==='both'?'перевод + картинка':'перевод'}
  function renderMore(){return '<div class="section-head"><h2>Ещё разделы</h2><p>'+esc(pairDescription())+'</p></div><div class="more-grid"><button class="more-card" data-open="errors"><span>📝</span>Ошибки<small>'+errorItems().length+' слов для повторения</small></button><button class="more-card" data-open="stats"><span>📈</span>Прогресс<small>'+state.answered+' ответов · '+learnedCount()+' выучено</small></button></div><section class="setup-card"><h2>Произношение</h2><p>На карточках видна подсказка латиницей. Голос выбирает система iPhone/Safari для языка слева. Для более чёткого звучания можно снизить скорость ползунком сверху.</p><button class="btn secondary full" data-speech-test="1">Проверить голос</button><p class="tiny" style="margin-top:10px">При первом запуске устройству нужен интернет. После загрузки сайта на экран «Домой» файлы приложения сохраняются для офлайн-работы. Загруженный голос iOS должен оставаться доступен офлайн.</p></section><section class="setup-card"><h2>Перенос прогресса</h2><p>Версия 3 пробует прочитать прогресс предыдущей версии на этом же iPhone и в том же браузере.</p><button class="btn warn full" data-clear-progress="1">Сбросить прогресс этого устройства</button></section>'}
  function promptMarkup(item){const lang=state.settings.source,text=promptText(item),pron=pronunciation(item);return '<div class="question-box" data-repeat="1" role="button" tabindex="0" aria-label="'+esc(uiText('Повторить произношение'))+'"><div class="question-label">'+esc(languageName(lang))+' · '+esc(uiText('Нажмите, чтобы повторить'))+'</div><div class="question-main '+langClass(lang)+'">'+esc(text)+'</div>'+(pron?'<div class="question-pron">'+esc(pron)+'</div>':'')+'<div class="listen-tip">🔊 '+esc(uiText('Сначала слушайте, затем выбирайте'))+'</div></div>'}
  function answerSignature(item){const style=state.settings.answerStyle;if(style==='picture')return imageSource(item);if(style==='both')return normalizeText(answerText(item));return normalizeText(answerText(item))}
  function choicesFor(item,count){
    const pool=pairPool().filter(candidate=>candidate.id!==item.id);
    const same=shuffle(pool.filter(candidate=>topicId(candidate)===topicId(item)));
    const rest=shuffle(pool.filter(candidate=>topicId(candidate)!==topicId(item)));
    const chosen=[];const seen=new Set([answerSignature(item)]);
    for(const candidate of same.concat(rest)){
      const sig=answerSignature(candidate);if(!sig||seen.has(sig))continue;seen.add(sig);chosen.push(candidate);if(chosen.length>=count-1)break;
    }
    return shuffle([item].concat(chosen));
  }
  function optionMarkup(item,selected,correct,answerId){
    const style=state.settings.answerStyle,target=state.settings.target;
    const cls=langClass(target);let label='';
    if(style!=='picture')label='<span class="option-text '+cls+'">'+esc(answerText(item))+'</span>';
    if(style==='picture')label=iconFor(item);
    if(style==='both')label=iconFor(item)+'<span><span class="option-text '+cls+'">'+esc(answerText(item))+'</span></span>';
    let status='';if(selected===item.id)status=correct?'correct':'wrong';else if(selected!=null){if(!correct&&item.id===answerId)status='correct';else status='muted'}
    const pict=style==='picture'||style==='both';
    const credit=pict?'<a class="picture-credit hide" data-image-credit-id="'+item.id+'" target="_blank" rel="noopener"></a>':'';
    return '<div class="choice-wrap"><button class="choice '+(pict?'picture-choice ':'')+(cls==='arabic'?'answer-ar ':'')+status+'" data-answer="'+item.id+'" '+(selected!=null?'disabled':'')+'>'+label+'</button>'+credit+'</div>';
  }
  function errorDetails(item){const source=state.settings.source,target=state.settings.target,spoken=audioText(item),sourceRtl=langClass(source)==='arabic'?' rtl':'',targetRtl=langClass(target)==='arabic'?' rtl':'';return '<div class="error-box"><h3>✕ Ошибка</h3><div class="error-parts"><div class="error-part"><small>'+esc(languageName(source))+' · '+esc(uiText('Нажмите, чтобы слушать'))+'</small><span class="'+langClass(source)+sourceRtl+'" data-speak-id="'+item.id+'" data-speak-lang="'+source+'">'+esc(textFor(item,source))+'</span></div><div class="error-part"><small>'+esc(languageName(target))+'</small><span class="'+langClass(target)+targetRtl+'">'+esc(textFor(item,target))+'</span></div><div class="error-part"><small>'+esc(uiText('Произношение'))+'</small>'+esc(source==='arz'?pronunciation(item):source==='arb'?(MSA_PRON[item.id]||''):spoken)+'</div></div></div>'}
  function currentSessionCard(){if(!session)return null;return session.items[session.pos]||null}
  function renderSession(){
    if(!session)return '<div class="empty"><b>Раунд не запущен</b><button class="btn" data-open="home">На главную</button></div>';
    const item=currentSessionCard();if(!item)return renderResult();
    const total=session.items.length,progress=Math.round((session.pos/total)*100);
    const selected=session.selected==null?null:session.selected;
    const choices=session.kind==='dict'?[item]:(session.currentChoices||choicesFor(item,4));session.currentChoices=choices;
    const answered=selected!=null;
    let feedback='';
    if(answered){if(session.lastCorrect){feedback='<div class="feedback good">✓ Правильно. Следующий вопрос откроется автоматически.</div>'}else{feedback='<div class="feedback bad">✕ Пока остаёмся на этом вопросе. Посмотрите правильный ответ и нажмите «Следующий».</div>'+errorDetails(item)}}
    return '<section class="quiz-card '+(session.kind==='dict'?'dictionary-card':'')+'"><div class="quiz-top"><span>'+(session.title||'Quiz')+' · '+(session.pos+1)+' / '+total+'</span><span class="progress-track"><i style="width:'+progress+'%"></i></span></div>'+promptMarkup(item)+'<div class="answer-title">'+(session.kind==='dict'?'Нажмите, чтобы открыть ответ':'Выберите правильный ответ')+'</div><div class="choices '+(session.kind==='dict'?'dict-choice':'')+'">'+choices.map(option=>optionMarkup(option,selected,session.lastCorrect, item.id)).join('')+'</div>'+feedback+'<div class="question-actions"><button class="btn secondary" data-repeat="1">🔊 Повторить</button>'+(answered&&!session.lastCorrect?'<button class="btn" data-next="1">Следующий →</button>':'')+'</div></section>';
  }
  function startQuiz(items,title,kind){
    if(!items.length){toast('В этой паре пока нет карточек');return}
    if(session&&session.advanceTimer)clearTimeout(session.advanceTimer);
    session={items:items.slice(),title:title,kind:kind||'quiz',pos:0,good:0,bad:0,errors:[],selected:null,lastCorrect:false,currentChoices:null};
    setPage('session');const item=currentSessionCard();if(item)speakCard(item);
  }
  function renderSessionAndSpeak(){render();const item=currentSessionCard();if(item)speakCard(item)}
  function handleAnswer(id){
    if(!session||session.selected!=null)return;
    const item=currentSessionCard();if(!item)return;
    const correct=Number(id)===item.id;session.selected=Number(id);session.lastCorrect=correct;
    if(correct){session.good++;record(item.id,true,session.kind)}else{session.bad++;session.errors.push(item.id);record(item.id,false,session.kind)}
    render();
    if(correct){session.advanceTimer=setTimeout(()=>advanceSession(),session.kind==='dict'?100:720)}
  }
  function advanceSession(){
    if(!session)return;clearTimeout(session.advanceTimer);
    if(session.pos+1>=session.items.length){finishSession();return}
    session.pos++;session.selected=null;session.lastCorrect=false;session.currentChoices=null;renderSessionAndSpeak();
  }
  function finishSession(){
    if(!session)return;lastErrors=Array.from(new Set(session.errors));const done={good:session.good,bad:session.bad,total:session.good+session.bad,title:session.title,errors:lastErrors.slice()};session=null;matchSession=null;state.lastRound=done;save();setPage('result');
  }
  function renderResult(){
    const result=state.lastRound||{good:0,bad:0,total:0,title:'Занятие',errors:[]};const pct=result.total?Math.round(result.good/result.total*100):0;
    let errors=result.errors.map(id=>itemById.get(id)).filter(Boolean);
    return '<section class="result-card"><div class="result-score">'+pct+'%</div><h2>'+(pct>=90?'Отличная работа':pct>=75?'Очень хорошо':pct>=60?'Хороший прогресс':'Повторим ещё раз')+'</h2><p class="subtle">'+esc(result.title)+' завершён</p><div class="result-stats"><div><b>'+result.good+'</b><small>правильно</small></div><div><b>'+result.bad+'</b><small>ошибок</small></div><div><b>'+learnedCount()+'</b><small>выучено</small></div></div><div class="btn-row"><button class="btn" data-open="home">Главная</button><button class="btn secondary" data-repeat-errors="1" '+(errors.length?'':'disabled')+'>Повторить ошибки</button></div></section>'+(errors.length?'<div class="section-head"><h2>Ошибки этого раунда</h2></div>'+errors.map(item=>wordCard(item,true)).join(''):'<div class="hint" style="margin-top:12px">Ошибок в раунде нет.</div>');
  }
  function wordCard(item,showMistake){const source=state.settings.source,target=state.settings.target,pict=state.settings.answerStyle!=='translation';return '<div class="word-card">'+(pict?iconFor(item):'')+'<div class="'+langClass(source)+'" data-speak-id="'+item.id+'" data-speak-lang="'+source+'">'+esc(textFor(item,source))+' 🔊</div>'+(pronunciation(item)?'<small class="word-pron">'+esc(pronunciation(item))+'</small>':'')+'<b class="'+langClass(target)+'">'+esc(textFor(item,target))+'</b><small>'+esc(languageName(source))+' → '+esc(languageName(target))+'</small>'+(pict?'<a class="picture-credit hide" data-image-credit-id="'+item.id+'" target="_blank" rel="noopener"></a>':'')+(showMistake?'<span class="error-badge">'+uiText('Ошибок:')+' '+rec(item.id).w+'</span>':'')+'</div>'}
  function renderErrors(){const errors=errorItems().filter(hasPair);if(!errors.length)return '<div class="section-head"><h2>Ошибки</h2></div><div class="empty"><b>Пока всё спокойно 🌱</b>Ошибки появятся здесь, если ответить неверно.</div>';return '<div class="section-head"><h2>Ошибки</h2><span class="counter-chip">'+errors.length+' '+uiText('слов')+'</span></div><div class="btn-row"><button class="btn" data-error-mode="quiz">Quiz ошибок</button><button class="btn secondary" data-error-mode="listen">Слушать ошибки</button></div><div class="card-list">'+errors.map(item=>'<div class="error-row"><div class="error-main"><div class="error-prompt '+langClass(state.settings.source)+'" data-speak-id="'+item.id+'" data-speak-lang="'+state.settings.source+'">'+esc(textFor(item,state.settings.source))+' 🔊</div><div class="error-translation '+langClass(state.settings.target)+'">'+esc(textFor(item,state.settings.target))+'</div><div class="error-pron">'+esc(languageName(state.settings.source))+' → '+esc(languageName(state.settings.target))+'</div></div><span class="error-badge">'+uiText('Ошибок:')+' '+rec(item.id).w+'</span></div>').join('')+'</div>'}
  function renderStats(){
    const pct=state.answered?Math.round(state.correct/state.answered*100):0;const learned=DATA.filter(item=>rec(item.id).learned);
    return '<div class="section-head"><h2>Прогресс</h2><span class="counter-chip">'+esc(pairDescription())+'</span></div><section class="setup-card"><div class="stat-strip" style="grid-template-columns:repeat(2,1fr)"><div class="stat" style="background:#e8f3e9;color:#203528;border-color:#b8d8bf"><b>'+state.answered+'</b><span>ответов</span></div><div class="stat" style="background:#e8f3e9;color:#203528;border-color:#b8d8bf"><b>'+pct+'%</b><span>точность</span></div><div class="stat" style="background:#e8f3e9;color:#203528;border-color:#b8d8bf"><b>'+learned.length+'</b><span>выучено</span></div><div class="stat" style="background:#e8f3e9;color:#203528;border-color:#b8d8bf"><b>'+errorItems().length+'</b><span>ошибок</span></div></div><p style="margin-top:13px">Результаты хранятся на этом устройстве в браузере. Текущая версия переносит найденные карточки прогресса из прежнего ключа.</p></section><div class="section-head"><h2>Выученные карточки</h2></div>'+(learned.length?'<div class="card-list">'+learned.slice(0,50).map(item=>wordCard(item,false)).join('')+'</div>':'<div class="empty"><b>Пока ни одной</b>Карточка считается выученной после двух верных ответов подряд.</div>');
  }
  function render(){
    const content=$('#content');if(!content)return;
    const views={home:renderHome,quizSetup:renderQuizSetup,dictSetup:renderDictionarySetup,pictureSetup:renderPictureSetup,listenSetup:renderListenSetup,matchSetup:renderMatchSetup,session:renderSession,result:renderResult,errors:renderErrors,stats:renderStats,more:renderMore,match:renderMatch};
    content.innerHTML=(views[page]||renderHome)();updateStats();hydrateImages(content);
    document.querySelectorAll('#bottomNav button').forEach(button=>button.classList.toggle('active',button.dataset.page===navTarget(page)));
  }
  function renderSessionAndSpeakBatch(){render();const token=++speechBatch;const words=matchSession.left.map(id=>itemById.get(id)).filter(Boolean);let pos=0;const speakNext=()=>{if(token!==speechBatch||!matchSession||pos>=words.length)return;speakCard(words[pos++],speakNext)};speakNext()}
  function matchAnswerMarkup(item){
    const style=state.settings.answerStyle;
    if(style==='picture')return iconFor(item);
    if(style==='both')return iconFor(item)+'<span>'+esc(answerText(item))+'</span>';
    return esc(answerText(item));
  }
  function renderMatch(){
    if(!matchSession)return '<div class="empty"><b>Matching не запущен</b></div>';
    const s=matchSession;
    return '<section class="quiz-card"><div class="quiz-top"><span>Matching · раунд '+s.round+' / 5 · найдено '+s.totalDone+' / 25</span><span class="counter-chip">5 × 5</span></div><p class="tiny">Слева нажмите исходную фразу и послушайте её, затем нажмите перевод или картинку справа. Нажмите фразу слева ещё раз, чтобы повторить.</p><div class="match-grid"><div class="match-col" id="matchLeft">'+s.left.map((id,index)=>{const item=itemById.get(id);const cls=s.matched.has(id)?'good':s.selected===id?'selected':'';return '<button class="match-tile '+(langClass(state.settings.source)==='arabic'?'arabic ':'')+cls+'" data-match-left="'+id+'" '+(s.matched.has(id)?'disabled':'')+'>'+esc(promptText(item))+'</button>'}).join('')+'</div><div class="match-col" id="matchRight">'+s.right.map((id,index)=>{const item=itemById.get(id);const cls=s.rightMatched.has(id)?'good':s.rightSelected===id?'selected':'';const pict=state.settings.answerStyle!=='translation';return '<div class="match-answer-wrap"><button class="match-tile '+(langClass(state.settings.target)==='arabic'?'answer-ar ':'')+cls+'" data-match-right="'+id+'" '+(s.rightMatched.has(id)?'disabled':'')+'>'+matchAnswerMarkup(item)+'</button>'+(pict?'<a class="picture-credit hide" data-image-credit-id="'+item.id+'" target="_blank" rel="noopener"></a>':'')+'</div>'}).join('')+'</div></div>'+ (s.lastResult?'<div class="feedback '+(s.lastResult==='good'?'good':'bad')+'">'+(s.lastResult==='good'?'✓ Пара совпала':'✕ Это другая пара. Попробуйте ещё раз.')+'</div>':'')+'<div class="question-actions"><button class="btn secondary" data-repeat-match="1">🔊 Произнести фразы ещё раз</button></div></section>';
  }
  function beginMatch(pool){
    if(pool.length<5){toast('Для Matching нужно хотя бы 5 карточек');return}
    const chosen=shuffle(pool).slice(0,25);matchSession={pool:pool,round:1,totalDone:0,totalWrong:0,left:[],right:[],matched:new Set(),rightMatched:new Set(),selected:null,rightSelected:null,busy:false,lastResult:''};
    matchSession.groups=[];for(let i=0;i<chosen.length;i+=5)matchSession.groups.push(chosen.slice(i,i+5).map(item=>item.id));
    page='match';loadMatchGroup(true);
  }
  function loadMatchGroup(announce){
    if(!matchSession)return;const s=matchSession;
    if(s.round>5){const errors=s.errors||[];lastErrors=Array.from(new Set(errors));state.lastRound={good:s.totalDone,bad:s.totalWrong,total:s.totalDone+s.totalWrong,title:'Matching 5×5',errors:lastErrors};save();matchSession=null;setPage('result');return}
    const ids=s.groups[s.round-1]||[];s.left=shuffle(ids);s.right=shuffle(ids);s.matched=new Set();s.rightMatched=new Set();s.selected=null;s.rightSelected=null;s.busy=false;s.lastResult='';
    if(announce)renderSessionAndSpeakBatch();else render();
  }
  function chooseMatchLeft(id){
    if(!matchSession||matchSession.busy||matchSession.matched.has(id))return;
    matchSession.selected=id;matchSession.lastResult='';speakCard(itemById.get(id));render();if(matchSession.rightSelected!=null)checkMatch();
  }
  function chooseMatchRight(id){if(!matchSession||matchSession.busy||matchSession.rightMatched.has(id))return;matchSession.rightSelected=id;render();if(matchSession.selected!=null)checkMatch()}
  function checkMatch(){
    const s=matchSession;if(!s||s.busy||s.selected==null||s.rightSelected==null)return;
    const source=s.selected,target=s.rightSelected;s.busy=true;
    if(source===target){s.matched.add(source);s.rightMatched.add(target);s.totalDone++;record(source,true,'match');s.lastResult='good'}else{s.totalWrong++;(s.errors||(s.errors=[])).push(source);record(source,false,'match');s.lastResult='bad'}
    render();setTimeout(()=>{if(!matchSession)return;const live=matchSession;live.selected=null;live.rightSelected=null;live.busy=false;if(live.matched.size===5){live.round++;loadMatchGroup(live.round<=5)}else{live.lastResult='';render()}},source===target?420:670);
  }
  function startMatchFromErrors(){const errors=compatibleErrors();if(errors.length<5){toast('Для этой языковой пары нужно не меньше пяти ошибок');return}beginMatch(errors)}

  function getVoice(lang){
    if(!('speechSynthesis' in window))return null;
    if(!voices.length)voices=window.speechSynthesis.getVoices()||[];
    const prefix=LANGS[lang].voice.toLowerCase();
    return voices.find(v=>v.lang.toLowerCase()===prefix)||voices.find(v=>v.lang.toLowerCase().startsWith(prefix.split('-')[0]))||null;
  }
  function speakText(text,lang,done){
    if(!text||!('speechSynthesis' in window)){if(done)done();return}
    try{
      window.speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(String(text));const voice=getVoice(lang);if(voice){utterance.voice=voice;utterance.lang=voice.lang}else utterance.lang=LANGS[lang].voice;
      utterance.rate=Number(state.settings.rate)||0.82;utterance.pitch=1;utterance.volume=1;
      utterance.onend=()=>{if(done)done()};utterance.onerror=()=>{if(done)done()};window.speechSynthesis.speak(utterance);
    }catch(_e){if(done)done()}
  }
  function speakCard(item,done){if(!item){if(done)done();return}if(!done)speechBatch++;speakText(audioText(item),state.settings.source,done)}
  function repeatCurrent(){const item=page==='match'&&matchSession&&matchSession.selected!=null?itemById.get(matchSession.selected):currentSessionCard();if(item)speakCard(item);else if(page==='match'&&matchSession)renderSessionAndSpeakBatch();else toast('Сначала откройте карточку')}

  function handleSettingsChange(){
    const oldSource=state.settings.source,oldTarget=state.settings.target,oldStyle=state.settings.answerStyle;
    state.settings.source=$('#sourceLanguage').value;state.settings.target=$('#targetLanguage').value;
    state.settings.answerStyle=$('#answerStyle').value;state.settings.rate=Number($('#speechRate').value)||0.82;
    if(state.settings.source===state.settings.target){state.settings.target=state.settings.source==='ru'?'arz':'ru';$('#targetLanguage').value=state.settings.target;toast('Выберите два разных языка')}
    const pairChanged=oldSource!==state.settings.source||oldTarget!==state.settings.target;
    const displayChanged=oldStyle!==state.settings.answerStyle;
    if((pairChanged||displayChanged)&&(session||matchSession)){if(session&&session.advanceTimer)clearTimeout(session.advanceTimer);session=null;matchSession=null;speechBatch++;if('speechSynthesis' in window)window.speechSynthesis.cancel();setPage('home');toast('Настройка изменилась. Откройте нужный раздел заново.')}
    save();updateStats();if(pairChanged||displayChanged)render();
  }
  function openErrorMode(mode){const errors=compatibleErrors();if(!errors.length){toast('Для этой языковой пары ошибок пока нет');return}if(mode==='listen')startQuiz(shuffle(errors).slice(0,50),'Слушание ошибок','listen');else startQuiz(shuffle(errors).slice(0,50),'Quiz ошибок','quiz')}
  function handleClick(event){
    const target=event.target.closest('button,[data-repeat],[data-speak-id]');if(!target)return;
    if(target.dataset.page){setPage(target.dataset.page);return}
    if(target.dataset.open){setPage(target.dataset.open);return}
    if(target.dataset.startQuiz!=null){const idx=Number(target.dataset.startQuiz);const pool=pairPool();startQuiz(makeDeck(pool,50,idx+1),'Quiz · вариант '+(idx+1),'quiz');return}
    if(target.dataset.randomQuiz){startQuiz(shuffle(pairPool()).slice(0,50),'Случайные 50','quiz');return}
    if(target.dataset.startDict!=null){const decks=makeDictionaryDecks();const idx=Number(target.dataset.startDict);startQuiz(decks[idx]||[],'Быстро · вариант '+(idx+1),'dict');return}
    if(target.dataset.startPicture!=null){const decks=makeDictionaryDecks();const idx=Number(target.dataset.startPicture);state.settings.answerStyle='both';fillControls();save();startQuiz(decks[idx]||[],'Словарь с картинками · вариант '+(idx+1),'dict');return}
    if(target.dataset.startListen){startQuiz(shuffle(pairPool()).slice(0,50),'Слушание','listen');return}
    if(target.dataset.listenErrors){openErrorMode('listen');return}
    if(target.dataset.startMatch){beginMatch(pairPool());return}
    if(target.dataset.matchErrors){startMatchFromErrors();return}
    if(target.dataset.answer!=null){handleAnswer(target.dataset.answer);return}
    if(target.dataset.next){advanceSession();return}
    if(target.dataset.repeat||target.id==='audioRepeat'){repeatCurrent();return}
    if(target.dataset.matchLeft!=null){chooseMatchLeft(Number(target.dataset.matchLeft));return}
    if(target.dataset.matchRight!=null){chooseMatchRight(Number(target.dataset.matchRight));return}
    if(target.dataset.repeatMatch){renderSessionAndSpeakBatch();return}
    if(target.dataset.errorMode){openErrorMode(target.dataset.errorMode);return}
    if(target.dataset.repeatErrors){const errors=lastErrors.map(id=>itemById.get(id)).filter(Boolean);if(errors.length)startQuiz(shuffle(errors).slice(0,50),'Ошибки этого раунда','quiz');return}
    if(target.dataset.speechTest){const sample=pairPool()[0];if(sample)speakCard(sample);return}
    if(target.dataset.uiLanguage){state.settings.uiLang=target.dataset.uiLanguage;fillControls();render();save();return}
    if(target.id==='themeToggle'){state.settings.theme=state.settings.theme==='dark'?'light':'dark';applyStaticUi();save();render();return}
    if(target.hasAttribute('data-download-images')){downloadPairImages();return}
    if(target.hasAttribute('data-edit-name')){$('#welcomeOverlay').classList.remove('hide');$('#userNameInput').value=state.userName||'';$('#userNameInput').focus();return}
    if(target.dataset.speakId!=null){const item=itemById.get(Number(target.dataset.speakId));if(item){const lang=target.dataset.speakLang||'arz';speakText(audioTextFor(item,lang),lang)}return}
    if(target.dataset.clearProgress){if(window.confirm(uiText('Удалить прогресс Duo V3 с этого устройства?'))){state=normalizeState({items:{},answered:0,correct:0});save();setPage('home');toast('Прогресс сброшен')}return}
  }
  function handleKeyboard(event){if(event.key==='Enter'&&event.target.matches('.question-box'))repeatCurrent()}
  function setupPWA(){
    if('serviceWorker' in navigator){navigator.serviceWorker.register('./service-worker.js').catch(()=>{})}
    if('speechSynthesis' in window){voices=window.speechSynthesis.getVoices()||[];window.speechSynthesis.onvoiceschanged=()=>{voices=window.speechSynthesis.getVoices()||[]}}
    setConnection();window.addEventListener('online',setConnection);window.addEventListener('offline',setConnection);
  }
  function boot(){
    if(!DATA.length){$('#content').innerHTML='<div class="empty"><b>Не загрузились карточки</b>Проверьте, что рядом с index.html находится data.js.</div>';return}
    fillControls();document.addEventListener('click',handleClick);document.addEventListener('keydown',handleKeyboard);
    $('#welcomeForm').addEventListener('submit',event=>{event.preventDefault();const value=$('#userNameInput').value.trim();if(!value)return;state.userName=value;save();applyStaticUi();render()});
    $('#sourceLanguage').addEventListener('change',handleSettingsChange);$('#targetLanguage').addEventListener('change',handleSettingsChange);$('#answerStyle').addEventListener('change',handleSettingsChange);$('#speechRate').addEventListener('input',handleSettingsChange);
    setupPWA();setPage('home');
  }
  boot();
})();
