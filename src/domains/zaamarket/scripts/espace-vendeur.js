import { supabase } from "/Addiba/src/core/supabase-client.js";
const $=id=>document.getElementById(id);
let user=null, companies=[], partnerships=[], brandId=null;
const say=(text,type="info")=>{const n=$("notice");n.textContent=text;n.className="notice show "+type};
const safe=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const slug=value=>value.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,90)||"produit";
function selectedCompany(){return companies.find(x=>x.id===$("company").value)||null}
function selectedPartnership(){const c=selectedCompany();return c&&partnerships.find(x=>x.entreprise_id===c.id)||null}
function renderCompanyState(){
 const c=selectedCompany(),p=selectedPartnership(),state=$("partnershipState"),approved=p?.statut==="approuvee";
 state.textContent=!c?"Aucune entreprise sélectionnée.":approved?"Partenariat approuvé : vous pouvez soumettre des produits.":p?"Demande de partenariat : "+p.statut+". Attendez la décision du fondateur.":"Aucune demande de partenariat enregistrée pour cette entreprise.";
 $("catalogue").classList.toggle("hidden",!approved);
 $("products").classList.toggle("hidden",!approved);
 $("requestPartnership").disabled=!c||!!p;
 $("requestPartnership").textContent=p?"Demande déjà enregistrée":"Demander le partenariat ZAAMARKET";
 if(approved)loadProducts().catch(e=>{console.error(e);$("productList").textContent="Impossible de charger les produits."});
}
async function loadProducts(){
 const c=selectedCompany();if(!c)return;
 const {data,error}=await supabase.from("za_products").select("id,nom,prix,devise,stock_disponible,statut,created_at").eq("created_by",user.id).eq("seller_company_id",c.id).order("created_at",{ascending:false}).limit(200);
 if(error)throw error;
 const host=$("productList");host.replaceChildren();
 if(!data?.length){host.textContent="Aucun produit soumis pour cette entreprise.";return}
 for(const p of data){const card=document.createElement("article");card.className="card";const title=document.createElement("strong");title.textContent=p.nom;const detail=document.createElement("p");detail.textContent=Number(p.prix).toLocaleString("fr-FR")+" "+p.devise+" · Stock : "+p.stock_disponible;const status=document.createElement("span");status.className="pill "+(p.statut==="publie"?"publie":"");status.textContent=p.statut;card.append(title,detail,status);host.append(card)}
}
async function load(){
 const {data:brand,error:brandError}=await supabase.from("marques").select("id,statut").ilike("nom","ZAAMARKET").maybeSingle();
 if(brandError||!brand)throw brandError||new Error("Marque ZAAMARKET introuvable");
 brandId=brand.id;
 const {data:members,error:memberError}=await supabase.from("membres_entreprises").select("entreprise_id,role,statut,archived_at").eq("utilisateur_id",user.id).eq("statut","actif").is("archived_at",null);
 if(memberError)throw memberError;
 const ids=[...new Set((members||[]).map(x=>x.entreprise_id))];
 if(!ids.length){$("partnership").classList.remove("hidden");$("company").innerHTML='<option value="">Aucune entreprise liée à votre compte</option>';$("requestPartnership").disabled=true;$("partnershipState").textContent="Créez d'abord votre compte entreprise depuis l'inscription ADDIBA, puis faites-vous ajouter comme membre autorisé.";return}
 const {data:orgs,error:orgError}=await supabase.from("entreprises").select("id,nom,statut").in("id",ids).order("nom");
 if(orgError)throw orgError;
 companies=orgs||[];
 const {data:requests,error:requestError}=await supabase.from("demandes_partenariat_marques").select("id,entreprise_id,statut,message,created_at").eq("marque_id",brandId).in("entreprise_id",ids).order("created_at",{ascending:false});
 if(requestError)throw requestError;
 partnerships=requests||[];
 $("company").innerHTML=companies.map(c=>'<option value="'+safe(c.id)+'">'+safe(c.nom)+' — '+safe(c.statut)+'</option>').join("");
 $("partnership").classList.remove("hidden");
 $("company").addEventListener("change",renderCompanyState);
 renderCompanyState();
}
$("requestPartnership").addEventListener("click",async()=>{
 const c=selectedCompany();if(!c)return;
 const btn=$("requestPartnership");btn.disabled=true;
 try{
  const {error}=await supabase.from("demandes_partenariat_marques").insert({marque_id:brandId,entreprise_id:c.id,demandeur_id:user.id,statut:"en_attente",message:"Demande de partenariat vendeur ZAAMARKET."});
  if(error)throw error;
  say("Demande envoyée à ADDIBA. Elle restera en attente jusqu'à la décision du fondateur.","success");
  await load();
 }catch(e){console.error(e);say("Demande impossible. Vérifiez que vous êtes propriétaire ou gestionnaire autorisé de cette entreprise et qu'aucune demande identique n'existe déjà.","error");btn.disabled=false}
});
$("refresh").addEventListener("click",()=>load().then(()=>say("Informations actualisées.","success")).catch(e=>{console.error(e);say("Actualisation impossible.","error")}));
$("productForm").addEventListener("submit",async event=>{
 event.preventDefault();const c=selectedCompany(),part=selectedPartnership();
 if(!c||part?.statut!=="approuvee"){say("Un partenariat approuvé est nécessaire.","error");return}
 const btn=$("saveProduct");btn.disabled=true;
 let productId=null,uploadedPath=null;
 try{
  const name=$("productName").value.trim(),price=Number($("price").value),stock=Number($("stock").value),category=$("category").value,file=$("photo").files[0];
  if(!name||!Number.isFinite(price)||price<=0||!Number.isInteger(stock)||stock<0||!category)throw new Error("Vérifiez les champs obligatoires.");
  if(file&&(file.size>5*1024*1024||!["image/jpeg","image/png","image/webp"].includes(file.type)))throw new Error("La photo doit être JPG, PNG ou WebP et ne pas dépasser 5 Mo.");
  const {data:created,error}=await supabase.from("za_products").insert({brand_id:brandId,category_id:category,seller_company_id:c.id,created_by:user.id,nom:name,slug:slug(name)+"-"+crypto.randomUUID().slice(0,8),description:$("description").value.trim()||null,prix:price,devise:"XOF",etat:$("condition").value,stock_disponible:stock,statut:"en_attente"}).select("id").single();
  if(error)throw error;productId=created.id;
  if(file){
   const ext=file.type==="image/jpeg"?"jpg":file.type==="image/png"?"png":"webp";
   const filename=crypto.randomUUID().toLowerCase()+"."+ext;
   uploadedPath="products/"+productId+"/"+filename;
   const {error:uploadError}=await supabase.storage.from("zaamarket-media").upload(uploadedPath,file,{contentType:file.type,upsert:false});
   if(uploadError)throw uploadError;
   const {error:imageError}=await supabase.from("za_product_images").insert({product_id:productId,storage_path:uploadedPath,texte_alternatif:name,ordre:0,created_by:user.id});
   if(imageError)throw imageError;
  }
  $("productForm").reset();say("Produit soumis à ADDIBA avec succès. Il est en attente de validation et n'est pas encore visible publiquement.","success");await loadProducts();
 }catch(e){
  console.error(e);
  if(uploadedPath)await supabase.storage.from("zaamarket-media").remove([uploadedPath]).catch(()=>{});
  say(productId?"Le produit a été créé, mais sa photo ou ses métadonnées n'ont pas pu être enregistrées. Le produit reste en attente ; actualisez la liste.":"Impossible de soumettre le produit. Vérifiez vos autorisations, la catégorie et le partenariat approuvé.","error");
 }finally{btn.disabled=false}
});
$("category").add(new Option("Chargement…",""));
const {data:auth,error:authError}=await supabase.auth.getUser();
if(authError||!auth.user){$("session").innerHTML='<p>Connectez-vous avec votre compte entreprise pour continuer.</p><a class="button" href="/Addiba/pages/auth/connexion.html">Se connecter</a> <a class="button secondary" href="/Addiba/pages/auth/inscription.html">Créer un compte</a>';}
else{
 user=auth.user;$("session").textContent="Connecté : "+(user.email||"compte authentifié");
 try{
  const {data:categories,error}=await supabase.from("za_categories").select("id,nom").eq("active",true).order("ordre").order("nom");
  if(error)throw error;
  $("category").replaceChildren(new Option("Choisir une catégorie",""));
  for(const c of categories||[])$("category").add(new Option(c.nom,c.id));
  await load();
 }catch(e){console.error(e);say("Chargement de l'espace vendeur impossible. Vérifiez les droits de votre compte et réessayez.","error")}
}
