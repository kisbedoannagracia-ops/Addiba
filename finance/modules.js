import {financeSupabase} from "./finance-client.js";
const $=id=>document.getElementById(id);
const moduleName=document.body.dataset.module;
const labels={draft:"Brouillon",pending:"En attente",processing:"En traitement",succeeded:"Confirmée par le partenaire",failed:"Échec",cancelled:"Annulée",refunded:"Remboursée",requested:"Demande enregistrée",pending_partner:"En attente du partenaire",active:"Actif chez le partenaire",frozen:"Gelée",blocked:"Bloquée",expired:"Expirée",invited:"Invitation en attente",suspended:"Suspendu",removed:"Retiré"};
const roles={owner:"Propriétaire",admin:"Administrateur",operator:"Opérateur",viewer:"Consultation"};
function el(tag,cls,txt){const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;}
function item(title,details,status){const n=el("article","module-item");n.append(el("h3","",title),el("p","",details));if(status)n.append(el("span","module-tag",labels[status]||status));return n;}
async function start(){
 const {data:{user},error:authError}=await financeSupabase.auth.getUser();
 if(authError||!user){location.href="./connexion.html";return;}
 $("welcome").textContent="Connecté : "+(user.email||"compte ADDIBA FINANCE");
 const {data:accounts,error}=await financeSupabase.from("finance_accounts").select("id,display_name,account_type,country_code,currency_code,status").order("created_at",{ascending:false});
 if(error)throw error;
 const root=$("moduleContent");root.replaceChildren();
 if(moduleName==="pay"){
  const rows=[];
  for(const a of accounts||[]){const {data,error:e}=await financeSupabase.from("finance_payment_requests").select("id,account_id,request_type,amount,currency_code,status,created_at").eq("account_id",a.id).order("created_at",{ascending:false}).limit(50);if(e)throw e;for(const r of data||[])rows.push({...r,account_name:a.display_name});}
  rows.sort((a,b)=>new Date(b.created_at)-new Date(a.created_at));
  $("metricOne").textContent=String(accounts?.length||0);$("metricTwo").textContent=String(rows.length);
  if(!rows.length){root.className="module-empty";root.textContent="Aucune demande de paiement enregistrée pour tes comptes. Les encaissements restent désactivés jusqu'à la connexion d'un partenaire autorisé.";return;}
  root.className="module-list";for(const r of rows){const amount=new Intl.NumberFormat("fr-FR",{maximumFractionDigits:2}).format(Number(r.amount))+" "+r.currency_code;root.append(item("Demande de paiement",r.account_name+" · "+(r.request_type||"Type non précisé")+" · "+amount+" · "+new Date(r.created_at).toLocaleString("fr-FR"),r.status));}
 }else if(moduleName==="cards"){
  const rows=[];for(const a of accounts||[]){const {data,error:e}=await financeSupabase.from("finance_cards").select("id,account_id,card_kind,card_network,last_four,cardholder_label,status,currency_code,spending_limit,created_at").eq("account_id",a.id).order("created_at",{ascending:false});if(e)throw e;for(const r of data||[])rows.push({...r,account_name:a.display_name});}
  $("metricOne").textContent=String(accounts?.length||0);$("metricTwo").textContent=String(rows.length);
  if(!rows.length){root.className="module-empty";root.textContent="Aucune carte n'est enregistrée sur tes comptes. L'émission sera ouverte après la signature d'un accord avec un émetteur autorisé.";return;}
  root.className="module-grid";for(const r of rows){const card=el("article","module-card");const visual=el("div","module-visual");visual.append(el("span","","ADDIBA FINANCE"),el("strong","",r.last_four?"•••• •••• •••• "+r.last_four:"Carte en préparation"),el("small","",r.cardholder_label||r.account_name));card.append(visual,el("h3","",r.card_kind==="virtual"?"Carte virtuelle":"Carte physique"),el("p","",r.account_name+" · "+(r.card_network||"Réseau non précisé")));if(r.spending_limit!==null)card.append(el("p","", "Plafond : "+new Intl.NumberFormat("fr-FR").format(Number(r.spending_limit))+" "+(r.currency_code||"")));card.append(el("span","module-tag",labels[r.status]||r.status));root.append(card);}
 }else if(moduleName==="business"){
  const professional=(accounts||[]).filter(a=>a.account_type!=="particulier");$("metricOne").textContent=String(professional.length);
  const {data:members,error:me}=await financeSupabase.from("finance_business_members").select("account_id,member_user_id,member_role,status,created_at").order("created_at",{ascending:false}).limit(100);if(me)throw me;
  $("metricTwo").textContent=String(members?.length||0);
  if(professional.length){root.className="module-grid";for(const a of professional)root.append(item(a.display_name,a.account_type.replaceAll("_"," ")+" · "+a.country_code+" · "+a.currency_code,a.status));}else{root.className="module-empty";root.textContent="Aucun compte professionnel approuvé n'est actuellement associé à ton profil. Les entreprises externes restent soumises à validation.";}
  const team=$("teamContent");team.replaceChildren();if(!members?.length){team.className="module-empty";team.textContent="Aucun membre d'équipe n'est encore associé à tes comptes visibles.";}else{team.className="module-grid";for(const m of members){const a=(accounts||[]).find(x=>x.id===m.account_id);team.append(item(roles[m.member_role]||m.member_role,(a?.display_name||"Organisation") +" · Membre "+String(m.member_user_id||"identifiant indisponible").slice(0,8)+"…",m.status));}}
 }
}
start().catch(e=>{console.error("ADDIBA FINANCE module:",e);const root=$("moduleContent");if(root){root.className="module-empty";root.textContent="Les informations ne peuvent pas être chargées pour le moment. Vérifie ta connexion puis réessaie.";}});
