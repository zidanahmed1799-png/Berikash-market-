let products=[];
let cart=JSON.parse(localStorage.getItem("bm_cart")||"[]");
let activeCategory="All";
const $=s=>document.querySelector(s);
function save(){localStorage.setItem("bm_cart",JSON.stringify(cart))}
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2600)}
function renderProducts(){
 const term=$("#search").value.toLowerCase();
 const list=products.filter(p=>(activeCategory==="All"||p.category===activeCategory)&&((p.name||"")+" "+(p.description||"")).toLowerCase().includes(term));
 $("#products").innerHTML=list.length?list.map(p=>`<article class="product"><div class="product-art">${p.image_url?`<img src="${escapeHtml(p.image_url)}" alt="${escapeHtml(p.name)}" loading="lazy">`:(p.icon||"📦")}</div><div class="product-info"><small>${escapeHtml(p.category||"OTHER").toUpperCase()}</small><h3>${escapeHtml(p.name)}</h3><p>${escapeHtml(p.description||"")}</p><div class="price-row"><span class="price">${escapeHtml(p.currency||"USD")} ${Number(p.price).toFixed(2)}</span><button class="small-button" data-add="${escapeHtml(p.id)}">Add to cart</button></div></div></article>`).join(""):`<p>No active products yet. Sign in as a seller and publish the first listing.</p>`;
 document.querySelectorAll("[data-add]").forEach(b=>b.onclick=()=>{cart.push(String(b.dataset.add));save();updateCart();toast("Added to cart")});
}
async function loadSupabaseProducts(client){
 const host=$("#products");
 try{
  const {data,error}=await client.from("products").select("id,title,description,category,price,currency,image_url,status,created_at").eq("status","active").order("created_at",{ascending:false});
  if(error)throw error;
  products=(data||[]).map(p=>({id:p.id,name:p.title,description:p.description,category:p.category,price:p.price,currency:p.currency||"USD",image_url:p.image_url,icon:({Electronics:"🔌",Fashion:"🧥",Home:"🛋️",Other:"📦"})[p.category]||"📦"}));
  renderProducts();
 }catch(err){
  host.innerHTML=`<p>Could not load products: ${escapeHtml(err.message||"Please try again.")}</p>`;
  console.error("Berikash product loading:",err);
 }
}
function updateCart(){$("#cartCount").textContent=cart.length}
$("#search").addEventListener("input",renderProducts);
$("#productImage").addEventListener("change",e=>{const file=e.target.files&&e.target.files[0],preview=$("#imagePreview");if(!file){preview.hidden=true;return}if(file.size>5*1024*1024){e.target.value="";preview.hidden=true;toast("Photo must be 5 MB or smaller.");return}preview.src=URL.createObjectURL(file);preview.hidden=false});
$("#filters").addEventListener("click",e=>{if(e.target.dataset.cat){activeCategory=e.target.dataset.cat;document.querySelectorAll("#filters button").forEach(b=>b.classList.toggle("active",b===e.target));renderProducts()}});
$("#sellForm").addEventListener("submit",async e=>{
 e.preventDefault();
 const client=window.BERIKASH_AUTH;
 if(!client){toast("Authentication is not available. Reload and try again.");return}
 const {data:{session},error:sessionError}=await client.auth.getSession();
 if(sessionError||!session){toast("Please sign in before publishing a product.");$("#authDialog").showModal();return}
 const f=new FormData(e.target);
 const imageFile=f.get("product_image");
 if(!(imageFile instanceof File)||!imageFile.size){toast("Please choose a product photo.");return}
 if(imageFile.size>5*1024*1024){toast("Photo must be 5 MB or smaller.");return}
 const allowedTypes=["image/jpeg","image/png","image/webp"];
 if(!allowedTypes.includes(imageFile.type)){toast("Choose a JPG, PNG or WebP photo.");return}
 const submit=e.target.querySelector('button[type="submit"]');submit.disabled=true;
 let uploadedPath=null;
 try{
  const ext=({"image/jpeg":"jpg","image/png":"png","image/webp":"webp"})[imageFile.type];
  uploadedPath=`${session.user.id}/${crypto.randomUUID()}.${ext}`;
  const {error:uploadError}=await client.storage.from("product-images").upload(uploadedPath,imageFile,{contentType:imageFile.type,upsert:false});
  if(uploadError)throw uploadError;
  const {data:publicData}=client.storage.from("product-images").getPublicUrl(uploadedPath);
  const record={seller_id:session.user.id,title:String(f.get("name")||"").trim(),price:Number(f.get("price")),category:String(f.get("category")),description:String(f.get("description")||""),currency:"USD",image_url:publicData.publicUrl,status:"active"};
  const {error}=await client.from("products").insert(record);
  if(error)throw error;
  e.target.reset();const preview=$("#imagePreview");preview.hidden=true;preview.removeAttribute("src");await loadSupabaseProducts(client);toast("Product and photo published.");
 }catch(err){if(uploadedPath)await client.storage.from("product-images").remove([uploadedPath]).catch(()=>{});toast("Could not publish: "+(err.message||"Please try again."));console.error("Berikash product publishing:",err)}
 finally{submit.disabled=false}
});
$("#cartButton").onclick=()=>{$("#cartItems").innerHTML=cart.length?cart.map(id=>{const p=products.find(x=>String(x.id)===String(id));return p?`<p>${escapeHtml(p.name)} — ${escapeHtml(p.currency||"USD")} ${Number(p.price).toFixed(2)}</p>`:""}).join("")||"<p>Your cart items are no longer available.</p>":"<p>Your cart is empty.</p>";$("#cartDialog").showModal()};
$("#closeCart").onclick=()=>$("#cartDialog").close();
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
renderProducts();updateCart();
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function renderAuctions(){
 const auctions=[{id:1,name:"Collector's Camera",bid:185,icon:"📷",ends:"Demo auction"},{id:2,name:"Designer Handbag",bid:240,icon:"👜",ends:"Demo auction"},{id:3,name:"Vintage Guitar",bid:320,icon:"🎸",ends:"Demo auction"}];
 $("#auctionsGrid").innerHTML=auctions.map(a=>`<article class="auction"><div class="auction-icon">${a.icon}</div><p>FEATURED AUCTION</p><h3>${a.name}</h3><p>Current demo bid</p><strong>$<span id="bid${a.id}">${a.bid}</span></strong><br><button class="small-button" data-bid="${a.id}">Place demo bid +$5</button><p class="form-note">Simulation only — no real bids or payments.</p></article>`).join("");
 document.querySelectorAll("[data-bid]").forEach(b=>b.onclick=()=>{const id=b.dataset.bid;const el=$("#bid"+id);el.textContent=(Number(el.textContent)+5).toFixed(2);toast("Demo bid updated")});
}
renderAuctions();

// Authentication dialog and tab switching. Email auth is connected below.
const authDialog = document.querySelector("#authDialog");
document.querySelector("#authButton").onclick = () => authDialog.showModal();
document.querySelector("#closeAuth").onclick = () => authDialog.close();
document.querySelectorAll("[data-auth-tab]").forEach(btn => btn.onclick = () => {
  document.querySelectorAll("[data-auth-tab]").forEach(b => b.classList.toggle("active", b === btn));
  document.querySelector("#emailAuth").hidden = btn.dataset.authTab !== "email";
  document.querySelector("#phoneAuth").hidden = btn.dataset.authTab !== "phone";
});
document.querySelector("#phoneAuth").addEventListener("submit", e => {
  e.preventDefault(); toast("Phone OTP is not configured yet. Please use email for now.");
});

const BM_LANGS = {"en": {"signin": "Sign in / Register", "navMarket": "Market", "navAuctions": "Auctions", "navSell": "Sell an item", "eyebrow": "A WORLD OF OPPORTUNITY", "heroTitle": "Discover more.", "heroEm": "Trade smarter.", "heroDesc": "Shop unique finds, list your products, and take part in exciting auctions — all in one marketplace.", "explore": "Explore market", "exploreAuctions": "Explore auctions →", "oneMarket": "One marketplace", "browseAnytime": "Browse anytime", "registrationFee": "Registration fee", "curated": "CURATED FOR YOU", "marketTitle": "Explore the market", "search": "Search products…", "all": "All", "electronics": "Electronics", "fashion": "Fashion", "home": "Home", "other": "Other", "dontMiss": "DON'T MISS OUT", "auctionTitle": "Live auctions", "sellEyebrow": "SELL WITH BERIKASH", "sellTitle": "Your items deserve", "sellEm": "a bigger audience.", "listProduct": "List a product", "productName": "Product name", "priceUsd": "Price (USD)", "category": "Category", "shortDesc": "Short description", "publish": "Publish listing", "footer": "© 2026 Berikash Market · MVP Preview", "welcome": "Welcome to Berikash", "authInfo": "Choose how you want to sign in. Verification is not connected yet.", "emailPassword": "Email & Password", "phoneOtp": "Phone OTP", "continueEmail": "Continue with email", "requestOtp": "Request OTP (demo)"}, "am": {"signin": "ግባ / ተመዝገብ", "navMarket": "ገበያ", "navAuctions": "ጨረታዎች", "navSell": "እቃ ሽጥ", "eyebrow": "የእድል ዓለም", "heroTitle": "ተጨማሪ አግኝ።", "heroEm": "በብልሃት ንገድ።", "heroDesc": "እቃዎችን ይግዙ፣ የራስዎን እቃ ያቅርቡ፣ በጨረታም ይሳተፉ።", "explore": "ገበያውን ይመልከቱ", "exploreAuctions": "ጨረታዎችን ይመልከቱ →", "oneMarket": "አንድ የጋራ ገበያ", "browseAnytime": "በማንኛውም ሰዓት", "registrationFee": "የምዝገባ ክፍያ", "curated": "ለእርስዎ የተመረጡ", "marketTitle": "ገበያውን ይመልከቱ", "search": "እቃ ይፈልጉ…", "all": "ሁሉም", "electronics": "ኤሌክትሮኒክስ", "fashion": "ልብስ", "home": "የቤት እቃ", "other": "ሌሎች", "dontMiss": "እንዳያመልጥዎ", "auctionTitle": "የጨረታ ገበያ", "sellEyebrow": "በበሪካሽ ይሽጡ", "sellTitle": "እቃዎችዎ ይገባቸዋል", "sellEm": "ትልቅ የገዢ ተደራሽነት።", "listProduct": "እቃ ያስገቡ", "productName": "የእቃው ስም", "priceUsd": "ዋጋ (USD)", "category": "ምድብ", "shortDesc": "አጭር መግለጫ", "publish": "እቃውን አቅርብ", "footer": "© 2026 Berikash Market · የሙከራ ስሪት", "welcome": "ወደ Berikash እንኳን በደህና መጡ", "authInfo": "የመግቢያ መንገድዎን ይምረጡ። ማረጋገጫ ገና አልተገናኘም።", "emailPassword": "ኢሜይል እና የይለፍ ቃል", "phoneOtp": "ስልክ OTP", "continueEmail": "በኢሜይል ቀጥል", "requestOtp": "OTP ጠይቅ (ሙከራ)"}, "om": {"signin": "Seeni / Galmaa'i", "navMarket": "Gabaa", "navAuctions": "Caalbaasii", "navSell": "Meeshaa gurguri", "eyebrow": "ADDUNYAA CARraa", "heroTitle": "Waan dabalataa argadhu.", "heroEm": "Ogummaan daldali.", "heroDesc": "Meeshaalee bitadhu, kan kee tarreessi, caalbaasii irrattis hirmaadhu.", "explore": "Gabaa ilaali", "exploreAuctions": "Caalbaasii ilaali →", "oneMarket": "Gabaa tokko", "browseAnytime": "Yeroo kamiyyuu ilaali", "registrationFee": "Kaffaltii galmee", "curated": "SIIF FILATAME", "marketTitle": "Gabaa qoradhu", "search": "Meeshaa barbaadi…", "all": "Hunda", "electronics": "Elektirooniksii", "fashion": "Uffata", "home": "Meeshaa mana keessaa", "other": "Kan biraa", "dontMiss": "HIN DARBIN", "auctionTitle": "Caalbaasii", "sellEyebrow": "BERIKASH IRRATTI GURGURI", "sellTitle": "Meeshaaleen kee", "sellEm": "namoota hedduu bira haa ga'an.", "listProduct": "Meeshaa galmeessi", "productName": "Maqaa meeshaa", "priceUsd": "Gatii (USD)", "category": "Ramaddii", "shortDesc": "Ibsa gabaabaa", "publish": "Tarreessi", "footer": "© 2026 Berikash Market · Yaalii", "welcome": "Berikash baga nagaan dhuftan", "authInfo": "Akkaataa itti seentu filadhu. Mirkaneessi hin walqabanne.", "emailPassword": "Imeelii fi jecha icciitii", "phoneOtp": "OTP bilbilaa", "continueEmail": "Imeeliidhaan itti fufi", "requestOtp": "OTP gaafadhu (yaalii)"}};
function setLanguage(lang){
 const dict=BM_LANGS[lang]||BM_LANGS.en;
 document.documentElement.lang=lang;
 document.querySelectorAll("[data-i18n]").forEach(el=>{const k=el.dataset.i18n;if(dict[k])el.textContent=dict[k]});
 document.querySelectorAll("[data-i18n-placeholder]").forEach(el=>{const k=el.dataset.i18nPlaceholder;if(dict[k])el.placeholder=dict[k]});
 localStorage.setItem("bm_language",lang);
}
const langSelect=document.querySelector("#languageSelect");
if(langSelect){langSelect.value=localStorage.getItem("bm_language")||"en";langSelect.addEventListener("change",()=>setLanguage(langSelect.value));setLanguage(langSelect.value);}


// Berikash Market: resilient Supabase email/password authentication.
(function initBerikashAuth(){
  const cfg = window.BERIKASH_SUPABASE;
  const form = document.querySelector('#emailAuth');
  const dialog = document.querySelector('#authDialog');
  if (!form || !dialog) return;

  const actionBar = document.createElement('div');
  actionBar.className = 'auth-tabs';
  actionBar.style.margin = '12px 0';
  actionBar.innerHTML = '<button type="button" class="active" data-mode="signin">Sign in</button><button type="button" data-mode="signup">Create account</button>';
  form.insertBefore(actionBar, form.querySelector('label'));

  const submit = form.querySelector('button[type="submit"]');
  const roleSelect = form.querySelector('select[name="role"]');
  const roleLabel = roleSelect ? roleSelect.closest('label') : null;
  const nameLabel = document.createElement('label');
  nameLabel.innerHTML = 'Full name<input name="display_name" type="text" maxlength="80" autocomplete="name" placeholder="Your name">';
  if (roleLabel) form.insertBefore(nameLabel, roleLabel);
  nameLabel.hidden = true;
  if (roleLabel) roleLabel.hidden = true;

  let mode = 'signin';
  const status = document.createElement('p');
  status.className = 'form-note';
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  status.style.marginTop = '12px';
  form.appendChild(status);
  function showStatus(message, isError=false) {
    status.textContent = message;
    status.style.color = isError ? '#ffb4a9' : '#e6cb8c';
    if (message) toast(message);
  }
  function setMode(nextMode) {
    mode = nextMode;
    actionBar.querySelectorAll('button').forEach(b => b.classList.toggle('active', b.dataset.mode === mode));
    submit.textContent = mode === 'signin' ? 'Sign in' : 'Create account';
    nameLabel.hidden = mode !== 'signup';
    if (roleLabel) roleLabel.hidden = mode !== 'signup';
    showStatus('');
  }
  actionBar.querySelectorAll('button').forEach(b => b.addEventListener('click', () => setMode(b.dataset.mode)));
  setMode('signin');

  let client = null;
  let initError = '';
  try {
    if (!cfg || !cfg.url || !cfg.anonKey) throw new Error('Supabase settings are missing. Check supabase-config.js.');
    if (!window.supabase || typeof window.supabase.createClient !== 'function') throw new Error('Supabase library did not load. Check your internet connection and reload the page.');
    client = window.supabase.createClient(cfg.url, cfg.anonKey);
    window.BERIKASH_AUTH = client;
    loadSupabaseProducts(client);
  } catch (err) {
    initError = err.message || 'Authentication could not start.';
    showStatus(initError, true);
    console.error('Berikash authentication initialization:', err);
  }

  if (client) {
    client.auth.getSession().then(({data, error}) => {
      if (error) throw error;
      if (data && data.session) document.querySelector('#authButton').textContent = data.session.user.email || 'Account';
      loadSupabaseProducts(client);
    }).catch(err => console.error('Berikash session check:', err));
    client.auth.onAuthStateChange((_event, session) => {
      document.querySelector('#authButton').textContent = session ? (session.user.email || 'Account') : 'Sign in / Register';
      loadSupabaseProducts(client);
    });
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (!client) {
      showStatus(initError || 'Authentication is unavailable. Reload the page and try again.', true);
      return;
    }
    const fd = new FormData(form);
    const email = String(fd.get('email') || '').trim();
    const password = String(fd.get('password') || '');
    const requestedRole = String(fd.get('role') || 'Buyer').toLowerCase();
    const displayName = String(fd.get('display_name') || '').trim();
    if (mode === 'signup' && !displayName) {
      showStatus('Please enter your full name.', true);
      nameLabel.querySelector('input').focus();
      return;
    }
    submit.disabled = true;
    const oldText = submit.textContent;
    submit.textContent = 'Please wait…';
    showStatus('Connecting securely…');
    try {
      if (mode === 'signup') {
        const {data, error} = await client.auth.signUp({
          email,
          password,
          options: {
            data: {display_name: displayName, requested_role: requestedRole, preferred_language: localStorage.getItem('bm_language') || 'en'},
            emailRedirectTo: window.location.origin + window.location.pathname
          }
        });
        if (error) throw error;
        if (data.session) {
          showStatus('Account created successfully. You are signed in.');
          dialog.close();
        } else {
          showStatus('Registration received. Check your email inbox (and spam folder) to confirm your account.');
        }
      } else {
        const {data, error} = await client.auth.signInWithPassword({email, password});
        if (error) throw error;
        showStatus('Welcome back!');
        dialog.close();
        if (data.session) document.querySelector('#authButton').textContent = data.session.user.email || 'Account';
      }
    } catch (err) {
      showStatus(err.message || 'Authentication failed. Please try again.', true);
      console.error('Berikash authentication request:', err);
    } finally {
      submit.disabled = false;
      submit.textContent = mode === 'signin' ? 'Sign in' : 'Create account';
    }
  });
})();
