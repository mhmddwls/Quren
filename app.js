const TOTAL=604;
const IMAGE_BASE="https://raw.githubusercontent.com/ahmedabdalharith/Quran-Mushaf-Data/main/data/images/hafs-tajweed/";
const surahs=[
["الفاتحة",1],["البقرة",2],["آل عمران",50],["النساء",77],["المائدة",106],["الأنعام",128],["الأعراف",151],["الأنفال",177],["التوبة",187],["يونس",208],["هود",221],["يوسف",235],["الرعد",249],["إبراهيم",255],["الحجر",262],["النحل",267],["الإسراء",282],["الكهف",293],["مريم",305],["طه",312],["الأنبياء",322],["الحج",332],["المؤمنون",342],["النور",350],["الفرقان",359],["الشعراء",367],["النمل",377],["القصص",385],["العنكبوت",396],["الروم",404],["لقمان",411],["السجدة",415],["الأحزاب",418],["سبأ",428],["فاطر",434],["يس",440],["الصافات",446],["ص",453],["الزمر",458],["غافر",467],["فصلت",477],["الشورى",483],["الزخرف",489],["الدخان",496],["الجاثية",499],["الأحقاف",502],["محمد",507],["الفتح",511],["الحجرات",515],["ق",518],["الذاريات",520],["الطور",523],["النجم",526],["القمر",528],["الرحمن",531],["الواقعة",534],["الحديد",537],["المجادلة",542],["الحشر",545],["الممتحنة",549],["الصف",551],["الجمعة",553],["المنافقون",554],["التغابن",556],["الطلاق",558],["التحريم",560],["الملك",562],["القلم",564],["الحاقة",566],["المعارج",568],["نوح",570],["الجن",572],["المزمل",574],["المدثر",575],["القيامة",577],["الإنسان",578],["المرسلات",580],["النبأ",582],["النازعات",583],["عبس",585],["التكوير",586],["الانفطار",587],["المطففين",587],["الانشقاق",589],["البروج",590],["الطارق",591],["الأعلى",591],["الغاشية",592],["الفجر",593],["البلد",594],["الشمس",595],["الليل",595],["الضحى",596],["الشرح",596],["التين",597],["العلق",597],["القدر",598],["البينة",598],["الزلزلة",599],["العاديات",599],["القارعة",600],["التكاثر",600],["العصر",601],["الهمزة",601],["الفيل",601],["قريش",602],["الماعون",602],["الكوثر",602],["الكافرون",603],["النصر",603],["المسد",603],["الإخلاص",604],["الفلق",604],["الناس",604]
];
const juzPages=[1,22,42,62,82,102,121,142,162,182,201,222,242,262,282,302,322,342,362,382,402,422,442,462,482,502,522,542,562,582];
const $=id=>document.getElementById(id);
let page=Number(localStorage.getItem("quran-page")||1),zoom=1;
const img=$("mushafPage");
function pageUrl(n){return IMAGE_BASE+String(n).padStart(3,"0")+".webp"}
function surahForPage(n){let found=surahs[0][0];for(const s of surahs){if(s[1]<=n)found=s[0];else break}return found}
function toast(t){const el=$("toast");el.textContent=t;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2600)}
function updateProgress(){const p=Math.max(1,Math.min(TOTAL,page));$("resumeLabel").textContent=`صفحة ${p} من ${TOTAL}`;$("progressBar").style.width=(p/TOTAL*100)+"%"}
function loadPage(n,save=true){
 page=Math.max(1,Math.min(TOTAL,Number(n)||1));$("pageCurrent").textContent=page;$("pageHeading").textContent=surahForPage(page);$("pageInput").value=page;
 $("loader").style.display="block";img.style.display="none";$("imageStatus").textContent="جارٍ تحميل صورة الصفحة…";
 img.onload=()=>{$("loader").style.display="none";img.style.display="block";img.style.transform=`scale(${zoom})`;$("imageStatus").textContent="تم تحميل الصفحة";};
 img.onerror=()=>{$("loader").textContent="تعذر تحميل الصفحة. تحقق من اتصال الإنترنت ثم أعد المحاولة.";$("imageStatus").textContent="فشل تحميل الصورة";};
 img.src=pageUrl(page);img.alt=`صفحة المصحف رقم ${page}`;
 if(save){localStorage.setItem("quran-page",String(page));updateProgress()}
 $("prevBtn").disabled=page===1;$("nextBtn").disabled=page===TOTAL;
}
function initSelectors(){
 $("surahSelect").innerHTML=surahs.map((s,i)=>`<option value="${s[1]}">${i+1}. ${s[0]} — صفحة ${s[1]}</option>`).join("");
 $("juzSelect").innerHTML=juzPages.map((p,i)=>`<option value="${p}">الجزء ${i+1} — صفحة ${p}</option>`).join("");
}
$("surahSelect").addEventListener("change",e=>loadPage(e.target.value));
$("juzSelect").addEventListener("change",e=>loadPage(e.target.value));
$("goPageBtn").onclick=()=>{const n=Number($("pageInput").value);if(!Number.isInteger(n)||n<1||n>604)return toast("أدخل رقم صفحة من 1 إلى 604");loadPage(n)};
$("pageInput").addEventListener("keydown",e=>{if(e.key==="Enter")$("goPageBtn").click()});
$("prevBtn").onclick=()=>loadPage(page-1);$("nextBtn").onclick=()=>loadPage(page+1);$("resumeBtn").onclick=()=>{loadPage(Number(localStorage.getItem("quran-page")||1));$("reader").scrollIntoView({behavior:"smooth"})};
$("zoomIn").onclick=()=>{zoom=Math.min(2.2,zoom+.15);img.style.transform=`scale(${zoom})`};
$("zoomOut").onclick=()=>{zoom=Math.max(.7,zoom-.15);img.style.transform=`scale(${zoom})`};
$("themeBtn").onclick=()=>{document.body.classList.toggle("dark");localStorage.setItem("quran-dark",document.body.classList.contains("dark")?"1":"0");$("themeBtn").textContent=document.body.classList.contains("dark")?"☀":"☾"};
if(localStorage.getItem("quran-dark")==="1"){document.body.classList.add("dark");$("themeBtn").textContent="☀"}
function getBookmarks(){try{return JSON.parse(localStorage.getItem("quran-bookmarks")||"[]")}catch{return[]}}
function saveBookmarks(a){localStorage.setItem("quran-bookmarks",JSON.stringify(a))}
$("bookmarkBtn").onclick=()=>{let a=getBookmarks();if(!a.includes(page)){a.push(page);a.sort((x,y)=>x-y);saveBookmarks(a);toast(`تم حفظ الصفحة ${page}`)}else toast("هذه الصفحة محفوظة بالفعل")};
function renderBookmarks(){const a=getBookmarks();$("bookmarkList").innerHTML=a.length?a.map(p=>`<div class="bookmark-item"><span>صفحة ${p} · ${surahForPage(p)}</span><div><button data-open="${p}">فتح</button> <button data-del="${p}">حذف</button></div></div>`).join(""):'<p class="notice">لا توجد علامات محفوظة حتى الآن.</p>'}
$("showBookmarks").onclick=()=>{$("bookmarksPanel").hidden=false;renderBookmarks();$("bookmarksPanel").scrollIntoView({behavior:"smooth"})};
$("closeBookmarks").onclick=()=>$("bookmarksPanel").hidden=true;
$("bookmarkList").onclick=e=>{const o=e.target.dataset.open,d=e.target.dataset.del;if(o){loadPage(o);$("reader").scrollIntoView({behavior:"smooth"})}if(d){saveBookmarks(getBookmarks().filter(x=>x!==Number(d)));renderBookmarks()}};
$("downloadAllBtn").onclick=()=>{if(!navigator.serviceWorker?.controller)return toast("افتح التطبيق بعد نشره على GitHub Pages ثم أعد المحاولة");if(!confirm("سيبدأ تخزين صور المصحف الـ604 على جهازك. قد يستهلك مساحة وبيانات إنترنت كبيرة. هل تريد المتابعة؟"))return;navigator.serviceWorker.controller.postMessage({type:"CACHE_ALL"});toast("بدأ التخزين في الخلفية. اترك التطبيق مفتوحًا حتى يكتمل.")};
if("serviceWorker" in navigator){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").then(()=>navigator.serviceWorker.ready).then(()=>{if(navigator.serviceWorker.controller)$("imageStatus").textContent="التخزين المحلي مفعّل"}).catch(()=>{}))}
let touchX=0;$("pageStage").addEventListener("touchstart",e=>touchX=e.changedTouches[0].screenX,{passive:true});$("pageStage").addEventListener("touchend",e=>{const dx=e.changedTouches[0].screenX-touchX;if(Math.abs(dx)>65){if(dx<0)loadPage(page+1);else loadPage(page-1)}},{passive:true});
initSelectors();loadPage(page);
