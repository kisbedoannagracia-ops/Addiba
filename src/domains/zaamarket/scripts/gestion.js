import { supabase } from "/Addiba/src/core/supabase-client.js";
const $=id=>document.getElementById(id);
const message=(text,type="info")=>{const el=$("message");el.textContent=text;el.className="message show "+type};
const slugify=value=>value.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,100);
const escapeHtml=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let founderId=null,brandId=null,brandStatus=null,categoryRows=[];
async function authorize(){
 const {data:{user},error}=await supabase.auth.getUser();
 if(error||!user){location.replace("/Addiba/pages/auth/connexion.html");return false}
 const {data:profile,error:pe}=await supabase.from("profils").select("role").eq("id",user.id).single();
 if(pe||profile?.role!=="fondateur"){await supabase.auth.signOut();location.replace("/Addiba/pages/auth/connexion.html");return false}
 founderId=user.id;
 const {data:brands,error:be}=await supabase.from("marques").select("id,nom,statut").ilike("nom","ZAAMARKET");
 if(be||!brands?.length){message("La marque ZAAMARKET est introuvable. Aucune modification n'a été effectuée.","error");return false}
 if(brands.length!==1){message("Plusieurs marques ZAAMARKET ont été trouvées. Intervention requise avant toute création.","error");return false}
 brandId=brands[0].id;
 brandStatus=brands[0].statut;
 if(brands[0].statut!=="active")message("Mode préparation : les produits seront enregistrés en attente jusqu'à l'activation officielle de ZAAMARKET.","info");
 return true;
}
async function loadCategories(){
 const {data,error}=await supabase.from("za_categories").select("id,nom").eq("active",true).order("ordre");
 if(error)throw error;
 categoryRows=data||[];
 $("category").innerHTML='<option value="">Choisir une catégorie</option>'+data.map(c=>'<option value="'+escapeHtml(c.id)+'">'+escapeHtml(c.nom)+'</option>').join("");
}
async function loadProducts(){
 $("productList").innerHTML='<div class="empty">Chargement du catalogue…</div>';
 const {data,error}=await supabase.from("za_products").select("id,nom,prix,devise,stock_disponible,statut,created_at,za_categories(nom)").eq("brand_id",brandId).order("created_at",{ascending:false}).limit(100);
 if(error)throw error;
 if(!data?.length){$("productList").innerHTML='<div class="empty">Aucun produit enregistré pour le moment. Ajoute une fiche ou importe un fichier CSV pour commencer.</div>';return}
 const ids=data.map(p=>p.id);
 const {data:imageRows,error:imageError}=await supabase.from("za_product_images").select("id,product_id,storage_path,texte_alternatif,ordre").in("product_id",ids).order("ordre",{ascending:true});
 if(imageError)console.warn("ZAAMARKET images:",imageError);
 const imageMap=new Map();
 for(const image of imageRows||[]){
  if(!imageMap.has(image.product_id))imageMap.set(image.product_id,[]);
  imageMap.get(image.product_id).push(image);
 }
 const rendered=await Promise.all(data.map(async p=>{
  const images=imageMap.get(p.id)||[];
  let imageHtml='<div class="product-photo empty" aria-label="Aucune photo enregistrée">Photo non ajoutée</div>';
  if(images.length){
   const {data:signed,error:signedError}=await supabase.storage.from("zaamarket-media").createSignedUrl(images[0].storage_path,600);
   if(!signedError&&signed?.signedUrl)imageHtml='<img class="product-photo" src="'+escapeHtml(signed.signedUrl)+'" alt="'+escapeHtml(images[0].texte_alternatif||p.nom)+'" loading="lazy">';
   else imageHtml='<div class="product-photo empty">Photo privée indisponible pour le moment</div>';
  }
  const date=new Date(p.created_at);
  return '<article class="product">'+imageHtml+'<div><strong>'+escapeHtml(p.nom)+'</strong><p>'+escapeHtml(p.za_categories?.nom||"Catégorie")+' · '+Number(p.prix).toLocaleString("fr-FR")+' FCFA · Stock : '+Number(p.stock_disponible)+'</p><span class="status '+escapeHtml(p.statut)+'">'+escapeHtml(p.statut.replaceAll("_"," "))+'</span><div class="actions" style="margin-top:10px"><label class="small">Ajouter une photo <input type="file" accept="image/jpeg,image/png,image/webp" data-product-photo="'+escapeHtml(p.id)+'"></label><select aria-label="Statut de '+escapeHtml(p.nom)+'" data-product-status="'+escapeHtml(p.id)+'"><option value="en_attente" '+(p.statut==="en_attente"?"selected":"")+'>En attente</option><option value="modifications_requises" '+(p.statut==="modifications_requises"?"selected":"")+'>Modifications requises</option><option value="publie" '+(p.statut==="publie"?"selected":"")+(brandStatus!=="active"?" disabled":"")+'>Publié</option><option value="refuse" '+(p.statut==="refuse"?"selected":"")+'>Refusé</option><option value="archive" '+(p.statut==="archive"?"selected":"")+'>Archivé</option></select><button type="button" class="secondary" data-save-status="'+escapeHtml(p.id)+'">Enregistrer le statut</button></div></div><div class="small">'+(Number.isNaN(date.getTime())?"":date.toLocaleDateString("fr-FR"))+'</div></article>';
 }));
 $("productList").innerHTML=rendered.join("");
 $("productList").querySelectorAll("[data-product-photo]").forEach(input=>input.addEventListener("change",async()=>{
 const file=input.files?.[0],productId=input.dataset.productPhoto;
 if(!file)return;
 if(!["image/jpeg","image/png","image/webp"].includes(file.type)||file.size>5*1024*1024){message("Photo refusée : JPG, PNG ou WebP, 5 Mo maximum.","error");input.value="";return;}
 input.disabled=true;let uploadedPath=null;
 try{
  const {data:current,error:readError}=await supabase.from("za_product_images").select("id").eq("product_id",productId);
  if(readError)throw readError;
  if((current||[]).length>=8)throw new Error("Limite de 8 photos par produit atteinte.");
  const ext=file.type==="image/jpeg"?"jpg":file.type==="image/png"?"png":"webp";
  uploadedPath="products/"+productId+"/"+crypto.randomUUID().toLowerCase()+"."+ext;
  const {error:uploadError}=await supabase.storage.from("zaamarket-media").upload(uploadedPath,file,{contentType:file.type,upsert:false});
  if(uploadError)throw uploadError;
  const {error:insertError}=await supabase.from("za_product_images").insert({product_id:productId,storage_path:uploadedPath,texte_alternatif:file.name.slice(0,180),ordre:(current||[]).length,created_by:founderId});
  if(insertError)throw insertError;
  message("Photo ajoutée au produit. Elle reste privée tant que le produit et ZAAMARKET ne sont pas publiés.","success");
  await loadProducts();
 }catch(error){
  if(uploadedPath){const {error:removeError}=await supabase.storage.from("zaamarket-media").remove([uploadedPath]);if(removeError)console.warn("Nettoyage photo:",removeError);}
  console.error("Photo produit ZAAMARKET:",error);message(error.message||"Impossible d'ajouter la photo au produit.","error");input.disabled=false;
 }
}));
$("productList").querySelectorAll("[data-save-status]").forEach(button=>button.addEventListener("click",async()=>{
  const id=button.dataset.saveStatus,select=$("productList").querySelector('[data-product-status="'+id+'"]'),next=select?.value;
  if(!select||!["en_attente","modifications_requises","publie","refuse","archive"].includes(next))return;
  if(next==="publie"&&brandStatus!=="active"){message("Activation officielle de ZAAMARKET requise avant toute publication.","error");return}
  button.disabled=true;
  const {error:updateError}=await supabase.from("za_products").update({statut:next}).eq("id",id).eq("brand_id",brandId);
  button.disabled=false;
  if(updateError){message("Mise à jour impossible. Vérifie les autorisations.","error");return}
  message("Statut du produit mis à jour : "+next.replaceAll("_"," ")+".","success");
  await loadProducts();
 }));
}
let photoPreviewUrl=null;
function clearPhotoSelection(){
 if(photoPreviewUrl){URL.revokeObjectURL(photoPreviewUrl);photoPreviewUrl=null}
 $("photo").value="";
 $("photoFileName").textContent="Aucune photo sélectionnée";
 $("photoPreview").classList.remove("visible");
 $("photoPreviewImage").removeAttribute("src");
 $("photoPreviewName").textContent="";
}
$("photo").addEventListener("change",()=>{
 const file=$("photo").files?.[0];
 if(!file){clearPhotoSelection();return}
 const allowedTypes=["image/jpeg","image/png","image/webp"];
 if(!allowedTypes.includes(file.type)||file.size>5*1024*1024){
  clearPhotoSelection();
  message("Photo refusée : sélectionne une image JPG, PNG ou WebP de 5 Mo maximum.","error");
  return;
 }
 if(photoPreviewUrl)URL.revokeObjectURL(photoPreviewUrl);
 photoPreviewUrl=URL.createObjectURL(file);
 $("photoFileName").textContent=file.name;
 $("photoPreviewName").textContent=file.name+" · "+(file.size/1024/1024).toFixed(2)+" Mo";
 $("photoPreviewImage").src=photoPreviewUrl;
 $("photoPreview").classList.add("visible");
});
$("removePhotoButton").addEventListener("click",clearPhotoSelection);
$("productForm").addEventListener("reset",()=>{
 setTimeout(clearPhotoSelection,0);
});
$("productForm").addEventListener("submit",async event=>{
 event.preventDefault();
 const button=$("saveButton");button.disabled=true;button.textContent="Enregistrement…";
 let createdProduct=null,uploadedPath=null;
 try{
  const name=$("name").value.trim(),categoryId=$("category").value,price=Number($("price").value),stock=Number($("stock").value),file=$("photo").files[0];
  if(name.length<2||!categoryId||!Number.isSafeInteger(price)||price<1||!Number.isSafeInteger(stock)||stock<0)throw new Error("Vérifie le nom, la catégorie, le prix et le stock.");
  if(file&&(!["image/jpeg","image/png","image/webp"].includes(file.type)||file.size>5*1024*1024))throw new Error("La photo doit être au format JPG, PNG ou WebP et ne pas dépasser 5 Mo.");
  const baseSlug=slugify(name);if(!baseSlug)throw new Error("Le nom du produit ne permet pas de créer une référence valide.");
  const {data:existing,error:existingError}=await supabase.from("za_products").select("id").eq("brand_id",brandId).eq("slug",baseSlug).maybeSingle();
  if(existingError)throw existingError;
  const slug=existing?baseSlug+"-"+crypto.randomUUID().slice(0,8):baseSlug;
  const {data,error}=await supabase.from("za_products").insert({brand_id:brandId,category_id:categoryId,created_by:founderId,nom:name,slug,description:$("description").value.trim()||null,prix:price,devise:"XOF",etat:$("condition").value,stock_disponible:stock,statut:"en_attente"}).select("id").single();
  if(error)throw error;createdProduct=data;
  if(file){
   const ext=file.type==="image/jpeg"?"jpg":file.type==="image/png"?"png":"webp";
   const path="products/"+data.id+"/"+crypto.randomUUID()+"."+ext;
   const {error:uploadError}=await supabase.storage.from("zaamarket-media").upload(path,file,{contentType:file.type,upsert:false});
   if(uploadError)throw uploadError;uploadedPath=path;
   const {error:imageError}=await supabase.from("za_product_images").insert({product_id:data.id,storage_path:path,texte_alternatif:name,ordre:0,created_by:founderId});
   if(imageError)throw imageError;
  }
  $("productForm").reset();message("Produit enregistré en attente de validation. Il n'est pas encore visible publiquement.","success");await loadProducts();
 }catch(error){
  console.error("ZAAMARKET catalogue:",error);
  if(uploadedPath){
   const {error:cleanupError}=await supabase.storage.from("zaamarket-media").remove([uploadedPath]);
   if(cleanupError)console.warn("Nettoyage de la photo impossible:",cleanupError);
  }
  if(createdProduct?.id){
   message("La fiche produit a bien été créée, mais la photo n'a pas pu être enregistrée. La fiche est conservée en attente : tu peux actualiser puis réessayer avec la photo.","error");
  }else{
   message(error?.message||"Impossible d'enregistrer le produit. Vérifie tes autorisations et réessaie.","error");
  }
 }finally{button.disabled=false;button.textContent="Enregistrer le produit"}
});

function parseCsvRecords(source){
 const records=[];let row=[],field="",quoted=false,afterQuote=false;
 for(let i=0;i<source.length;i++){
  const ch=source[i],next=source[i+1];
  if(quoted){
   if(ch==='"'&&next==='"'){field+='"';i++}
   else if(ch==='"'){quoted=false;afterQuote=true}
   else{field+=ch}
   continue;
  }
  if(afterQuote&&ch!==";"&&ch!=="\r"&&ch!=="\n"&&ch!==" "&&ch!=="\t")throw new Error("CSV invalide : caractère inattendu après un guillemet fermant.");
  if(ch==='"'){
   if(field.trim()!=="")throw new Error("CSV invalide : guillemet mal placé.");
   quoted=true;afterQuote=false;
  }else if(ch===";"){
   row.push(field.trim());field="";afterQuote=false;
  }else if(ch==="\r"||ch==="\n"){
   if(ch==="\r"&&next==="\n")i++;
   row.push(field.trim());field="";afterQuote=false;
   if(row.some(value=>value!==""))records.push(row);
   row=[];
  }else{
   field+=ch;
   if(ch!==" "&&ch!=="\t")afterQuote=false;
  }
 }
 if(quoted)throw new Error("CSV invalide : un champ entre guillemets n'est pas fermé.");
 row.push(field.trim());if(row.some(value=>value!==""))records.push(row);
 return records;
}
$("bulkTemplateButton").addEventListener("click",async()=>{const template=["nom;categorie;prix;stock;etat;description","T-shirt coton;Vêtements;5000;20;neuf;T-shirt coton disponible en plusieurs tailles","Chaussures sport;Chaussures;15000;8;neuf;Chaussures de sport"].join("\n");$("bulkText").value=template;try{await navigator.clipboard.writeText(template);message("Modèle CSV copié et ajouté dans la zone de texte. Vérifie les catégories avant importation.","success")}catch{message("Modèle ajouté dans la zone de texte. Tu peux le modifier directement.","info")}});
$("bulkFile").addEventListener("change",async e=>{const f=e.target.files?.[0];if(!f)return;$("bulkFileName").textContent=f.name;try{if(f.size>2*1024*1024)throw new Error("Le fichier CSV dépasse 2 Mo.");const bytes=await f.arrayBuffer();$("bulkText").value=new TextDecoder("utf-8",{fatal:true}).decode(bytes).replace(/^\uFEFF/,"");message("Fichier « "+f.name+" » chargé. Vérifie son contenu puis clique sur Importer les produits.","info")}catch(error){$("bulkText").value="";e.target.value="";$("bulkFileName").textContent="Aucun fichier sélectionné";message(error.message||"Impossible de lire ce fichier. Enregistre-le au format CSV UTF-8.","error")}});
$("bulkImportButton").addEventListener("click",async()=>{
 const btn=$("bulkImportButton");btn.disabled=true;btn.textContent="Vérification…";
 try{
  const source=$("bulkText").value.replace(/^\uFEFF/,"").trim();
  if(!source)throw new Error("Choisis un fichier CSV ou colle son contenu dans la zone de texte.");
  const records=parseCsvRecords(source);
  if(records.length<2)throw new Error("Ajoute une ligne d'en-tête et au moins un produit.");
  if(records.length>501)throw new Error("Limite de 500 produits par importation.");
  const header=records[0].map(x=>x.trim().toLocaleLowerCase("fr"));
  const required=["nom","categorie","prix","stock","etat","description"];
  if(required.some(x=>!header.includes(x)))throw new Error("En-têtes requis : nom;categorie;prix;stock;etat;description");
  if(new Set(header).size!==header.length)throw new Error("Le fichier contient des colonnes en double.");
  const index=Object.fromEntries(required.map(x=>[x,header.indexOf(x)]));
  const categoryLookup=new Map(categoryRows.map(category=>[String(category.nom).trim(),category.id]));
  const rows=records.slice(1).map((values,i)=>{
   if(values.length!==header.length)throw new Error("Ligne "+(i+2)+" : "+values.length+" colonnes trouvées, "+header.length+" attendues.");
   const get=key=>values[index[key]]??"";
   const nom=get("nom"),cat=get("categorie"),prix=Number(get("prix")),stock=Number(get("stock")),etat=(get("etat")||"neuf").toLowerCase();
   if(!nom||nom.length>140)throw new Error("Ligne "+(i+2)+" : nom manquant ou trop long.");
   if(!categoryLookup.has(cat))throw new Error("Ligne "+(i+2)+" : catégorie inconnue (« "+cat+" »). Utilise exactement le nom d'une catégorie active.");
   if(!Number.isSafeInteger(prix)||prix<1||prix>1000000000)throw new Error("Ligne "+(i+2)+" : prix invalide.");
   if(!Number.isSafeInteger(stock)||stock<0||stock>1000000)throw new Error("Ligne "+(i+2)+" : stock invalide.");
   if(!["neuf","occasion"].includes(etat))throw new Error("Ligne "+(i+2)+" : état doit être neuf ou occasion.");
   return {brand_id:brandId,category_id:categoryLookup.get(cat),created_by:founderId,nom,slug:slugify(nom)+"-"+crypto.randomUUID().slice(0,8),description:get("description")||null,prix,devise:"XOF",etat,stock_disponible:stock,statut:"en_attente"};
  });
  const {data:existing,error:checkError}=await supabase.from("za_products").select("slug").eq("brand_id",brandId);
  if(checkError)throw checkError;
  const existingSlugs=new Set((existing||[]).map(x=>x.slug));
  const unique=new Set();
  for(const row of rows){if(existingSlugs.has(row.slug)||unique.has(row.slug))throw new Error("Une référence produit est déjà utilisée. Relance l'importation pour générer de nouvelles références.");unique.add(row.slug)}
  btn.textContent="Enregistrement…";
  const {data,error}=await supabase.from("za_products").insert(rows).select("id");
  if(error)throw error;
  $("bulkText").value="";$("bulkFile").value="";
  message(data.length+" produit(s) enregistré(s) en attente de validation. Aucun n'est publié automatiquement.","success");
  await loadProducts();
 }catch(error){console.error("Import en lot ZAAMARKET:",error);message(error.message||"Importation impossible. Aucune confirmation n'est affichée sans réponse de Supabase.","error")}
 finally{btn.disabled=false;btn.textContent="Importer les produits"}
});
$("refreshButton").addEventListener("click",async()=>{const b=$("refreshButton");b.disabled=true;b.textContent="Actualisation…";try{await loadProducts();message("Catalogue actualisé.","success")}catch(e){message(e.message||"Erreur de chargement.","error")}finally{b.disabled=false;b.textContent="Actualiser"}});
try{if(await authorize()){await loadCategories();await loadProducts()}}catch(e){console.error(e);message(e.message||"Initialisation impossible.","error")}
