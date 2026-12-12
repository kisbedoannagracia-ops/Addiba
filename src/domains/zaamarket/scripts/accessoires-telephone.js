import { supabase } from "/Addiba/src/core/supabase-client.js";
const CATEGORY_SLUG="accessoires-telephoniques";
const $=id=>document.getElementById(id);
const safe=v=>String(v??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
let products=[];
const cartKey="za_cart_v1";
function render(){
 const term=$("search").value.trim().toLocaleLowerCase("fr"),sort=$("sort").value;
 let shown=products.filter(p=>(p.nom+" "+(p.description||"")).toLocaleLowerCase("fr").includes(term));
 if(sort==="price-asc")shown.sort((a,b)=>Number(a.prix)-Number(b.prix));
 else if(sort==="price-desc")shown.sort((a,b)=>Number(b.prix)-Number(a.prix));
 $("count").textContent=shown.length+" produit(s) publié(s) dans Accessoires téléphone";
 $("products").innerHTML=shown.length?shown.map(p=>'<article class="product">'+(p.image?'<img src="'+safe(p.image)+'" alt="'+safe(p.nom)+'" loading="lazy">':'<div class="empty">Photo non disponible</div>')+'<h2>'+safe(p.nom)+'</h2><p>'+safe(p.description||"Description non renseignée.")+'</p><div class="price">'+Number(p.prix).toLocaleString("fr-FR")+' '+safe(p.devise||"XOF")+'</div><div class="stock">'+(p.stock_disponible>0?"Stock déclaré : "+Number(p.stock_disponible):"Disponibilité à confirmer")+'</div><button class="add" type="button" data-add="'+safe(p.id)+'" '+(Number(p.stock_disponible)>0?"":"disabled")+'>'+(Number(p.stock_disponible)>0?"Ajouter au panier":"Indisponible")+'</button></article>').join(""):'<div class="empty">Aucun produit publié dans cet univers pour le moment. Les produits en attente de validation ne sont pas visibles.</div>';
}
async function load(){
 const {data:category,error:catError}=await supabase.from("za_categories").select("id,nom,slug,active").eq("slug",CATEGORY_SLUG).eq("active",true).maybeSingle();
 if(catError)throw catError;
 if(!category){$("launchStatus").textContent="Cet univers n’est pas encore activé dans le catalogue. Revenez consulter ZAAMARKET prochainement.";products=[];render();return;}
 const {data:brand,error:brandError}=await supabase.from("marques").select("id,nom,statut").ilike("nom","ZAAMARKET").maybeSingle();
 if(brandError)throw brandError;
 if(!brand||String(brand.statut).toLowerCase()!=="active"){$("launchStatus").textContent="Pré-lancement : ZAAMARKET n’est pas encore activée. Les produits restent masqués jusqu’à l’ouverture officielle.";products=[];render();return;}
 const {data,error}=await supabase.from("za_products").select("id,category_id,nom,description,prix,devise,stock_disponible,statut,created_at").eq("brand_id",brand.id).eq("category_id",category.id).eq("statut","publie").gt("stock_disponible",0).order("created_at",{ascending:false});
 if(error)throw error;
 products=data||[];
 await Promise.all(products.map(async p=>{
  try{const res=await fetch(supabase.supabaseUrl+"/functions/v1/zaamarket-public-images?product_id="+encodeURIComponent(p.id),{headers:{apikey:supabase.supabaseKey},cache:"no-store"});if(!res.ok)return;const payload=await res.json();const first=Array.isArray(payload.images)?payload.images.find(x=>x&&typeof x.url==="string"&&/^https:\/\//i.test(x.url)):null;if(first)p.image=first.url;}catch(e){console.warn("Image produit indisponible",p.id,e)}
 }));
 $("launchStatus").textContent=products.length?"Catalogue de Accessoires téléphone chargé. Vous pouvez rechercher, trier et ajouter un article au panier.":"Catalogue prêt : aucun produit n’est encore publié dans Accessoires téléphone.";
 render();
}
$("search").addEventListener("input",render);$("sort").addEventListener("change",render);
$("products").addEventListener("click",event=>{
 const btn=event.target.closest("[data-add]");if(!btn)return;
 const p=products.find(x=>x.id===btn.dataset.add);if(!p||Number(p.stock_disponible)<1)return;
 let cart=[];try{const value=JSON.parse(localStorage.getItem(cartKey)||"[]");if(Array.isArray(value))cart=value;}catch{}
 const row=cart.find(x=>x.id===p.id);
 if(row){if(Number(row.quantity)>=Math.min(20,Number(p.stock_disponible))){btn.textContent="Limite de stock atteinte";return;}row.quantity=Number(row.quantity)+1;}
 else cart.push({id:p.id,quantity:1});
 localStorage.setItem(cartKey,JSON.stringify(cart));btn.textContent="Ajouté au panier ✓";
});
try{await load()}catch(error){console.error("ZAAMARKET accessoires-telephone:",error);$("launchStatus").textContent="Impossible de charger cet univers. Aucun produit fictif n’est affiché."; $("products").innerHTML='<div class="empty">Erreur de chargement. Vérifiez votre connexion puis actualisez la page.</div>';}
