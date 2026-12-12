import { supabase } from "/Addiba/src/core/supabase-client.js";

const CART_KEY = "za_cart_v1";
const CHECKOUT_KEY = "za_checkout_key_v1";
const $ = (id) => document.getElementById(id);
const money = (value, currency="XOF") => Number(value).toLocaleString("fr-FR",{maximumFractionDigits:0})+" "+currency;
const safe = (value) => String(value ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const readCart = () => {
  try {
    const value = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
    return Array.isArray(value) ? value.filter(x=>x&&typeof x.id==="string"&&Number.isInteger(x.quantity)&&x.quantity>0&&x.quantity<=20) : [];
  } catch { return []; }
};
const saveCart = (cart) => localStorage.setItem(CART_KEY,JSON.stringify(cart));
let cart=readCart(), products=[], user=null, brandActive=false, brandId=null;

function notice(text,type="info"){
 const box=$("notice");box.textContent=text;box.className="notice show "+type;
}
function cartTotal(){
 return products.reduce((sum,p)=>sum+(Number(p.prix)||0)*(cart.find(x=>x.id===p.id)?.quantity||0),0);
}
function renderCart(){
 const host=$("cart-items");
 if(!cart.length){host.innerHTML='<p class="empty">Ton panier est vide. <a href="/Addiba/pages/zaamarket/categories.html">Découvrir le catalogue</a></p>';$("cart-total").textContent=money(0);$("checkout-button").disabled=true;return;}
 host.innerHTML=cart.map(item=>{
  const p=products.find(x=>x.id===item.id);
  if(!p)return '<article class="cart-row unavailable"><div><strong>Produit indisponible</strong><p>Référence '+safe(item.id)+'</p></div><button type="button" data-remove="'+safe(item.id)+'">Retirer</button></article>';
  return '<article class="cart-row"><div><strong>'+safe(p.nom)+'</strong><p>'+money(p.prix,p.devise)+' · Stock indiqué : '+Number(p.stock_disponible)+'</p></div><div class="quantity"><button type="button" data-dec="'+safe(p.id)+'" aria-label="Diminuer">−</button><span>'+item.quantity+'</span><button type="button" data-inc="'+safe(p.id)+'" aria-label="Augmenter">+</button><button type="button" class="remove" data-remove="'+safe(p.id)+'">Retirer</button></div></article>';
 }).join("");
 $("cart-total").textContent=money(cartTotal());
 const invalid=cart.some(x=>!products.some(p=>p.id===x.id));
 $("checkout-button").disabled=!user||invalid||!brandActive||!cart.length;
 if(!user) $("checkout-button").disabled=true;
}
async function loadProducts(){
 if(!cart.length){products=[];renderCart();return;}
 const ids=cart.map(x=>x.id);
 const {data,error}=await supabase.from("za_products").select("id,brand_id,nom,prix,devise,stock_disponible,statut").in("id",ids);
 if(error)throw error;
 products=(data||[]).filter(p=>p.statut==="publie"&&Number(p.brand_id)===Number(brandId));
 renderCart();
}
async function loadBrand(){
 const {data,error}=await supabase.from("marques").select("id,nom,statut").ilike("nom","ZAAMARKET").maybeSingle();
 if(error)throw error;
 brandId=data?.id??null;
 brandActive=!!data&&String(data.statut).toLowerCase()==="active";
 if(!brandActive)notice("Pré-lancement : ZAAMARKET n’est pas encore activée. Les commandes ne peuvent pas être passées pour le moment.","info");
}
async function loadUser(){
 const {data,error}=await supabase.auth.getUser();
 if(error)throw error;
 user=data.user||null;
 const authText=user?"Connecté : "+(user.email||"compte client"):"Connecte-toi ou crée ton compte client pour continuer.";
 $("auth-status").textContent=authText;
 $("checkout-auth-status").textContent=authText;
 $("account-panel").classList.toggle("hidden",!!user);
 $("checkout-panel").classList.toggle("hidden",!user);
 renderCart();
}
$("cart-items").addEventListener("click",async e=>{
 const b=e.target.closest("button");if(!b)return;
 const id=b.dataset.inc||b.dataset.dec||b.dataset.remove;
 if(!id)return;
 if(b.dataset.remove){cart=cart.filter(x=>x.id!==id);}
 else{const item=cart.find(x=>x.id===id);if(item){item.quantity+=b.dataset.inc?1:-1;if(item.quantity<1)cart=cart.filter(x=>x.id!==id);if(item.quantity>20)item.quantity=20;}}
 saveCart(cart);try{await loadProducts()}catch(err){notice("Impossible d’actualiser le panier.","error")}
});
$("login-form").addEventListener("submit",async e=>{
 e.preventDefault();const btn=$("login-button");btn.disabled=true;
 try{
  const {data,error}=await supabase.auth.signInWithPassword({email:$("login-email").value.trim().toLowerCase(),password:$("login-password").value});
  if(error)throw error;user=data.user;await loadUser();notice("Connexion réussie.","success");
 }catch(err){notice(err.message||"Connexion impossible.","error")}finally{btn.disabled=false;}
});
$("register-form").addEventListener("submit",async e=>{
 e.preventDefault();const btn=$("register-button");btn.disabled=true;
 try{
  const name=$("register-name").value.trim(),email=$("register-email").value.trim().toLowerCase(),password=$("register-password").value,confirmation=$("register-confirm").value;
  if(name.length<2)throw new Error("Le nom doit contenir au moins 2 caractères.");
  if(password.length<8||password.length>128)throw new Error("Le mot de passe doit contenir entre 8 et 128 caractères.");
  if(password!==confirmation){notice("Les deux mots de passe ne correspondent pas.","error");$("register-confirm").focus();return;}
  const {data,error}=await supabase.auth.signUp({email,password,options:{data:{nom_complet:name}}});
  if(error)throw error;
  if(data.session){user=data.user;await loadUser();notice("Compte client créé. Tu peux poursuivre ta commande.","success");}
  else{notice("Compte créé. Confirme ton adresse e-mail depuis le message reçu, puis connecte-toi pour commander.","success");}
 }catch(err){notice(err.message||"Création du compte impossible.","error")}finally{btn.disabled=false;}
});
$("logout-button").addEventListener("click",async()=>{const {error}=await supabase.auth.signOut();if(error){notice("Déconnexion impossible.","error");return;}user=null;await loadUser();});
$("checkout-form").addEventListener("submit",async e=>{
 e.preventDefault();
 if(!user){notice("Connecte-toi avant de commander.","error");return;}
 if(!brandActive){notice("Les commandes sont encore fermées pendant le pré-lancement.","error");return;}
 if(!cart.length||cart.some(x=>!products.some(p=>p.id===x.id))){notice("Un produit du panier est indisponible. Actualise le panier.","error");return;}
 const btn=$("checkout-button");btn.disabled=true;btn.textContent="Enregistrement sécurisé…";
 try{
  let key=localStorage.getItem(CHECKOUT_KEY);if(!key){key=crypto.randomUUID();localStorage.setItem(CHECKOUT_KEY,key);}
  const items=cart.map(x=>({product_id:x.id,quantity:x.quantity}));
  const address={pays:$("ship-country").value.trim(),ville:$("ship-city").value.trim(),secteur:$("ship-area").value.trim(),details:$("ship-details").value.trim()};
  const {data,error}=await supabase.rpc("za_checkout",{
   p_checkout_key:key,p_items:items,p_adresse:address,
   p_destinataire_nom:$("ship-name").value.trim(),
   p_destinataire_telephone:$("ship-phone").value.trim(),
   p_methode_paiement:"paiement_livraison",
   p_note:$("ship-note").value.trim()||null
  });
  if(error)throw error;
  if(!data?.success||!data?.reference)throw new Error("La base n’a pas confirmé la création de la commande.");
  cart=[];saveCart(cart);localStorage.removeItem(CHECKOUT_KEY);products=[];renderCart();
  $("checkout-form").reset();
  $("confirmation").innerHTML='<div class="success-card"><h2>Commande enregistrée</h2><p>Référence : <strong>'+safe(data.reference)+'</strong></p><p>Total enregistré : <strong>'+money(data.total,data.devise)+'</strong></p><p>Statut : '+safe(data.statut)+'</p><p>Le paiement est prévu à la livraison. Cette commande doit encore être confirmée par ZAAMARKET. Aucun paiement en ligne n’a été effectué.</p></div>';
  notice("La commande a été enregistrée par Supabase.","success");
 }catch(err){console.error("ZAAMARKET checkout:",err);notice(err.message||"Commande non enregistrée. Vérifie les informations et réessaie.","error");}
 finally{btn.disabled=false;btn.textContent="Confirmer la commande (paiement à la livraison)";renderCart();}
});
try{await loadBrand();await loadProducts();await loadUser();}
catch(err){console.error("ZAAMARKET cart:",err);notice("Impossible de charger le panier ou la session. Réessaie après actualisation.","error");}
