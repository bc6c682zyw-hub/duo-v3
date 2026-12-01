/* Arabic EasyQuizy v3: one language pair powers every activity. */
(() => {
  'use strict';

  const DATA = window.APP_DATA || [];
  const STORAGE = 'arabicEasyQuizy_v5';
  const OLD_KEYS = ['arabicEasyQuizy_v4', 'arabicEasyQuizy_v3'];
  const LANGS = {
    arz: {name:'Египетский арабский', short:'Египетский', voice:'ar-EG'},
    arb: {name:'Арабский фусха', short:'Фусха', voice:'ar-SA'},
    ru: {name:'Русский', short:'Русский', voice:'ru-RU'},
    en: {name:'English', short:'English', voice:'en-GB'}
  };
  const LANGUAGE_ORDER = ['arz','arb','ru','en'];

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
  const QUICK_WORDS = [
    [/\bfamily\b|семь|عيلة|عائلة/i,'👨‍👩‍👧'],[/\bmum\b|\bmom\b|мам|أمّي|ماما/i,'👩‍🍼'],[/\bdad\b|пап|отец|أبو|بابا/i,'👨‍👧'],
    [/\bsister\b|сестр|أخت/i,'👧'],[/\bbrother\b|брат|أخ/i,'👦'],[/\bwife\b|жен|زوجة|مراتي/i,'👰'],[/\bhusband\b|муж|زوج/i,'🤵'],
    [/\bchild\b|реб[её]нок|طفل/i,'🧒'],[/\bfriend\b|друг|подруг|صاحب/i,'🫂'],[/\bwoman\b|женщина|امرأة|ست/i,'👩'],[/\bman\b|мужчина|رجل/i,'👨'],
    [/\bbread\b|хлеб|عيش|خبز/i,'🍞'],[/\bcheese\b|сыр|جبنة/i,'🧀'],[/\bfish\b|рыб|سمك/i,'🐟'],[/\bwater\b|вода|مياه|ماية/i,'💧'],
    [/\bapple\b|яблок|تفاح/i,'🍎'],[/\bbanana\b|банан|موز/i,'🍌'],[/\brace\b|рис|أرز/i,'🍚'],[/\bcoffee\b|кофе|قهوة/i,'☕'],
    [/\btea\b|чай|شاي/i,'🫖'],[/\bmilk\b|молок|لبن/i,'🥛'],[/\bmeat\b|мясо|لحم/i,'🥩'],[/\begg\b|яйц|بيض/i,'🥚'],
    [/\bphone\b|телефон|موبايل/i,'📱'],[/\bcar\b|машин|عربية/i,'🚗'],[/\bbus\b|автобус|أتوبيس/i,'🚌'],[/\btrain\b|поезд|قطار/i,'🚆'],
    [/\bhome\b|house|дом|بيت/i,'🏠'],[/\bmarket\b|рынок|سوق/i,'🛒'],[/\brestaurant\b|ресторан|مطعم/i,'🍽️'],[/\bshop\b|магазин|محل/i,'🏪'],
    [/\bschool\b|школ|مدرسة/i,'🏫'],[/\bdoctor\b|врач|доктор|طبيب/i,'🩺'],[/\bhospital\b|больниц|مستشفى/i,'🏥'],[/\bbook\b|книг|كتاب/i,'📚'],
    [/\bkey\b|ключ|مفتاح/i,'🔑'],[/\bdoor\b|двер|باب/i,'🚪'],[/\bwindow\b|окно|شباك/i,'🪟'],[/\bbed\b|кроват|سرير/i,'🛏️'],
    [/\bwater\b|вода/i,'💧'],[/\bhot\b|горяч|тепл|ساخن/i,'🔥'],[/\bcold\b|холод|بارد/i,'❄️'],[/\bhappy\b|рад|счаст|مبسوط/i,'😊'],
    [/\bsad\b|груст|расстро|زعلان/i,'😔'],[/\bafraid\b|боюсь|страш|خايف/i,'😨'],[/\btired\b|устал|تعبان/i,'😴'],[/\btime\b|время|وقت/i,'🕒'],
    [/\bday\b|день|يوم/i,'☀️'],[/\bnight\b|ночь|ليل/i,'🌙'],[/\bwork\b|работ|شغل/i,'💼'],[/\bmoney\b|деньг|فلوس/i,'💷'],
    [/\bclothes\b|одежд|ملابس/i,'👕'],[/\bshoes\b|обув|جزمة/i,'👟'],[/\bdoctor\b|врач/i,'🩺'],[/\bspeak\b|говор|كلم/i,'🗣️'],
    [/\bwalk\b|идти|ходить|مشي/i,'🚶'],[/\beat\b|есть|кушать|أكل/i,'🍴'],[/\bdrink\b|пить|اشرب/i,'🥤'],[/\bsleep\b|спать|نام/i,'🛌'],
    [/\bclean\b|чист|убира|نظف/i,'🧹'],[/\bphone\b|мобиль|телефон/i,'📱'],[/\bphoto\b|фото|صورة/i,'🖼️'],[/\bmessage\b|сообщ|رسالة/i,'💬']
  ];

  const $ = (s,root=document) => root.querySelector(s);
  const esc = value => String(value == null ? '' : value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const shuffle = array => { const a=array.slice(); for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]} return a };
  const normalizeText = value => String(value||'').toLocaleLowerCase().replace(/[\u064B-\u065F\u0670]/g,'').replace(/[.,;:!?؟،؛()]/g,'').replace(/\s+/g,' ').trim();
  const seededShuffle = (array,seed) => {const a=array.slice();let x=(seed>>>0)||1;const next=()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/4294967296};for(let i=a.length-1;i>0;i--){const j=Math.floor(next()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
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
    saved.settings = Object.assign({source:'arz',target:'ru',answerStyle:'translation',rate:0.82},saved.settings||{});
    if(!LANGS[saved.settings.source]) saved.settings.source='arz';
    if(!LANGS[saved.settings.target] || saved.settings.target===saved.settings.source) saved.settings.target=saved.settings.source==='ru'?'arz':'ru';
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
  function textFor(item,language){if(!item)return '';if(language==='arz')return item.w||'';if(language==='arb')return MSA[item.id]||'';if(language==='ru')return item.r||'';if(language==='en')return item.e||'';return ''}
  function promptText(item){return textFor(item,state.settings.source)}
  function answerText(item){return textFor(item,state.settings.target)}
  function hasPair(item){return !!textFor(item,state.settings.source)&&!!textFor(item,state.settings.target)}
  function pairPool(){return DATA.filter(hasPair)}
  function compatibleErrors(){return errorItems().filter(hasPair)}
  function pairDescription(){return LANGS[state.settings.source].short+' → '+LANGS[state.settings.target].short}
  function topicId(item){const range=TOPIC_RANGES.find(r=>item.id>=r[0]&&item.id<=r[1]);return range?range[0]:-1}
  function topicName(item){const range=TOPIC_RANGES.find(r=>item.id>=r[0]&&item.id<=r[1]);return range?range[2]:'Слова'}
  function pronunciation(item){if(state.settings.source==='arz')return item.id===90?'ʿēla':(item.l||'');if(state.settings.source==='arb')return MSA_PRON[item.id]||'';return ''}
  function audioText(item){return state.settings.source==='arz'?(item.v||item.w):promptText(item)}
  function langClass(language){return language==='arz'||language==='arb'?'arabic':''}
  function languageName(language){return LANGS[language].name}
  function imageSource(item){const hay=[item.e,item.r,item.w].join(' ');for(const pair of QUICK_WORDS){if(pair[0].test(hay))return pair[1]}return '🔎'}
  function iconFor(item){
    const visual=imageSource(item);
    if(visual==='👨‍👩‍👧')return '<span class="picture-emoji" aria-hidden="true"><svg viewBox="0 0 72 64" role="img"><path d="M10 31 36 9l26 22v25H10z" fill="#efeaff" stroke="#7667d7" stroke-width="3" stroke-linejoin="round"/><circle cx="24" cy="31" r="7" fill="#f3bb8f"/><path d="M14 52c1-9 5-14 10-14s9 5 10 14" fill="#e36d78"/><circle cx="48" cy="31" r="7" fill="#d99c72"/><path d="M38 52c1-9 5-14 10-14s9 5 10 14" fill="#6686d9"/><circle cx="36" cy="42" r="5" fill="#f0be58"/><path d="M30 56c1-7 3-10 6-10s5 3 6 10" fill="#72b88a"/></svg></span>';
    return '<span class="picture-emoji" aria-hidden="true">'+visual+'</span>';
  }
  function availableItems(){return pairPool().length}

  function showToast(message){const node=$('#toast');if(!node)return;node.textContent=message;node.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>node.classList.remove('show'),2600)}
  function toast(message){showToast(message)}
  function setConnection(){const node=$('#connectionState');if(!node)return;const online=navigator.onLine;node.classList.toggle('online',online);node.innerHTML='<i></i> '+(online?'онлайн':'офлайн')}
  function updateStats(){
    const total=state.answered?Math.round(state.correct/state.answered*100):0;
    const note=$('#pairNote');if(note){const pool=availableItems();note.textContent=pool+' карточек в этой языковой паре · произносится только язык слева. '+(state.settings.answerStyle==='picture'?'Ответы показаны картинками.':state.settings.answerStyle==='both'?'Ответы показаны картинкой и переводом.':'Ответы показаны переводом.')}
    const rate=$('#rateLabel');if(rate)rate.textContent=Number(state.settings.rate).toFixed(2).replace('.',',')+'×';
  }
  function fillControls(){
    const from=$('#sourceLanguage'),to=$('#targetLanguage');
    from.innerHTML=LANGUAGE_ORDER.map(code=>'<option value="'+code+'">'+esc(LANGS[code].name)+'</option>').join('');
    to.innerHTML=LANGUAGE_ORDER.map(code=>'<option value="'+code+'">'+esc(LANGS[code].name)+'</option>').join('');
    from.value=state.settings.source;to.value=state.settings.target;$('#answerStyle').value=state.settings.answerStyle;$('#speechRate').value=String(state.settings.rate);updateStats();
  }
  function setPage(next){page=next;render();document.querySelectorAll('#bottomNav button').forEach(button=>button.classList.toggle('active',button.dataset.page===navTarget(next)));window.scrollTo({top:0,behavior:'smooth'})}
  function navTarget(current){if(current==='session')return session&&session.kind==='dict'?'dictSetup':'quizSetup';if(current==='quiz'||current==='listenSetup'||current==='listen')return 'quizSetup';if(current==='dict')return 'dictSetup';if(current==='match')return 'matchSetup';if(current==='errors'||current==='stats')return 'more';return current}
  function baseHome(){
    const learned=learnedCount(),errors=errorItems().length,acc=state.answered?Math.round(state.correct/state.answered*100):0;
    return '<section class="home-hero"><h1>Изучайте слова в своём темпе</h1><p>'+esc(pairDescription())+' · автоматически слушайте фразу, выбирайте перевод или картинку.</p><div class="stat-strip"><div class="stat"><b>'+DATA.length+'</b><span>карточек в исходнике</span></div><div class="stat"><b>'+learned+'</b><span>выучено</span></div><div class="stat"><b>'+acc+'%</b><span>точность</span></div></div></section>'+
      '<div class="section-head"><h2>Выберите занятие</h2></div><div class="mode-grid">'+
      '<button class="mode-card" data-open="quizSetup"><span class="mode-icon">🎧</span><strong>Quiz</strong><small>50 вопросов · правильный ответ ведёт дальше</small></button>'+
      '<button class="mode-card" data-open="dictSetup"><span class="mode-icon">⚡</span><strong>Быстро · 100 слов</strong><small>Карточки с автоматическим произношением</small></button>'+
      '<button class="mode-card" data-open="listenSetup"><span class="mode-icon">🔊</span><strong>Слушание</strong><small>Слушайте выбранный язык и отвечайте</small></button>'+
      '<button class="mode-card" data-open="matchSetup"><span class="mode-icon">🧩</span><strong>Matching 5×5</strong><small>Соединяйте пять фраз с ответами</small></button>'+
      '<button class="mode-card" data-open="errors"><span class="mode-icon">📝</span><strong>Ошибки · '+errors+'</strong><small>Повторяйте карточки, где ошиблись</small></button>'+
      '<button class="mode-card" data-open="stats"><span class="mode-icon">📈</span><strong>Прогресс</strong><small>Результаты и сохранённые слова</small></button></div>'+
      '<div class="note-box" style="margin-top:12px"><b>Доступный словарь сейчас:</b> '+DATA.length+' египетских карточек, включая перевод на русский и английский. Фусха доступна для '+Object.keys(MSA).length+' вручную сопоставленных карточек. Новые слова не подставляются автоматически и не выдаются за проверенный словарь.</div>';
  }
  function renderHome(){return baseHome()}
  function makeQuizVariants(){return Array.from({length:80},(_,i)=>({index:i,items:makeDeck(pairPool(),50,i+1)}))}
  function makeDeck(pool,count,index){if(!pool.length)return [];const n=pool.length;const ordered=seededShuffle(pool,82453+index*997);const start=(Math.max(0,index-1)*count)%n;const result=[];for(let i=0;i<Math.min(count,n);i++)result.push(ordered[(start+i)%n]);return result}
  function renderQuizSetup(){
    const count=availableItems();if(!count)return '<div class="empty"><b>Для этой пары пока нет слов</b>Выберите египетский арабский, русский или английский. Фусха пока заполнена для части слов.</div>';
    const variants=makeQuizVariants();
    return '<section class="setup-card"><h2>Quiz</h2><p>'+esc(pairDescription())+' · из '+count+' доступных карточек выберите набор из 50 заданий. Наборы меняются, чтобы повторение возвращалось.</p><div class="deck-list">'+variants.map(v=>'<button class="deck-button" data-start-quiz="'+v.index+'"><b>Вариант '+(v.index+1)+'</b><small>'+v.items.length+' вопросов · '+esc(topicName(v.items[0]||{id:0}))+'</small></button>').join('')+'</div><button class="btn secondary full" data-random-quiz="1" style="margin-top:10px">Случайные 50</button></section>';
  }
  function makeDictionaryDecks(){const pool=pairPool();const result=[];for(let i=0;i<pool.length;i+=100)result.push(pool.slice(i,i+100));return result}
  function renderDictionarySetup(){
    const pool=pairPool(),decks=makeDictionaryDecks();
    if(!pool.length)return '<div class="empty"><b>Для этой пары пока нет слов</b>Выберите другой язык. Фусха пока заполнена не полностью.</div>';
    return '<section class="setup-card"><h2>Быстрое изучение</h2><p>Один ответ — одна карточка. При правильном выборе откроется следующая и приложение произнесёт новую фразу.</p><div class="hint">Сейчас в выбранной паре: <b>'+pool.length+' карточек</b>. Полных наборов по 100: '+Math.floor(pool.length/100)+(pool.length%100?' · последний набор — '+pool.length%100+' карточек':'')+'.</div><div class="deck-list" style="margin-top:11px">'+decks.map((items,i)=>'<button class="deck-button" data-start-dict="'+i+'"><b>Вариант '+(i+1)+'</b><small>'+items.length+' '+(items.length===1?'карточка':'карточек')+' · '+esc(topicName(items[0]))+'</small></button>').join('')+'</div></section>'+
      '<div class="note-box" style="margin-top:12px">Чтобы здесь появились 30–50 полных вариантов по 100 карточек, словарь нужно расширить проверенными переводами. Сейчас приложение честно показывает только имеющиеся записи.</div>';
  }
  function renderListenSetup(){return '<section class="setup-card"><h2>Слушание</h2><p>Карточка сначала произносится на выбранном языке: <b>'+esc(languageName(state.settings.source))+'</b>. Нажмите ответ. Верный ответ автоматически откроет следующий.</p><div class="hint">Вопросы составляются из '+availableItems()+' доступных карточек языковой пары.</div><button class="btn full" data-start-listen="1" style="margin-top:14px">Начать слушать →</button><button class="btn secondary full" data-listen-errors="1" style="margin-top:8px">Повторить ошибки</button></section>'}
  function renderMatchSetup(){return '<section class="setup-card"><h2>Matching 5×5</h2><p>Сначала приложение произнесёт вслух пять фраз. Нажмите карточку слева, затем соответствующий ответ справа. Нажатие на левую фразу повторяет произношение.</p><div class="hint">В игре используется пара <b>'+esc(pairDescription())+'</b> и ваш выбор ответов: <b>'+styleName()+'</b>.</div><button class="btn full" data-start-match="1" style="margin-top:14px">Начать Matching →</button><button class="btn secondary full" data-match-errors="1" style="margin-top:8px">Собрать Matching из ошибок</button></section>'}
  function styleName(){return state.settings.answerStyle==='picture'?'картинки':state.settings.answerStyle==='both'?'перевод + картинка':'перевод'}
  function renderMore(){return '<div class="section-head"><h2>Ещё разделы</h2><p>'+esc(pairDescription())+'</p></div><div class="more-grid"><button class="more-card" data-open="errors"><span>📝</span>Ошибки<small>'+errorItems().length+' слов для повторения</small></button><button class="more-card" data-open="stats"><span>📈</span>Прогресс<small>'+state.answered+' ответов · '+learnedCount()+' выучено</small></button></div><section class="setup-card"><h2>Произношение</h2><p>На карточках видна подсказка латиницей. Голос выбирает система iPhone/Safari для языка слева. Для более чёткого звучания можно снизить скорость ползунком сверху.</p><button class="btn secondary full" data-speech-test="1">Проверить голос</button><p class="tiny" style="margin-top:10px">При первом запуске устройству нужен интернет. После загрузки сайта на экран «Домой» файлы приложения сохраняются для офлайн-работы. Загруженный голос iOS должен оставаться доступен офлайн.</p></section><section class="setup-card"><h2>Перенос прогресса</h2><p>Версия 3 пробует прочитать прогресс предыдущей версии на этом же iPhone и в том же браузере.</p><button class="btn warn full" data-clear-progress="1">Сбросить прогресс этого устройства</button></section>'}
  function promptMarkup(item){const lang=state.settings.source,text=promptText(item),pron=pronunciation(item);return '<div class="question-box" data-repeat="1" role="button" tabindex="0" aria-label="Повторить произношение"><div class="question-label">'+esc(LANGS[lang].name)+' · нажмите, чтобы повторить</div><div class="question-main '+langClass(lang)+'">'+esc(text)+'</div>'+(pron?'<div class="question-pron">'+esc(pron)+'</div>':'')+'<div class="listen-tip">🔊 Сначала слушайте, затем выбирайте</div></div>'}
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
    if(style==='picture'&&target==='ru'){} 
    let status='';if(selected===item.id)status=correct?'correct':'wrong';else if(selected!=null){if(!correct&&item.id===answerId)status='correct';else status='muted'}
    const pict=style==='picture'||style==='both';
    return '<button class="choice '+(pict?'picture-choice ':'')+(cls==='arabic'?'answer-ar ':'')+status+'" data-answer="'+item.id+'" '+(selected!=null?'disabled':'')+'>'+label+'</button>';
  }
  function errorDetails(item){return '<div class="error-box"><h3>✕ Ошибка</h3><div class="error-parts"><div class="error-part"><small>Египетский арабский · нажмите, чтобы слушать</small><span class="arabic rtl" data-speak-id="'+item.id+'" data-speak-lang="arz">'+esc(item.w)+'</span></div><div class="error-part"><small>Фусха '+(MSA[item.id]?'· нажмите, чтобы слушать':'· ещё не добавлена')+'</small><span class="arabic rtl" '+(MSA[item.id]?'data-speak-id="'+item.id+'" data-speak-lang="arb"':'')+'>'+esc(MSA[item.id]||'—')+'</span></div><div class="error-part"><small>Латиница</small>'+esc(item.l)+'</div><div class="error-part"><small>Русский</small>'+esc(item.r)+'</div><div class="error-part"><small>English</small>'+esc(item.e)+'</div></div></div>'}
  function currentSessionCard(){if(!session)return null;return session.items[session.pos]||null}
  function renderSession(){
    if(!session)return '<div class="empty"><b>Раунд не запущен</b><button class="btn" data-open="home">На главную</button></div>';
    const item=currentSessionCard();if(!item)return renderResult();
    const total=session.items.length,progress=Math.round((session.pos/total)*100);
    const selected=session.selected==null?null:session.selected;
    const choices=session.currentChoices||choicesFor(item,4);session.currentChoices=choices;
    const answered=selected!=null;
    let feedback='';
    if(answered){if(session.lastCorrect){feedback='<div class="feedback good">✓ Правильно. Следующий вопрос откроется автоматически.</div>'}else{feedback='<div class="feedback bad">✕ Пока остаёмся на этом вопросе. Посмотрите правильный ответ и нажмите «Следующий».</div>'+errorDetails(item)}}
    return '<section class="quiz-card"><div class="quiz-top"><span>'+(session.title||'Quiz')+' · '+(session.pos+1)+' / '+total+'</span><span class="progress-track"><i style="width:'+progress+'%"></i></span></div>'+promptMarkup(item)+'<div class="answer-title">Выберите правильный ответ</div><div class="choices">'+choices.map(option=>optionMarkup(option,selected,session.lastCorrect, item.id)).join('')+'</div>'+feedback+'<div class="question-actions"><button class="btn secondary" data-repeat="1">🔊 Повторить</button>'+(answered&&!session.lastCorrect?'<button class="btn" data-next="1">Следующий →</button>':'')+'</div></section>';
  }
  function startQuiz(items,title,kind){
    if(!items.length){toast('В этой паре пока нет карточек');return}
    if(session&&session.advanceTimer)clearTimeout(session.advanceTimer);
    session={items:items.slice(),title:title,kind:kind||'quiz',pos:0,good:0,bad:0,errors:[],selected:null,lastCorrect:false,currentChoices:null};
    setPage('session');renderSessionAndSpeak();
  }
  function renderSessionAndSpeak(){render();const item=currentSessionCard();if(item)speakCard(item)}
  function handleAnswer(id){
    if(!session||session.selected!=null)return;
    const item=currentSessionCard();if(!item)return;
    const correct=Number(id)===item.id;session.selected=Number(id);session.lastCorrect=correct;
    if(correct){session.good++;record(item.id,true,session.kind)}else{session.bad++;session.errors.push(item.id);record(item.id,false,session.kind)}
    render();
    if(correct){session.advanceTimer=setTimeout(()=>advanceSession(),720)}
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
  function wordCard(item,showMistake){return '<div class="word-card"><div class="arabic" data-speak-id="'+item.id+'" data-speak-lang="arz">'+esc(item.w)+' 🔊</div>'+(MSA[item.id]?'<div class="arabic" data-speak-id="'+item.id+'" data-speak-lang="arb">'+esc(MSA[item.id])+' 🔊</div>':'')+'<b>'+esc(item.r)+'</b><small>'+esc(item.e)+' · '+esc(item.l)+(MSA[item.id]?' · فصحى: '+esc(MSA[item.id]):'')+'</small>'+(showMistake?'<span class="error-badge">ошибок: '+rec(item.id).w+'</span>':'')+'</div>'}
  function renderErrors(){const errors=errorItems();if(!errors.length)return '<div class="section-head"><h2>Ошибки</h2></div><div class="empty"><b>Пока всё спокойно 🌱</b>Ошибки появятся здесь, если ответить неверно.</div>';return '<div class="section-head"><h2>Ошибки</h2><span class="counter-chip">'+errors.length+' слов</span></div><div class="btn-row"><button class="btn" data-error-mode="quiz">Quiz ошибок</button><button class="btn secondary" data-error-mode="listen">Слушать ошибки</button></div><div class="card-list">'+errors.map(item=>'<div class="error-row"><div class="error-main"><div class="error-ar" data-speak-id="'+item.id+'">'+esc(item.w)+' 🔊</div><div class="error-translation">'+esc(item.r)+'</div><div class="error-pron">'+esc(item.e)+' · '+esc(item.l)+(MSA[item.id]?' · '+esc(MSA[item.id]):'')+'</div></div><span class="error-badge">ошибок: '+rec(item.id).w+'</span></div>').join('')+'</div>'}
  function renderStats(){
    const pct=state.answered?Math.round(state.correct/state.answered*100):0;const learned=DATA.filter(item=>rec(item.id).learned);
    return '<div class="section-head"><h2>Прогресс</h2><span class="counter-chip">'+esc(pairDescription())+'</span></div><section class="setup-card"><div class="stat-strip" style="grid-template-columns:repeat(2,1fr)"><div class="stat" style="background:#f2efff;color:#292a32;border-color:#eee"><b>'+state.answered+'</b><span>ответов</span></div><div class="stat" style="background:#f2efff;color:#292a32;border-color:#eee"><b>'+pct+'%</b><span>точность</span></div><div class="stat" style="background:#f2efff;color:#292a32;border-color:#eee"><b>'+learned.length+'</b><span>выучено</span></div><div class="stat" style="background:#f2efff;color:#292a32;border-color:#eee"><b>'+errorItems().length+'</b><span>ошибок</span></div></div><p style="margin-top:13px">Результаты хранятся на этом устройстве в браузере. Текущая версия переносит найденные карточки прогресса из прежнего ключа.</p></section><div class="section-head"><h2>Выученные карточки</h2></div>'+(learned.length?'<div class="card-list">'+learned.slice(0,50).map(item=>wordCard(item,false)).join('')+'</div>':'<div class="empty"><b>Пока ни одной</b>Карточка считается выученной после двух верных ответов подряд.</div>');
  }
  function render(){
    const content=$('#content');if(!content)return;
    const views={home:renderHome,quizSetup:renderQuizSetup,dictSetup:renderDictionarySetup,listenSetup:renderListenSetup,matchSetup:renderMatchSetup,session:renderSession,result:renderResult,errors:renderErrors,stats:renderStats,more:renderMore,match:renderMatch};
    content.innerHTML=(views[page]||renderHome)();updateStats();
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
    return '<section class="quiz-card"><div class="quiz-top"><span>Matching · раунд '+s.round+' / 5 · найдено '+s.totalDone+' / 25</span><span class="counter-chip">5 × 5</span></div><p class="tiny">Слева нажмите исходную фразу и послушайте её, затем нажмите перевод или картинку справа. Нажмите фразу слева ещё раз, чтобы повторить.</p><div class="match-grid"><div class="match-col" id="matchLeft">'+s.left.map((id,index)=>{const item=itemById.get(id);const cls=s.matched.has(id)?'good':s.selected===id?'selected':'';return '<button class="match-tile '+(langClass(state.settings.source)==='arabic'?'arabic ':'')+cls+'" data-match-left="'+id+'" '+(s.matched.has(id)?'disabled':'')+'>'+esc(promptText(item))+'</button>'}).join('')+'</div><div class="match-col" id="matchRight">'+s.right.map((id,index)=>{const item=itemById.get(id);const cls=s.rightMatched.has(id)?'good':s.rightSelected===id?'selected':'';return '<button class="match-tile '+cls+'" data-match-right="'+id+'" '+(s.rightMatched.has(id)?'disabled':'')+'>'+matchAnswerMarkup(item)+'</button>'}).join('')+'</div></div>'+ (s.lastResult?'<div class="feedback '+(s.lastResult==='good'?'good':'bad')+'">'+(s.lastResult==='good'?'✓ Пара совпала':'✕ Это другая пара. Попробуйте ещё раз.')+'</div>':'')+'<div class="question-actions"><button class="btn secondary" data-repeat-match="1">🔊 Произнести фразы ещё раз</button></div></section>';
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
    if(target.dataset.speakId!=null){const item=itemById.get(Number(target.dataset.speakId));if(item){const lang=target.dataset.speakLang||'arz';speakText(lang==='arb'?MSA[item.id]:item.v,lang)}return}
    if(target.dataset.clearProgress){if(window.confirm('Удалить прогресс EasyQuizy с этого устройства?')){state=normalizeState({items:{},answered:0,correct:0});save();setPage('home');toast('Прогресс сброшен')}return}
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
    $('#sourceLanguage').addEventListener('change',handleSettingsChange);$('#targetLanguage').addEventListener('change',handleSettingsChange);$('#answerStyle').addEventListener('change',handleSettingsChange);$('#speechRate').addEventListener('input',handleSettingsChange);
    $('#audioRepeat').addEventListener('click',repeatCurrent);
    setupPWA();setPage('home');
  }
  boot();
})();
