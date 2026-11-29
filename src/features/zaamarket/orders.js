import { supabase } from "../../../supabase.js";
const $=id=>document.getElementById(id);
const root=$("orders");
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const money=(v,c="XOF")=>Number(v||0).toLocaleString("fr-FR")+" "+c;
const statusNames={a_confirmer:"À confirmer",en_attente_paiement:"En attente de paiement",confirmee:"Confirmée",en_preparation:"En préparation",expediee:"Expédiée",livree:"Livrée",annulee:"Annulée"};
const transitions={a_confirmer:["confirmee","annulee"],en_attente_paiement:["confirmee","annulee"],confirmee:["en_preparation","annulee"],en_preparation:["expediee","annulee"],expediee:["livree"],livree:[],annulee:[]};
let orders=[];
function say(message,error=false){const n=$("notice");n.textContent=message;n.classList.toggle("error",error)}
function stats(){
 $("total").textContent=orders.length;
 $("pending").textContent=orders.filter(x=>["a_confirmer","en_attente_paiement"].includes(x.statut)).length;
 $("prep").textContent=orders.filter(x=>x.statut==="en_preparation").length;
 $("sent").textContent=orders.filter(x=>x.statut==="expediee").length;
}
function render(){
 const term=$("search").value.trim().toLowerCase(),filter=$("filter").value;
 const rows=orders.filter(o=>(!filter||o.statut===filter)&&(!term||[o.reference,o.buyer_id,o.address?.pays,o.address?.ville,o.address?.secteur,o.recipient].join(" ").toLowerCase().includes(term)));
 root.replaceChildren();
 if(!rows.length){const p=document.createElement("p");p.className="empty";p.textContent="Aucune commande ne correspond à ces filtres.";root.append(p);return;}
 for(const o of rows){
  const card=document.createElement("article");card.className="order";
  const sellerItems=o.sellers.map(s=>'<section><strong>Commande vendeur</strong><p>Statut : '+esc(statusNames[s.statut]||s.statut)+'</p><ul class="items">'+s.items.map(i=>'<li>'+esc(i.nom_produit)+' × '+Number(i.quantite)+' — '+money(i.total_ligne,o.devise)+'</li>').join("")+'</ul></section>').join("");
  const pay=o.payments.map(p=>'<p>Paiement : '+esc(p.methode)+' · '+esc(p.statut)+' · '+money(p.montant,p.devise)+'</p>').join("");
  const shipment=o.shipments.map(s=>'<p>Livraison : '+esc(s.statut)+' · '+esc(s.transporteur||"Transporteur non affecté")+' · Suivi : '+esc(s.numero_suivi||"Non renseigné")+'</p>').join("");
  const address=o.address||{};
  const next=transitions[o.statut]||[];
  const options=next.map(s=>'<option value="'+s+'">'+statusNames[s]+'</option>').join("");
  card.innerHTML='<div class="order-head"><h2>'+esc(o.reference)+'</h2><span class="tag">'+esc(statusNames[o.statut]||o.statut)+'</span></div>'+
   '<p><strong>Total : '+money(o.total,o.devise)+'</strong> · Sous-total : '+money(o.sous_total,o.devise)+' · Livraison : '+money(o.frais_livraison,o.devise)+'</p>'+
   '<div class="order-grid"><section><strong>Livraison</strong><p>'+esc(address.pays)+' · '+esc(address.ville)+' · '+esc(address.secteur)+'</p><p>'+esc(address.details)+'</p><p>Destinataire : '+esc(o.recipient||"Non renseigné")+'</p><p>Téléphone : '+esc(o.phone||"Non renseigné")+'</p></section>'+
   '<section><strong>Articles</strong>'+sellerItems+pay+shipment+'</section></div>'+
   (o.note?'<p><strong>Note client :</strong> '+esc(o.note)+'</p>':'')+
   '<small>Créée le '+new Date(o.created_at).toLocaleString("fr-FR")+' · Client ID : '+esc(o.buyer_id)+'</small>'+
   '<div class="actions">'+(next.length?'<label>Faire évoluer le statut <select data-status-for="'+esc(o.id)+'">'+options+'</select></label><button type="button" data-update="'+esc(o.id)+'">Enregistrer le statut</button>':'<span class="tag">Aucune transition disponible</span>')+'</div>';
  root.append(card);
 }
}
async function load(){
 root.innerHTML='<p class="empty">Chargement des commandes…</p>';
 const {data:ordersData,error}=await supabase.from("za_orders").select("*").order("created_at",{ascending:false}).limit(200);
 if(error)throw error;
 orders=ordersData||[];
 if(orders.length){
  const ids=orders.map(x=>x.id);
  const [sellers,payments]=await Promise.all([
   supabase.from("za_seller_orders").select("*").in("order_id",ids),
   supabase.from("za_payments").select("*").in("order_id",ids)
  ]);
  if(sellers.error)throw sellers.error;if(payments.error)throw payments.error;
  const sellerIds=(sellers.data||[]).map(x=>x.id);
  const [items,shipments]=sellerIds.length?await Promise.all([
   supabase.from("za_order_items").select("*").in("seller_order_id",sellerIds),
   supabase.from("za_shipments").select("*").in("seller_order_id",sellerIds)
  ]):[{data:[],error:null},{data:[],error:null}];
  if(items.error)throw items.error;if(shipments.error)throw shipments.error;
  const itemMap=new Map();for(const item of items.data||[]){if(!itemMap.has(item.seller_order_id))itemMap.set(item.seller_order_id,[]);itemMap.get(item.seller_order_id).push(item)}
  const shipmentMap=new Map((shipments.data||[]).map(x=>[x.seller_order_id,x]));
  const sellerMap=new Map();for(const s of sellers.data||[]){if(!sellerMap.has(s.order_id))sellerMap.set(s.order_id,[]);sellerMap.get(s.order_id).push({...s,items:itemMap.get(s.id)||[],shipment:shipmentMap.get(s.id)})}
  const paymentMap=new Map();for(const p of payments.data||[]){if(!paymentMap.has(p.order_id))paymentMap.set(p.order_id,[]);paymentMap.get(p.order_id).push(p)}
  orders=orders.map(o=>{
   const sellerRows=sellerMap.get(o.id)||[];
   return {...o,address:o.adresse_livraison,recipient:sellerRows[0]?.destinataire_nom,phone:sellerRows[0]?.destinataire_telephone,sellers:sellerRows,payments:paymentMap.get(o.id)||[],shipments:sellerRows.map(s=>s.shipment).filter(Boolean)};
  });
 }
 stats();render();
}
const {data:{user},error:authError}=await supabase.auth.getUser();
if(authError||!user){say("Connexion requise. Accès réservé au fondateur ADDIBA.",true);root.innerHTML='<p class="empty">Accès refusé.</p>';}
else{
 const {data:profile,error}=await supabase.from("profils").select("role").eq("id",user.id).single();
 if(error||profile?.role!=="fondateur"){say("Accès refusé : compte fondateur requis.",true);root.innerHTML='<p class="empty">Accès refusé.</p>';}
 else{say("Administration ZAAMARKET connectée.");try{await load()}catch(e){console.error(e);say("Impossible de charger les commandes.",true);root.innerHTML='<p class="empty">Erreur de chargement des commandes.</p>';}}
}
root.addEventListener("click",async event=>{
 const button=event.target.closest("[data-update]");if(!button)return;
 const id=button.dataset.update,select=root.querySelector('[data-status-for="'+CSS.escape(id)+'"]');
 if(!select)return;
 button.disabled=true;
 try{
  const {data,error}=await supabase.rpc("za_founder_update_order_status",{p_order_id:id,p_status:select.value});
  if(error)throw error;
  if(!data?.success)throw new Error("La base n'a pas confirmé la modification.");
  say("Statut de commande mis à jour par Supabase.");
  await load();
 }catch(e){console.error(e);say(e.message||"Transition refusée par le serveur.",true);button.disabled=false;}
});
$("refresh").addEventListener("click",()=>load().catch(e=>say(e.message||"Actualisation impossible.",true)));
$("search").addEventListener("input",render);$("filter").addEventListener("change",render);
