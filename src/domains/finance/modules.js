import {financeSupabase} from "/Addiba/src/domains/finance/client.js";

const $=id=>document.getElementById(id);
const moduleName=document.body.dataset.module;
const labels={
  draft:"Brouillon",pending:"En attente",under_review:"En vérification",
  processing:"En traitement",succeeded:"Confirmée par le partenaire",failed:"Échec",
  cancelled:"Annulée",refunded:"Remboursée",requested:"Demande enregistrée",
  pending_partner:"En attente du partenaire",active:"Actif",frozen:"Gelée",
  blocked:"Bloquée",expired:"Expirée",invited:"Invitation en attente",
  suspended:"Suspendu",removed:"Retiré",approved:"Approuvé",rejected:"Refusé",
  posted:"Comptabilisé",created:"Créée",initiated:"Initiée",requires_action:"Action requise",authorized:"Autorisée",captured:"Capturée",declined:"Refusée par le prestataire",reversed:"Annulée par le prestataire",partially_refunded:"Partiellement remboursée",disputed:"Contestée",issued:"Émise",delivered:"Livrée",activated:"Activée",inactive:"Inactive",locked:"Verrouillée"
};
const roles={owner:"Propriétaire",admin:"Administrateur",operator:"Opérateur",viewer:"Consultation",finance_manager:"Responsable financier"};
const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;};
const money=(value,currency)=>{const amount=Number(value);return (Number.isFinite(amount)?new Intl.NumberFormat("fr-FR",{maximumFractionDigits:2}).format(amount):"Montant indisponible")+" "+(currency||"");};
const dateTime=value=>{if(!value)return "Date indisponible";const date=new Date(value);return Number.isNaN(date.getTime())?"Date indisponible":date.toLocaleString("fr-FR");};
function item(title,details,status){
  const n=el("article","module-item");
  n.append(el("h3","",title),el("p","",details));
  if(status)n.append(el("span","module-tag",labels[status]||status));
  return n;
}
function empty(root,message){
  root.replaceChildren(el("div","module-empty",message));
  root.className="module-empty";
}
async function start(){
  const {data:{user},error:authError}=await financeSupabase.auth.getUser();
  if(authError||!user){location.replace("/Addiba/pages/finance/connexion.html");return;}
  $("welcome").textContent="Connecté : "+(user.email||"compte ADDIBA FINANCE");

  const {data:accounts,error}=await financeSupabase
    .from("finance_accounts")
    .select("id,display_name,account_type,country_code,currency_code,status,created_at")
    .order("created_at",{ascending:false});
  if(error)throw error;
  const accessible=accounts||[];
  const ids=accessible.map(a=>a.id);
  const names=new Map(accessible.map(a=>[a.id,a.display_name||"Compte"]));
  const root=$("moduleContent");

  if(moduleName==="pay"){
    $("metricOne").textContent=String(accessible.length);
    if(!ids.length){$("metricTwo").textContent="0";empty(root,"Aucun compte accessible. Les encaissements restent désactivés jusqu'à l'intégration d'un partenaire autorisé.");return;}
    const {data:rows,error:queryError}=await financeSupabase
      .from("finance_payment_requests")
      .select("id,account_id,request_type,amount,currency_code,status,created_at")
      .in("account_id",ids)
      .order("created_at",{ascending:false})
      .limit(100);
    if(queryError)throw queryError;
    $("metricTwo").textContent=String(rows?.length||0);
    if(!rows?.length){empty(root,"Aucune demande de paiement enregistrée pour tes comptes. Cette page reste en consultation tant qu'un partenaire autorisé n'est pas connecté.");return;}
    root.className="module-list";root.replaceChildren();
    for(const r of rows){
      const details=[names.get(r.account_id)||"Compte",r.request_type||"Type non précisé",money(r.amount,r.currency_code),dateTime(r.created_at)].join(" · ");
      root.append(item("Demande de paiement",details,r.status));
    }
    return;
  }

  if(moduleName==="cards"){
    $("metricOne").textContent=String(accessible.length);
    if(!ids.length){$("metricTwo").textContent="0";empty(root,"Aucun compte accessible. Les cartes seront proposées après validation des comptes et accord avec un émetteur autorisé.");return;}
    const {data:rows,error:queryError}=await financeSupabase
      .from("finance_cards")
      .select("id,account_id,card_kind,card_network,last_four,cardholder_label,status,currency_code,spending_limit,created_at")
      .in("account_id",ids)
      .order("created_at",{ascending:false})
      .limit(100);
    if(queryError)throw queryError;
    $("metricTwo").textContent=String(rows?.length||0);
    if(!rows?.length){empty(root,"Aucune carte n'est enregistrée sur tes comptes. L'émission reste désactivée jusqu'à l'accord d'un établissement émetteur autorisé.");return;}
    root.className="module-grid";root.replaceChildren();
    for(const r of rows){
      const card=el("article","module-card");
      const visual=el("div","module-visual");
      visual.append(el("span","","ADDIBA FINANCE"),el("strong","",r.last_four?"•••• •••• •••• "+r.last_four:"Carte enregistrée"),el("small","",r.cardholder_label||names.get(r.account_id)||"Titulaire non renseigné"));
      card.append(visual,el("h3","",r.card_kind==="virtual"?"Carte virtuelle":r.card_kind==="physical"?"Carte physique":"Carte"),el("p","",(names.get(r.account_id)||"Compte")+" · "+(r.card_network||"Réseau non précisé")));
      if(r.spending_limit!==null&&r.spending_limit!==undefined)card.append(el("p","","Plafond indicatif enregistré : "+money(r.spending_limit,r.currency_code)));
      card.append(el("span","module-tag",labels[r.status]||r.status||"Statut indisponible"));
      root.append(card);
    }
    return;
  }

  if(moduleName==="business"){
    const professional=accessible.filter(a=>a.account_type&&a.account_type!=="particulier");
    $("metricOne").textContent=String(professional.length);
    const team=$("teamContent");
    if(!professional.length){
      $("metricTwo").textContent="0";
      empty(root,"Aucun compte professionnel approuvé n'est actuellement associé à ton profil. Les entreprises externes restent soumises à vérification et validation.");
      empty(team,"Aucun membre d'équipe ne peut être affiché sans compte professionnel accessible.");
      return;
    }
    const professionalIds=professional.map(a=>a.id);
    const {data:members,error:memberError}=await financeSupabase
      .from("finance_business_members")
      .select("account_id,member_user_id,member_role,status,created_at")
      .in("account_id",professionalIds)
      .order("created_at",{ascending:false})
      .limit(100);
    if(memberError)throw memberError;
    $("metricTwo").textContent=String(members?.length||0);
    root.className="module-grid";root.replaceChildren();
    for(const a of professional)root.append(item(a.display_name||"Compte professionnel",[a.account_type.replaceAll("_"," "),a.country_code,a.currency_code].filter(Boolean).join(" · "),a.status));
    if(!members?.length){empty(team,"Aucun membre d'équipe n'est encore associé à tes comptes professionnels accessibles.");}
    else{
      team.className="module-grid";team.replaceChildren();
      for(const m of members){
        const account=professional.find(a=>a.id===m.account_id);
        const shortId=m.member_user_id?String(m.member_user_id).slice(0,8)+"…":"Identifiant indisponible";
        team.append(item(roles[m.member_role]||"Rôle non défini",(account?.display_name||"Organisation")+" · Membre "+shortId,m.status));
      }
    }
  }
}
const moduleTimeout=setTimeout(()=>{
  const root=$("moduleContent");
  if(root&&root.textContent.trim()==="Chargement…")empty(root,"Le chargement prend trop de temps. Vérifie ta connexion, puis actualise la page.");
  for(const id of ["metricOne","metricTwo"]){const metric=$(id);if(metric&&metric.textContent==="—")metric.textContent="Indisponible";}
},15000);
start().catch(error=>{
  console.error("ADDIBA FINANCE module:",error);
  const root=$("moduleContent");
  if(root)empty(root,"Impossible de charger ces informations. Vérifie ta connexion et réessaie. Aucune opération financière n'a été exécutée.");
  for(const id of ["metricOne","metricTwo"]){const metric=$(id);if(metric&&metric.textContent==="—")metric.textContent="Indisponible";}
  const notice=document.querySelector(".module-notice");
  if(notice){notice.setAttribute("role","status");notice.setAttribute("aria-live","polite");}
}).finally(()=>clearTimeout(moduleTimeout));
