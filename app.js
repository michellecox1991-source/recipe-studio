// ---- Data model: ingredient = {n:name,a:amount,u:unit,s:scaling l|s|f,g:group,e:estimated,t:text}
// Recipe data is loaded from recipes.json (see the loader at the bottom of this file).
let R=[];
// ---- Scaling engine
const FR={.25:"¼",.5:"½",.75:"¾"};
function frac(v){const w=Math.floor(v),f=v-w;return (w?w:"")+(FR[f]||"")||"¼"}
function amt(i,n,base){
 if(i.a==null)return i.u;
 let f=n/base;
 if(i.s=="s"&&f!=1)f=f>1?1+(f-1)*.75:1-(1-f)*.75;
 let v=i.a*f,u=i.u,out;
 if(u=="g"){const r=v<10?1:v<100?5:v<500?10:25;v=Math.max(r,Math.round(v/r)*r);out=v>=1000?(+(v/1000).toFixed(2))+" kg":v+" g"}
 else if(u=="ml"){const r=v<10?2.5:v<100?5:v<500?25:50;v=Math.max(r,Math.round(v/r)*r);out=v>=1000?(+(v/1000).toFixed(2))+" l":v+" ml"}
 else if(u=="tsp"||u=="tbsp"){v=Math.max(.25,Math.round(v*4)/4);out=frac(v)+" "+u}
 else{const half=i.a%1!=0;v=half?Math.max(.5,Math.round(v*2)/2):Math.max(1,Math.round(v));out=(v%1?frac(v):v)+(u=="pc"?"":" "+u)}
 return (i.e||i.s=="s"?"~":"")+out;
}
// ---- UI
const ICO=[[/water/,"💧"],[/chicken/,"🍗"],[/butter/,"🧈"],[/garlic/,"🧄"],[/bay/,"🍃"],[/rosemary|thyme|parsley/,"🌿"],[/wine/,"🍷"],[/honey/,"🍯"],[/paprika|chilli|cayenne|cajun/,"🌶️"],[/stock/,"🥣"],[/onion/,"🧅"],[/potato/,"🥔"],[/cauliflower/,"🥦"],[/parsnip|carrot/,"🥕"],[/seeds|turmeric/,"🌾"],[/egg/,"🥚"],[/oil/,"🫒"],[/pork|beef|veal|mince/,"🥩"],[/bread/,"🍞"],[/shiitake|mushroom/,"🍄"],[/lentil/,"🫘"],[/leek/,"🥬"],[/lemon/,"🍋"],[/parmesan|cream/,"🧀"],[/tomato/,"🍅"],[/tikka/,"🍛"],[/capsicum/,"🫑"],[/courgette/,"🥒"],[/pasta|rigatoni/,"🍝"],[/pepper|salt/,"🧂"]];
const ico=s=>{const m=ICO.find(x=>x[0].test(s.toLowerCase()));return m?m[1]:"🍽️"};
let cur=0,n=4,ck={};
const $=s=>document.querySelector(s);
// An ingredient may carry an optional short name "sn" that is used inside step text instead of the full list name (round 8).
const fill=(t,r)=>t.replace(/\{(\w+)\}/g,(m,k)=>{const i=r.ing.find(x=>x.id==k);return i?`<b>${amt(i,n,r.base)} ${i.sn||i.n}</b>`:m});
const hm=m=>m>=60?Math.floor(m/60)+" h"+(m%60?" "+m%60+" min":""):m+" min";
function groups(a,k){const o=[];a.forEach(x=>{const g=k(x);let e=o.find(y=>y[0]==g);if(!e)o.push(e=[g,[]]);e[1].push(x)});return o}
function render(){
 const r=R[cur];
 $("#tabs").innerHTML=R.map((x,i)=>`<button class="tab" aria-pressed="${i==cur}" data-r="${i}">${x.title.split(" with ")[0]}</button>`).join("");
 const big=n>r.base*1.5;
 $("#app").innerHTML=`<div class="hero"><div><h1>${r.title}</h1><p class="sub">${r.sub}</p>
 <div class="chips"><span class="chip">Hands-on ${hm(r.active)}</span><span class="chip">Total ${hm(r.total)}</span><span class="chip">Written for ${r.base} people</span></div>
 <div class="por"><b>Cooking for</b>${[2,4,6,8,10].map(p=>`<button class="pb" aria-pressed="${p==n}" data-p="${p}" aria-label="${p} people">${p}</button>`).join("")}</div>
 <button class="go" id="gocook">Start cooking</button></div>
 <div class="photo"><div class="em">${cur?"🍝":"🍲"}</div><div>Your photo goes here</div></div></div>
 ${big?`<p class="note">Bigger batch: use a larger pot and wider pans, and roast or bake in batches. Times stay the same, but heating up takes longer.</p>`:""}
 <p class="est">~ means start with this amount and adjust to taste. Times and amounts marked as estimates were not in the original recipe.</p>
 <div class="cols"><div class="ing"><h2>Ingredients</h2>${groups(r.ing,x=>x.g).map(([g,l],gi)=>`<h3 class="c${gi%5}">${g}</h3><ul>${l.map(i=>{const key=cur+i.id+i.g;return `<li class="${ck[key]?"done":""}"><input type="checkbox" data-k="${key}" ${ck[key]?"checked":""} aria-label="Ready"><span class="ic">${ico(i.n)}</span><span class="a">${amt(i,n,r.base)}</span><span>${i.n}${i.e?' <span class="est">(estimate)</span>':""}</span></li>`}).join("")}</ul>`).join("")}</div>
 <div><h2>Method</h2>${groups(r.st,x=>x[0]).map(([g,l],gi)=>`<h3 class="c${gi%5}">${g}</h3><ol class="st">${l.map(s=>`<li>${fill(s[1],r)}${s[2]?`<span class="tm">${s[2]} min</span>`:""}</li>`).join("")}</ol>`).join("")}</div></div>`;
}
document.addEventListener("click",e=>{
 const t=e.target.closest("[data-r],[data-p],#gocook");if(!t)return;
 if(t.dataset.r!=null){cur=+t.dataset.r;n=[2,4,6,8,10].includes(R[cur].base)?R[cur].base:(R[cur].base>=6?6:4);render()}
 else if(t.dataset.p){n=+t.dataset.p;render()}
 else cookOpen();
});
document.addEventListener("change",e=>{const k=e.target.dataset.k;if(k){ck[k]=e.target.checked;e.target.closest("li").classList.toggle("done",e.target.checked)}});
// ---- Cook mode
let si=0,tid=null,wl=null;
function cookOpen(){si=0;$("#cook").classList.add("on");try{navigator.wakeLock&&navigator.wakeLock.request("screen").then(l=>wl=l).catch(()=>{})}catch(_){}cook()}
function cookClose(){clearInterval(tid);$("#cook").classList.remove("on");try{wl&&wl.release()}catch(_){}}
function cook(){
 const r=R[cur],s=r.st[si];clearInterval(tid);
 $("#cook").innerHTML=`<div class="top"><span>Step ${si+1} of ${r.st.length} · for ${n} people</span><button class="x" id="cx">Close</button></div>
 <div class="body"><div class="g">${s[0]}</div><div class="tx">${fill(s[1],r)}</div>${s[2]?`<button class="tbtn" id="tb">Start ${s[2]} min timer</button>`:""}</div>
 <div class="nav"><button id="pv" ${si?"":"disabled"}>Back</button><button class="nx" id="nx">${si==r.st.length-1?"Done":"Next step"}</button></div>`;
 $("#cx").onclick=cookClose;$("#pv").onclick=()=>{si--;cook()};
 $("#nx").onclick=()=>{si==r.st.length-1?cookClose():(si++,cook())};
 const tb=$("#tb");if(tb)tb.onclick=()=>{let left=s[2]*60;const up=()=>{tb.textContent=Math.floor(left/60)+":"+String(left%60).padStart(2,"0")+" left"};up();
  tid=setInterval(()=>{left--;if(left<=0){clearInterval(tid);tb.textContent="Time is up";try{navigator.vibrate&&navigator.vibrate([300,150,300])}catch(_){}}else up()},1000)};
}
const phm={};
const getPh=()=>{if(phm[cur])return phm[cur];try{return localStorage.getItem("rsph:"+R[cur].title)}catch(_){return null}};
function setPh(f){const rd=new FileReader();rd.onload=()=>{const im=new Image();im.onload=()=>{const s=Math.min(1,1000/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);c.getContext("2d").drawImage(im,0,0,c.width,c.height);const u=c.toDataURL("image/jpeg",.82);phm[cur]=u;try{localStorage.setItem("rsph:"+R[cur].title,u)}catch(_){}render()};im.src=rd.result};rd.readAsDataURL(f)}
document.addEventListener("change",e=>{if(e.target.id=="pf"&&e.target.files[0])setPh(e.target.files[0])});
render=function(){
 const r=R[cur];let k=0;
 $("#tabs").innerHTML=R.map((x,i)=>`<button class="tab" aria-pressed="${i==cur}" data-r="${i}">${x.tab||x.title.split(" with ")[0]}</button>`).join("");
 const big=n>r.base*1.5;
 $("#app").innerHTML=`<article class="pl"><h1>${r.title}</h1><p class="lead">${r.sub}</p>
 <label class="photo">${(()=>{const u=getPh();return (u?`<img src="${u}" alt="">`:`<div>Add a photo of the finished dish</div>`)+`<span class="pbtn">${u?"Change photo":"Add photo"}</span>`})()}<input type="file" accept="image/*" id="pf" hidden></label>
 <h2 class="sec">Hack it!</h2><ul class="hk">${r.hack.map(h=>{const[a,b]=h.split("|");return `<li><b>${a}</b> ${b}</li>`}).join("")}</ul>
 <section class="card"><h2 class="ct"><em>The recipe:</em> ${r.title}</h2><p class="sub">${r.sub}</p>
 <div class="btns"><button class="alt" onclick="window.print()">Print recipe</button></div>
 <div class="meta"><div><span>Servings</span><div class="por">${[2,4,6,8,10].map(p=>`<button class="pb" aria-pressed="${p==n}" data-p="${p}" aria-label="${p} people">${p}</button>`).join("")}</div></div><div><span>Hands-on</span><b>${hm(r.active)}</b></div><div><span>Total</span><b>${hm(r.total)}</b></div><div><span>Steps</span><b>${r.st.length}</b></div></div>
 <div class="nut"><div><span>Calories per portion</span><b>~${r.kcal} kcal</b></div><div><span>Protein per portion</span><b>~${r.pr} g</b></div><p class="est">Rough estimates per portion, calculated from the recipe as written. They do not change with the number of people, and they are not medical advice.</p></div>
 ${big?`<p class="note">Bigger batch: use a larger pot and wider pans, and cook in batches. Times stay the same, but heating up takes longer.</p>`:""}
 <h3 class="h">Ingredients</h3>${groups(r.ing,x=>x.g).map(([g,l])=>`<h4>For the ${g.toLowerCase()}</h4><ul class="in">${l.map(i=>`<li><span class="nm">${i.n}${i.e?' <span class="est">(estimate)</span>':""}</span><b>${amt(i,n,r.base)}</b></li>`).join("")}</ul>`).join("")}
 <h3 class="h">Instructions</h3><ul class="ins">${r.st.map(s=>`<li><b class="sl">Step ${++k}:</b> ${fill(s[1],r)}${s[2]?`<span class="tm">${s[2]} min</span>`:""}</li>`).join("")}</ul>
 <p class="est">~ means start with this amount and adjust to taste.</p></section></article><div class="dock"><button class="go" id="gocook">Start cooking · ${n} people</button></div>`;
};
// Recipe Studio v2: theme, home gallery + filters, shopping list, meal calendar
const MT=["Breakfast","Lunch","Dinner","Snack","Dessert"]; // calendar meal slots (these are NOT browse categories)
// Browse categories. Every recipe lists one or more of these in "cats" in recipes.json (the first is the label on its gallery card).
const CATS=["Breakfast","Soups","Salads & Bowls","Sandwiches","Starters","Main Courses","Pasta & Noodles","Bread & Dough","Desserts","Foundations"];
// Secondary tags (recipes.json "tags"). "Quick Meals" is added automatically to recipes of 60 minutes or less. Vegetarian/Vegan tags feed the dietary filters.
const TAGS=["Quick Meals","Healthy","Meat","Seafood"];
// Which browse categories feed each calendar meal slot. A recipe can also name slots itself with "slots" in recipes.json (light meals, snacks...).
// Foundations and Bread & Dough are not in any slot, so they never appear in the meal planner.
const SLOTS={Breakfast:["Breakfast"],Lunch:["Soups","Salads & Bowls","Sandwiches"],Dinner:["Main Courses","Pasta & Noodles","Starters"],Snack:[],Dessert:["Desserts"]};
const slotsOf=r=>MT.filter(m=>SLOTS[m].some(c=>r.cats.includes(c))||(r.slots||[]).includes(m));
const eligible=m=>R.map((_,i)=>i).filter(i=>slotsOf(R[i]).includes(m));
// Round 9: a recipe's CATEGORY (what it is, `cats`) and its MEAL TYPES (where the planner offers it, `slotsOf`) are separate. These helpers feed the counts and the recipe-page line; they do not change either concept.
const catN=c=>R.filter(r=>r.cats.includes(c)).length,isFound=r=>r.cats.includes("Foundations");
const typeLine=r=>{const t=slotsOf(r);return `<p class="est" id="ci">Category: <b>${r.cats.map(esc).join(", ")}</b> · ${t.length?"Meal type (planner): <b>"+t.join(", ")+"</b>":"Not planned directly; it is used as part of other meals"}</p>`};
// Recipe relationships: a recipe can list the ids of building-block recipes it uses in "uses". "Used in" is worked out from that.
let RI={}; // recipe id -> index in R (built in start())
// Dietary filters (multi-select, a recipe must match every selected one). Judged on the ingredients as written.
// Vegetarian/Vegan come from the "tags" field; gluten-free, dairy-free and lactose-free from the "diet" field in recipes.json; High Protein from "pr".
const HP=25; // grams of protein per person for "High Protein"
const hasD=(r,k)=>(r.diet||[]).includes(k);
const DIETS={"Vegetarian":r=>r.tags.includes("Vegetarian")||r.tags.includes("Vegan"),"Vegan":r=>r.tags.includes("Vegan"),"Gluten-Free":r=>hasD(r,"gluten-free"),"Dairy-Free":r=>hasD(r,"dairy-free"),"Lactose-Free":r=>hasD(r,"lactose-free")||hasD(r,"dairy-free"),"High Protein":r=>r.pr>=HP};
const BANDS=[["Under 300",0,300],["300-500",300,500],["500-700",500,700],["700-1000",700,1000],["1000+",1000,1e9]];
// ---- Chef's tips: added to the recipe page automatically when an ingredient matches
const TIPS=[
 {re:/^garlic cloves$/,text:"Remove the centre shoot (green germ) before using. This reduces bitterness and lingering garlic breath while creating a sweeter, cleaner garlic flavour."},
 {re:/^tomato paste$/,text:"Cook tomato paste for 1-2 minutes before adding liquids. This caramelises natural sugars, removes metallic acidity and deepens flavour."}];
const tipsFor=r=>TIPS.filter(t=>r.ing.some(x=>t.re.test(canon(x.n.replace(/\(.*?\)/g,"").split(",")[0])))).map(t=>t.text);
// ---- Storage helpers (every access guarded)
const ld=(k,d)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(_){return d}};
const sv=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}};
let plan=ld("rs-plan",[]),shop=Object.assign({have:{},ov:{},done:{},man:[]},ld("rs-shop",{}));
const save=()=>{sv("rs-plan",plan);sv("rs-shop",shop)};
const now=new Date();
const S={view:"home",cat:"",mt:"",q:"",ing:"",kc:"",tag:"",diet:[],mo:{y:now.getFullYear(),m:now.getMonth()},sel:null,open:{},pr:0,pm:"Dinner",pp:4};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const pad=x=>String(x).padStart(2,"0"),iso=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
const cap=s=>s?s[0].toUpperCase()+s.slice(1):s;
const dl=d=>new Date(d+"T12:00").toLocaleDateString(undefined,{weekday:"short",day:"numeric",month:"short"});
const SZ=/^(large|small|medium|big)\s+/;
const AL={"brown onion":"brown onions","yellow onion":"brown onions","yellow onions":"brown onions","garlic":"garlic cloves","garlic clove":"garlic cloves","unsalted butter":"butter","raw egg":"eggs","hard-boiled eggs":"eggs","bay leaf":"bay leaves","clove":"cloves","leek":"leeks","egg yolk":"eggs","egg yolks":"eggs","white sugar":"sugar","vegetable oil":"neutral oil","extra-virgin olive oil":"olive oil","fresh mushrooms":"mushrooms","fennel bulb":"fennel bulbs","onion":"brown onions","onions":"brown onions","cooking cream":"cream","rosemary":"fresh rosemary sprigs","warm vegetable or chicken stock":"vegetable or chicken stock"};
const PCW={"brown onions":150,"carrots":100,"parsnips":150,"leeks":150,"pak choi":200},TBG={"butter":14,"plain flour":8,"mustard":15},TBM={"olive oil":15,"neutral oil":15,"soy sauce":15},TSG={"sugar":4,"ground cinnamon":2.6,"sesame seeds":3,"mustard":5};
const canon=s=>{s=s.toLowerCase().replace(/\(.*?\)/g,"").trim().replace(SZ,"");return AL[s]||s};
const SC=["Fruit","Vegetables","Dairy & Eggs","Meat, Fish & Poultry","Bakery","Dry Goods / Pantry","Canned & Jarred Foods","Herbs & Spices","Frozen Foods","Beverages","Alcohol","Miscellaneous"];
const CR=[[/\bberries\b/,8],[/wine|cognac|sherry|\bbeer\b|frangelico|tia maria|\brum\b|baileys/,10],[/\bcoffee\b/,9],[/stock|paste|worcestershire|coconut milk|tikka|crushed pineapple|ketchup|mustard|mayonnaise|capers|cornichons|tabasco/,6],[/dried shiitake|\bflour\b|\bsugar\b|lentil|freekeh|grains|\brice\b|rigatoni|pasta|dukkah|almond|walnut|hazelnut|honey|maple|syrup|\boil\b|vinegar|soy sauce|breadcrumb|fried shallots|baking powder|bicarbonate|custard powder|cocoa|espresso|chocolate|sprinkles|biscuits|vanilla/,5],[/bay leaves|rosemary|thyme|parsley|\bmint\b|\bdill\b|chives|curry leaves|\bherbs?\b|\bsage\b|cumin|paprika|turmeric|^cloves$|cinnamon|nutmeg|peppercorns|chilli flakes|cayenne|cajun|sumac|\bsalt\b|\bpepper\b/,7],[/puff pastry/,8],[/lemon|\blimes?\b|pomegranate|apple|avocado/,0],[/onion|shallot|garlic|cauliflower|parsnip|potato|carrot|leek|squash|mushroom|eggplant|fennel|sprout|courgette|capsicum|chilli|broccolini|peas|kale|tomato|cucumber|celery|artichoke/,1],[/butter|cream|milk|egg|parmesan|gruy|cheese|labneh|yoghurt|cr[eè]me|margarine/,2],[/chicken|pork|beef|veal|mince|pancetta|scallop|salmon|duck|fish/,3],[/baguette|roti|kataifi|bread/,4]];
// Round 8: category rules for the ingredients added with recipes 19-57. Checked first so they win over older, broader rules; names that existed before are unaffected.
CR.unshift([/garlic powder|onion powder|chilli powder|cayenne|allspice|cardamom|ground (cloves|ginger)|five-spice|za.atar|^oregano$|sea salt|middle eastern spice|dried (rosemary|italian)|fresh herbs|thai basil|basil leaves|mint and parsley|galangal/,7],[/carrot buns|ciabatta|flatbread|stale bread/,4],[/chickpeas|black beans|sweetcorn|chopped tomatoes|passata|peeled tomatoes|coconut milk|chipotle|stock cube|ketjap|sriracha|fish sauce|chutney|pesto|sun-dried/,6],[/vinegar|bulgur|orzo|couscous|pearl barley|semolina|flour|yeast|soba|cornflour|sesame seeds|tahini|cranberries|pistachios|peanuts|pine nuts|wholegrain breadcrumbs|brown rice/,5],[/yoghurt|quark|cottage|ricotta|\bfeta\b|^brie$|bocconcini/,2],[/prawns|scampi|cod fillets|prosciutto|bacon|pulled chicken|beef strips|chicken (breast|mince)/,3],[/broccoli|pak choi|spinach|celeriac|edamame|bean sprouts|spring onions|green beans|asparagus|rocket|lettuce|cabbage|sweet potato|tomatoes|cauliflower rice|lemongrass|fresh ginger|white onions/,1],[/\bfigs\b|granny smith/,0]);
const scat=nm=>{const r=CR.find(x=>x[0].test(nm));return r?r[1]:11};
// ---- Ingredient catalogue (round 7: Smart Shopping foundations; metadata only, nothing below changes what the app shows)
// ingredients.json holds one entry per canonical ingredient name: {id, ingredientName, aliases, category, storeDepartment, defaultUnit, pantryItem, shelfLifeDays}.
// ingredientName is exactly what canon() returns, so lines() entries and recipe ingredients resolve to it. AL (above) stays the one place aliases are applied; the catalogue lists the same aliases for reference and auditCatalogue() checks they agree.
// DEPTS is the store-department order (future grouping, shopping mode). The shopping list on screen still uses SC/CR/scat above.
const DEPTS=["Produce","Meat & Poultry","Fish & Seafood","Dairy","Bakery","Dry Goods","Frozen","Condiments","Herbs & Spices","Household"];
const L2D=["Produce","Produce","Dairy","Meat & Poultry","Bakery","Dry Goods","Condiments","Herbs & Spices","Frozen","Dry Goods","Dry Goods","Dry Goods"]; // legacy SC index -> department; fallback for names not in the catalogue
let ING=[],ING_IX={};
function setCatalogue(a){ING=Array.isArray(a)?a:[];ING_IX={};ING.forEach(e=>{ING_IX[e.ingredientName]=e;(e.aliases||[]).forEach(x=>{if(!ING_IX[x])ING_IX[x]=e})})}
const ingStub=n=>canon(String(n).replace(/\(.*?\)/g,"").split(",")[0]); // same reduction lines() applies to a recipe ingredient name
// Metadata for any ingredient name (recipe text, shopping-list name or manual item). Always returns an object; inferred:true means it was not in the catalogue and the department comes from the legacy category rules.
function ingredientInfo(name){const k=ingStub(name);return ING_IX[k]||{id:null,ingredientName:k,aliases:[],category:null,storeDepartment:L2D[scat(k)],defaultUnit:null,pantryItem:false,shelfLifeDays:null,inferred:true}}
const deptOf=name=>ingredientInfo(name).storeDepartment;
// Group any list by store department, in DEPTS order, empty departments left out. nameOf picks the ingredient name from an item (default: a lines() entry).
function groupByDept(list,nameOf=e=>e.nm){const g=DEPTS.map(d=>({dept:d,items:[]}));list.forEach(e=>{const i=DEPTS.indexOf(deptOf(nameOf(e)));g[i<0?DEPTS.indexOf("Dry Goods"):i].items.push(e)});return g.filter(x=>x.items.length)}
// Health check: every recipe ingredient (except tap water) has a catalogue entry, ids are unique, departments are known, catalogue aliases equal AL. Returns lists of problems (all empty = fine).
function auditCatalogue(){const miss=new Set(),ids={},dup=[],bd=[],am=[];
 R.forEach(r=>r.ing.forEach(i=>{const k=ingStub(i.n);if(!ING_IX[k]&&!/^(cold )?water$/.test(k))miss.add(k)})); // tap water is never on the shopping list (see lines()), so it needs no entry
 ING.forEach(e=>{if(ids[e.id])dup.push(e.id);ids[e.id]=1;if(!DEPTS.includes(e.storeDepartment))bd.push(e.ingredientName)});
 Object.keys(AL).forEach(a=>{const e=ING_IX[AL[a]];if(!e||!(e.aliases||[]).includes(a))am.push(a)});
 ING.forEach(e=>(e.aliases||[]).forEach(a=>{if(AL[a]!==e.ingredientName)am.push(a)}));
 return {missing:[...miss],duplicateIds:dup,badDepartments:bd,aliasMismatch:[...new Set(am)]}}
const rnd=(v,u)=>u=="g"||u=="ml"?Math.max(5,Math.round(v/5)*5):(u=="tsp"||u=="tbsp")?Math.max(.25,Math.round(v*4)/4):Math.max(1,Math.ceil(v-1e-9));
const fq=(v,u)=>(+v.toFixed(2))+(u&&u!="pc"?" "+u:"");
const stp=u=>u=="g"||u=="ml"?50:(u=="tsp"||u=="tbsp")?.5:1;
ICO.push([/chocolate|cocoa/,"🍫"],[/scallop|salmon/,"🐟"],[/beer/,"🍺"],[/avocado/,"🥑"],[/pineapple/,"🍍"],[/berries/,"🫐"],[/cucumber|celery/,"🥒"],[/pancetta/,"🥓"],[/sugar|flour|baking|custard|biscuits|cinnamon|vanilla/,"🥄"]);
const ph=i=>phm[i]||(()=>{try{return localStorage.getItem("rsph:"+R[i].title)}catch(_){return null}})();
// ---- Theme
const isDark=()=>(document.documentElement.dataset.theme||(matchMedia("(prefers-color-scheme:dark)").matches?"dark":"light"))=="dark";
function themeUI(){const b=$("#th");if(b)b.textContent=isDark()?"☀️ Light":"🌙 Dark"}
function toggleTheme(){const t=isDark()?"light":"dark";document.documentElement.dataset.theme=t;sv("rs-theme",t);themeUI()}
{const t=ld("rs-theme",null);if(t)document.documentElement.dataset.theme=t}
// ---- Modal
let pend=null;
function modal(h){const m=$("#md");m.querySelector(".bx").innerHTML=h;m.classList.add("on");const b=m.querySelector("button");if(b)b.focus()}
const closeM=()=>$("#md").classList.remove("on");
// ---- Views
const render0=render;
render=function(){draw()};
function tile(i,ov){const u=ph(i),r=R[i];return `<button class="tl" data-open="${i}" style="--h:${i*47%360}" aria-label="Open ${esc(r.title)}">${u?`<img class="ph" src="${u}" alt="">`:`<span class="em" aria-hidden="true">${r.emoji||"🍽️"}</span>`}${ov?`<span class="ov">${r.tab||r.title}</span>`:""}</button>`}
function homeView(){
 const pop=[5,2,4,7].filter(i=>R[i]);
 return `<section class="hero2"><div><h1>Cook, plan and shop in one place.</h1><p class="sub">Browse ${R.length} recipes, plan only the dates you choose and let your shopping list build itself.</p><div class="btns"><button class="go" data-nav="cal">Plan meals</button><button class="alt" data-nav="shop">Shopping list</button></div></div>
 <div><div class="est" style="margin-bottom:6px">Popular dishes</div><div class="col">${pop.map(i=>tile(i,1)).join("")}</div></div></section>
 <h2 class="sec2">Browse by category</h2><div class="cc" id="cc">${CATS.map(c=>`<button data-cat="${c}" aria-pressed="${S.cat==c}">${c} (${catN(c)})</button>`).join("")}</div>
 <h2 class="sec2">Dietary</h2><div class="cc" id="dc" role="group" aria-label="Dietary filters">${Object.keys(DIETS).map(d=>`<button data-diet="${d}" aria-pressed="${S.diet.includes(d)}">${d}</button>`).join("")}</div>
 <p class="est">Select as many as you like; a recipe must match all of them. Based on the ingredients as written, so check labels on stock, sauces, pastes and chocolate. Lactose-free allows butter and long-aged hard cheese. High Protein means ${HP} g or more per person.</p>
 <div class="fb"><label>Recipe name<input class="fi" data-f="q" value="${esc(S.q)}" placeholder="e.g. Lasagna"></label>
 <label>Ingredients (comma separated)<input class="fi" data-f="ing" value="${esc(S.ing)}" placeholder="e.g. chicken, tomato"></label>
 <label>Category<select class="fi" data-f="cat"><option value="">All categories</option>${CATS.map(c=>`<option value="${c}" ${S.cat==c?"selected":""}>${c} (${catN(c)})</option>`).join("")}</select></label>
 <label>Meal type<select class="fi" data-f="mt"><option value="">Any</option>${MT.map(m=>`<option value="${m}" ${S.mt==m?"selected":""}>${m} (${eligible(m).length})</option>`).join("")}</select></label>
 <label>Also tagged<select class="fi" data-f="tag"><option value="">Any</option>${TAGS.map(c=>`<option ${S.tag==c?"selected":""}>${c}</option>`).join("")}</select></label>
 <label>Calories per person<select class="fi" data-f="kc"><option value="">Any</option>${BANDS.map((b,i)=>`<option value="${i}" ${S.kc==i&&S.kc!==""?"selected":""}>${b[0]} kcal</option>`).join("")}</select></label>
 <button class="alt sm" data-act="clr">Clear filters</button></div>
 <p class="est" id="cnt" aria-live="polite"></p><div class="grid" id="gal"></div>`}
function gal(){
 const q=S.q.trim().toLowerCase(),terms=S.ing.toLowerCase().split(/[,;]+/).map(s=>s.trim()).filter(Boolean),b=BANDS[S.kc];
 const ids=R.map((_,i)=>i).filter(i=>{const r=R[i];return(!q||(r.title+" "+(r.tab||"")).toLowerCase().includes(q))&&terms.every(t=>r.ing.some(x=>x.n.toLowerCase().includes(t)))&&(!S.cat||r.cats.includes(S.cat))&&(!S.mt||slotsOf(r).includes(S.mt))&&(!S.tag||r.tags.includes(S.tag))&&(S.kc===""||(r.kcal>=b[1]&&r.kcal<b[2]))&&S.diet.every(d=>DIETS[d](r))}).sort((x,y)=>isFound(R[x])-isFound(R[y])); // building blocks (Foundations) come after the meals
 $("#cnt").textContent=ids.length+" of "+R.length+" recipes";
 document.querySelectorAll("#cc button").forEach(x=>x.setAttribute("aria-pressed",x.dataset.cat==S.cat));
 document.querySelectorAll("#dc button").forEach(x=>x.setAttribute("aria-pressed",S.diet.includes(x.dataset.diet)));
 $("#gal").innerHTML=ids.length?ids.map(i=>{const r=R[i];return `<article class="rc">${tile(i)}<div class="rb"><span class="tg">${r.cats[0]}</span><h3>${r.title}</h3><p class="mt">Prep ${hm(r.active)} · Total ${hm(r.total)}<br>Serves ${r.base} · ~${r.kcal} kcal per person</p><div class="row"><button class="alt sm" data-quick="${i}">Quick view</button><button class="go sm" data-open="${i}">Open</button></div></div></article>`}).join(""):`<div class="emp" style="grid-column:1/-1">No recipes match these filters yet.<br>Try removing a filter.</div>`}
function quick(i){const r=R[i];modal(`<h3>${r.title}</h3><p class="est">${r.sub}</p><p><b>${hm(r.active)}</b> hands-on · <b>${hm(r.total)}</b> total · serves <b>${r.base}</b> · ~${r.kcal} kcal per person</p><h4>Ingredients (for ${r.base})</h4><ul class="in">${r.ing.map(x=>`<li><span class="nm">${esc(x.n)}</span><b>${amt(x,r.base,r.base)}</b></li>`).join("")}</ul><div class="btns"><button class="go" data-open="${i}">Open recipe</button><button class="alt" data-act="x">Close</button></div>`)}
function openR(i){closeM();cur=i;n=[2,4,6,8,10].includes(R[i].base)?R[i].base:(R[i].base>=6?6:4);S.view="recipe";draw(1)}
// ---- Shopping list (derived from the meal plan)
function lines(){
 const m={};
 plan.forEach(p=>{const r=R[p.r];if(!r)return;const lin=p.p/r.base,sf=lin>1?1+(lin-1)*.75:1-(1-lin)*.75;
  r.ing.forEach(i=>{const nm=canon(i.n.replace(/\(.*?\)/g,"").split(",")[0]),fx=i.a==null;if(/^(cold )?water$/.test(nm))return;
   let u=fx?"":i.u,v=fx?null:i.a*(i.s=="s"?sf:lin);if(!fx&&u=="g"&&PCW[nm]){v/=PCW[nm];u="pc"}if(!fx&&u=="tbsp"&&TBG[nm]){v*=TBG[nm];u="g"}if(!fx&&u=="tbsp"&&TBM[nm]){v*=TBM[nm];u="ml"}if(!fx&&u=="tsp"&&TSG[nm]){v*=TSG[nm];u="g"}
   const key=nm+"|"+u,e=m[key]||(m[key]={key,nm,u,fx,t:0,from:[],txt:fx?i.u:""});if(!fx)e.t+=v;
   e.from.push({t:r.tab||r.title,p:p.p,v,d:p.d,u,txt:i.u})})});
 // Round 8: when one ingredient appears in teaspoons, tablespoons and millilitres, fold them into one line (tsp -> tbsp -> ml). Does nothing when an ingredient uses only one of them.
 const FV={tsp:5,tbsp:15,ml:1},FR=["ml","tbsp","tsp"];
 ["tsp","tbsp"].forEach(u0=>Object.values(m).filter(e=>e.u==u0&&!e.fx).forEach(e=>{const to=FR.find(u=>FR.indexOf(u)<FR.indexOf(u0)&&m[e.nm+"|"+u]&&!m[e.nm+"|"+u].fx&&!m[e.nm+"|"+u].gone);if(to){const t=m[e.nm+"|"+to];t.t+=e.t*FV[u0]/FV[to];t.from.push(...e.from);e.gone=1}}));
 const A=Object.values(m);A.filter(e=>e.fx).forEach(e=>{const t=A.find(x=>!x.fx&&x.nm==e.nm);if(t){t.from.push(...e.from);e.gone=1}});
 return A.filter(e=>!e.gone).map(e=>(e.t=e.fx?0:rnd(e.t,e.u),e)).sort((a,b)=>a.nm.localeCompare(b.nm))}
const qty=(key,q,u)=>`<div class="qty"><button data-act="dec" data-key="${esc(key)}" aria-label="Decrease">−</button><input class="fi qi" type="number" min="0" step="any" value="${q}" data-qk="${esc(key)}" aria-label="Quantity"><span class="un">${u=="pc"?"pcs":esc(u||"")}</span><button data-act="inc" data-key="${esc(key)}" aria-label="Increase">+</button></div>`;
function shopView(){
 const L=lines(),act=L.filter(e=>!shop.have[e.key]),home=L.filter(e=>shop.have[e.key]);
 const row=e=>{const ed=shop.ov[e.key]!=null,q=ed?shop.ov[e.key]:e.t,op=S.open[e.key],k=esc(e.key);
  return `<li class="si ${shop.done[e.key]?"done":""}"><input type="checkbox" data-sc="${k}" ${shop.done[e.key]?"checked":""} aria-label="Bought ${esc(e.nm)}"><div class="sn"><button class="lnk" data-act="trace" data-key="${k}" aria-expanded="${!!op}">${esc(cap(e.nm))}</button>${ed?` <span class="est">(edited) <button class="lnk" data-act="reset" data-key="${k}">reset</button></span>`:""}${e.fx?` <span class="est">(${esc(e.txt)})</span>`:""}</div>${e.fx?"":qty(e.key,q,e.u)}<button class="alt sm" data-act="have" data-key="${k}">Have it</button>${op?`<div class="tr"><b>Used for:</b><br>${e.from.map(f=>`${esc(f.t)} (${f.p} servings, ${dl(f.d)}): ${f.v==null?esc(f.txt):fq(rnd(f.v,f.u),f.u)}`).join("<br>")}</div>`:""}</li>`};
 const man=m=>`<li class="si ${shop.done["m:"+m.id]?"done":""}"><input type="checkbox" data-sc="m:${m.id}" ${shop.done["m:"+m.id]?"checked":""} aria-label="Bought ${esc(m.name)}"><div class="sn"><b>${esc(m.name)}</b> <span class="est">Added by you${m.note?" · "+esc(m.note):""}</span></div>${m.q!=null?qty("m:"+m.id,m.q,m.u):""}<button class="alt sm" data-act="delm" data-key="${m.id}">Remove</button></li>`;
 const G=SC.map(()=>[]);
 act.forEach(e=>G[scat(e.nm)].push({n:e.nm,h:row(e)}));shop.man.forEach(m=>G[scat(canon(m.name))].push({n:m.name.toLowerCase(),h:man(m)}));
 const list=G.map((g,i)=>g.length?`<section class="cg"><h3 class="cat">${SC[i]}</h3><ul class="l">${g.sort((a,b)=>a.n.localeCompare(b.n)).map(x=>x.h).join("")}</ul></section>`:"").join("");
 return `<h2>Shopping list</h2><p class="est">Built automatically from ${plan.length} planned meal${plan.length==1?"":"s"}. Duplicates are combined and amounts follow the servings you chose. Tap an ingredient to see where it is used. <button class="lnk" data-act="txt">Copy as text</button></p>
 <div class="row" style="margin:6px 0 14px"><button class="alt sm" data-act="clrshop" ${plan.length||shop.man.length||Object.keys(shop.have).length?"":"disabled"}>Clear Shopping List</button></div>
 <div class="fb"><label>Item<input class="fi" id="mn" placeholder="e.g. Milk"></label><label>Quantity<input class="fi" id="mq" type="number" min="0" step="any" placeholder="2"></label><label>Unit<input class="fi" id="mu" placeholder="litres"></label><label>Note<input class="fi" id="mt" placeholder="optional"></label><button class="go sm" data-act="addm">Add item</button></div>
 ${act.length||shop.man.length?list:`<div class="emp">Your list is empty.<br>Plan meals in the calendar and the ingredients appear here.<div class="btns" style="justify-content:center"><button class="go" data-nav="cal">Open Meal Calendar</button></div></div>`}
 ${home.length?`<details><summary>Already at home (${home.length})</summary><ul class="l" style="margin-top:10px">${home.map(e=>`<li class="si"><div class="sn">${esc(cap(e.nm))}</div><button class="alt sm" data-act="unhave" data-key="${esc(e.key)}">Put back on list</button></li>`).join("")}</ul></details>`:""}`}
function shopTxt(){
 const L=lines().filter(e=>!shop.have[e.key]&&!shop.done[e.key]),G=SC.map(()=>[]);
 L.forEach(e=>{const q=shop.ov[e.key]!=null?shop.ov[e.key]:e.t;G[scat(e.nm)].push(cap(e.nm)+(e.fx?" ("+e.txt+")":" – "+fq(q,e.u)))});
 shop.man.filter(m=>!shop.done["m:"+m.id]).forEach(m=>G[scat(canon(m.name))].push(cap(m.name)+(m.q!=null?" – "+fq(m.q,m.u):"")+(m.note?" ("+m.note+")":"")));
 return G.map((g,i)=>g.length?SC[i]+"\n"+g.sort().map(x=>"- "+x).join("\n"):"").filter(Boolean).join("\n\n")}
// ---- Meal calendar
const weekOf=k=>{const d=new Date(k+"T12:00");d.setDate(d.getDate()-(d.getDay()+6)%7);return Array.from({length:7},(_,i)=>{const x=new Date(d);x.setDate(d.getDate()+i);return iso(x)})}; // Monday to Sunday, like the calendar grid
function recOpts(m){const nm=i=>(R[i].tab||R[i].title).toLowerCase(),el=eligible(m).sort((a,b)=>nm(a).localeCompare(nm(b)));if(!el.length)return `<option value="">No ${m.toLowerCase()} recipes yet</option>`;
 const o=i=>`<option value="${i}" ${i==S.pr?"selected":""}>${esc(R[i].tab||R[i].title)}</option>`,rk=c=>{const k=SLOTS[m].indexOf(c);return k<0?99:k},
  g=groups(el,i=>R[i].cats.find(c=>SLOTS[m].includes(c))||m).sort((a,b)=>rk(a[0])-rk(b[0]));
 return g.length>1?g.map(([c,l])=>`<optgroup label="${esc(c)}">${l.map(o).join("")}</optgroup>`).join(""):el.map(o).join("")}
function calView(){
 const {y,m}=S.mo,off=(new Date(y,m,1).getDay()+6)%7,dim=new Date(y,m+1,0).getDate(),td=iso(now);
 let cells=["Mo","Tu","We","Th","Fr","Sa","Su"].map(x=>`<div class="dh">${x}</div>`).join("")+"<span></span>".repeat(off);
 for(let d=1;d<=dim;d++){const k=y+"-"+pad(m+1)+"-"+pad(d),c=plan.filter(p=>p.d==k).length;cells+=`<button class="dy ${k==S.sel?"sel":""} ${k==td?"td":""}" data-day="${k}" aria-label="${dl(k)}, ${c} planned">${d}${c?`<span class="dt">${"•".repeat(Math.min(c,3))}</span>`:""}</button>`}
 const opt=(a,v)=>a.map(x=>`<option ${x==v?"selected":""}>${x}</option>`).join(""),people=[1,2,3,4,5,6,7,8,9,10,11,12];
 const el=eligible(S.pm);if(!el.includes(S.pr))S.pr=el.length?el[0]:null;
 const wk=S.sel?weekOf(S.sel):[],cw=plan.filter(p=>wk.includes(p.d)).length,clearBtns=S.sel?`<div class="row" style="margin:10px 0"><button class="alt sm" data-act="clrday" ${plan.some(p=>p.d==S.sel)?"":"disabled"}>Clear Day</button><button class="alt sm" data-act="clrweek" ${cw?"":"disabled"}>Clear Week</button></div>`:"";
 const day=S.sel?plan.filter(p=>p.d==S.sel).sort((a,b)=>MT.indexOf(a.m)-MT.indexOf(b.m)):[];
 const side=!S.sel?`<p class="est">Pick a date to plan. Only the dates you choose are planned.</p>`:`<h3 style="margin-top:0">${dl(S.sel)}</h3>${day.length?`<ul class="l">${day.map(p=>`<li class="si"><span class="mc">${p.m}</span><div class="sn"><b>${R[p.r].tab||R[p.r].title}</b></div><label class="est">People <select class="fi" style="width:auto" data-pp="${p.id}">${opt(people,p.p)}</select></label><button class="alt sm ic" data-act="del" data-key="${p.id}" aria-label="Remove ${p.m}: ${esc(R[p.r].tab||R[p.r].title)}" title="Remove">🗑</button></li>`).join("")}</ul>`:`<p class="est">Nothing planned for this date yet.</p>`}
 ${clearBtns}<div class="fb"><label>Meal type<select class="fi" data-ps="pm">${opt(MT,S.pm)}</select></label><label>Recipe<select class="fi" data-ps="pr">${recOpts(S.pm)}</select></label><label>People<select class="fi" data-ps="pp">${opt(people,S.pp)}</select></label><button class="go sm" data-act="add" ${el.length?"":"disabled"}>Add to plan</button></div><p class="est">Ingredients scale to the people count and join your shopping list automatically.</p>`;
 return `<h2>Meal calendar</h2><div class="cl2"><div><div class="mh"><button class="alt sm" data-act="mo" data-key="-1" aria-label="Previous month">‹</button><h2>${new Date(y,m,1).toLocaleDateString(undefined,{month:"long",year:"numeric"})}</h2><button class="alt sm" data-act="mo" data-key="1" aria-label="Next month">›</button></div><div class="cal">${cells}</div></div><div>${side}</div></div>`}
function relHtml(r){
 const lk=i=>`<button class="alt sm" data-open="${i}">${esc(R[i].tab||R[i].title)}</button>`,
  used=R.map((_,i)=>i).filter(i=>(R[i].uses||[]).includes(r.id)),made=(r.uses||[]).map(id=>RI[id]).filter(i=>i!=null);
 return(made.length?`<div class="rel"><b>Made with</b>${made.map(lk).join("")}</div>`:"")+(used.length?`<div class="rel"><b>Used in</b>${used.map(lk).join("")}</div>`:"")}
// ---- Router
function draw(top){
 document.querySelectorAll("#nv .tab").forEach(b=>{const v=b.dataset.nav;b.setAttribute("aria-pressed",v==(S.view=="recipe"?"home":S.view))});
 const sb=$("#nv [data-nav=shop]");if(sb){const c=lines().filter(e=>!shop.have[e.key]).length+shop.man.length;sb.textContent="Shopping List"+(c?" ("+c+")":"")}
 const a=$("#app");
 if(S.view=="recipe"){render0();const w=R[cur].warn,hh=a.querySelector(".lead");if(hh)hh.insertAdjacentHTML("afterend",typeLine(R[cur]));if(w&&hh)hh.insertAdjacentHTML("afterend",`<p class="note"><b>${esc(w)}</b></p>`);const rl=relHtml(R[cur]),tp=tipsFor(R[cur]),ih=[...a.querySelectorAll("h3.h")].find(h=>h.textContent=="Instructions");if(rl&&ih)ih.insertAdjacentHTML("beforebegin",rl);if(tp.length&&ih)ih.insertAdjacentHTML("beforebegin",tp.map(t=>`<p class="note tip"><b>Chef’s Tip:</b> ${esc(t)}</p>`).join(""));const b=$(".pbtn");if(b)b.textContent=ph(cur)?"Change recipe image":"Add recipe image";a.insertAdjacentHTML("afterbegin",`<div class="pl row" style="margin-bottom:12px"><button class="alt sm" data-nav="home">← All recipes</button>${slotsOf(R[cur]).length?`<button class="alt sm" data-act="planit">Plan this meal</button>`:""}</div>`)}
 else a.innerHTML=S.view=="shop"?shopView():S.view=="cal"?calView():homeView();
 if(S.view=="home")gal();
 if(top)scrollTo(0,0)}
// ---- Image replace with preview before saving
const setPh0=setPh;
setPh=function(f){pend=f;modal(`<h3>Preview new image</h3><img class="pv" src="${URL.createObjectURL(f)}" alt="Preview"><div class="btns"><button class="go" data-act="savephoto">Save image</button><button class="alt" data-act="x">Cancel</button></div>`)};
// ---- Events
function setQ(key,v){v=Math.max(0,+(+v).toFixed(2));if(isNaN(v))return;if(key.startsWith("m:")){const x=shop.man.find(m=>"m:"+m.id==key);if(x)x.q=v}else shop.ov[key]=v}
function curQ(key){if(key.startsWith("m:"))return(shop.man.find(m=>"m:"+m.id==key)||{}).q||0;const e=lines().find(l=>l.key==key);return shop.ov[key]!=null?shop.ov[key]:e?e.t:0}
function unitOf(key){if(key.startsWith("m:"))return(shop.man.find(m=>"m:"+m.id==key)||{}).u;return key.split("|")[1]}
document.addEventListener("click",e=>{
 const t=e.target.closest("[data-act],[data-open],[data-quick],[data-cat],[data-diet],[data-day],[data-nav],#md");if(!t)return;const d=t.dataset;
 if(t.id=="md"){if(e.target===t)closeM();return}
 if(d.nav){S.view=d.nav;draw(1)}
 else if(d.open!=null)openR(+d.open);
 else if(d.quick!=null)quick(+d.quick);
 else if(d.cat){S.cat=S.cat==d.cat?"":d.cat;const s=$("[data-f=cat]");if(s)s.value=S.cat;gal()}
 else if(d.diet){S.diet=S.diet.includes(d.diet)?S.diet.filter(x=>x!=d.diet):[...S.diet,d.diet];gal()}
 else if(d.day){S.sel=d.day;draw()}
 else{const a=d.act,k=d.key;
  if(a=="x")closeM();
  else if(a=="savephoto"){closeM();if(pend)setPh0(pend)}
  else if(a=="theme")toggleTheme();
  else if(a=="txt")modal(`<h3>Shopping list</h3><textarea class="fi" id="stx" rows="14" readonly>${esc(shopTxt())}</textarea><div class="btns"><button class="go" data-act="cptxt">Copy</button><button class="alt" data-act="x">Close</button></div>`);
  else if(a=="cptxt"){const t=$("#stx");t.select();try{navigator.clipboard.writeText(t.value)}catch(_){try{document.execCommand("copy")}catch(_){}}t.blur()}
  else if(a=="home"){S.view="home";draw(1)}
  else if(a=="planit"){S.pr=cur;const sl=slotsOf(R[cur]);if(!sl.includes(S.pm))S.pm=sl[0];S.view="cal";draw(1)}
  else if(a=="clr"){S.q=S.ing=S.cat=S.mt=S.kc=S.tag="";S.diet=[];draw()}
  else if(a=="clrday"){plan=plan.filter(p=>p.d!=S.sel);save();draw()}
  else if(a=="clrweek"){const w=weekOf(S.sel),c=plan.filter(p=>w.includes(p.d)).length;modal(`<h3>Clear this week?</h3><p>This removes ${c} planned meal${c==1?"":"s"} from ${dl(w[0])} to ${dl(w[6])}. Other weeks are not affected.</p><div class="btns"><button class="alt" data-act="x">Cancel</button><button class="go" data-act="clrweek2" data-key="${w[0]}">Clear week</button></div>`)}
  else if(a=="clrweek2"){const w=weekOf(k);plan=plan.filter(p=>!w.includes(p.d));closeM();save();draw()}
  else if(a=="clrshop"){const c=plan.length,m=shop.man.length;modal(`<h3>Clear the shopping list?</h3><p>The list is built from your meal plan, so this also removes the ${c} planned meal${c==1?"":"s"} from the calendar. Your ${m} manual item${m==1?"":"s"}, ticks and quantity changes are cleared too. This cannot be undone.</p><div class="btns"><button class="alt" data-act="x">Cancel</button><button class="go" data-act="clrshop2">Clear shopping list</button></div>`)}
  else if(a=="clrshop2"){plan=[];shop={have:{},ov:{},done:{},man:[]};closeM();save();draw()}
  else{
   if(a=="trace")S.open[k]=!S.open[k];
   else if(a=="have")shop.have[k]=true;
   else if(a=="unhave")delete shop.have[k];
   else if(a=="inc"||a=="dec")setQ(k,curQ(k)+(a=="inc"?1:-1)*stp(unitOf(k)));
   else if(a=="reset")delete shop.ov[k];
   else if(a=="delm")shop.man=shop.man.filter(m=>m.id!=k);
   else if(a=="addm"){const nm=$("#mn").value.trim();if(!nm){$("#mn").focus();return}const q=$("#mq").value;shop.man.push({id:Date.now(),name:nm,q:q===""?null:+q,u:$("#mu").value.trim(),note:$("#mt").value.trim()})}
   else if(a=="add"){if(!S.sel||S.pr==null||!eligible(S.pm).includes(+S.pr))return;plan.push({id:Date.now(),d:S.sel,r:+S.pr,rid:R[+S.pr].id,m:S.pm,p:+S.pp})}
   else if(a=="del")plan=plan.filter(p=>p.id!=k);
   else if(a=="mo"){let{y,m}=S.mo;m+=+k;if(m<0){m=11;y--}if(m>11){m=0;y++}S.mo={y,m}}
   save();draw()}}
});
document.addEventListener("input",e=>{const f=e.target.dataset.f;if(!f)return;S[f]=e.target.value;gal()});
document.addEventListener("change",e=>{const t=e.target,d=t.dataset;
 if(d.sc!=null){shop.done[d.sc]=t.checked;save();draw()}
 else if(d.qk){setQ(d.qk,t.value);save();draw()}
 else if(d.pp){const p=plan.find(x=>x.id==d.pp);if(p)p.p=+t.value;save();draw()}
 else if(d.ps){S[d.ps]=d.ps=="pm"?t.value:+t.value;if(d.ps=="pm")draw()}});
document.addEventListener("keydown",e=>{if(e.key=="Escape")closeM()});
// ---- Start: runs once recipes.json has loaded (these statements ran at load time in the single-file version)
function start(){
render0();
R.forEach(r=>{r.cats=r.cats||[];r.tags=[...(r.tags||[])];if(r.total<=60&&!r.tags.includes("Quick Meals"))r.tags.push("Quick Meals")});
RI=Object.fromEntries(R.map((r,i)=>[r.id,i]));
// Saved plans point at recipes by stable id (rid); the index r is recomputed here, so adding or reordering recipes cannot break them. Older plans without rid are upgraded; entries whose recipe no longer exists are dropped.
plan=plan.map(p=>{if(p.rid==null&&R[p.r])p.rid=R[p.r].id;const i=RI[p.rid];if(i==null)return null;p.r=i;return p}).filter(Boolean);save();
// ---- Init
$(".brand").outerHTML=`<header class="hd"><div class="brand">Recipe Studio</div><button class="alt sm" id="th" data-act="theme" aria-label="Switch between light and dark mode"></button></header><nav class="tabs nv" id="nv" aria-label="Main"><button class="tab" data-nav="home">Recipes</button><button class="tab" data-nav="shop">Shopping List</button><button class="tab" data-nav="cal">Meal Calendar</button></nav>`;
document.body.insertAdjacentHTML("beforeend",`<div id="md" role="dialog" aria-modal="true"><div class="bx"></div></div>`);
themeUI();draw();
if(ING.length){const a=auditCatalogue();if(Object.values(a).some(x=>x.length))console.warn("ingredients.json audit:",a)}else console.warn("ingredients.json not loaded; the app works without it (shopping list unchanged).");
}
// ---- Load recipes.json, then start
const getJ=u=>fetch(u).then(r=>{if(!r.ok)throw new Error("HTTP "+r.status);return r.json()});
// ingredients.json is optional: if it is missing or broken the app still starts and the shopping list is unchanged.
Promise.all([getJ("recipes.json"),getJ("ingredients.json").catch(e=>{console.warn("Could not load ingredients.json",e);return[]})]).then(([d,ig])=>{R=d;setCatalogue(ig);start()}).catch(err=>{
 console.error("Could not load recipes.json",err);
 $("#app").innerHTML=`<p class="emp">Could not load recipes.json. Open this app through a web server (for example <b>python3 -m http.server</b>) instead of double-clicking index.html.</p>`;
});
