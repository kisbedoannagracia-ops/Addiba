import { supabase } from "/Addiba/src/core/supabase-client.js";

const $ = (selector) => document.querySelector(selector);
const notice = $("#network-notice");
const esc = (value) => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let activeCompany = null;
let directoryRows = [];
let diagnosticStage = "initialisation";

function say(message, success = false) {
  notice.textContent = message;
  notice.className = "network-notice show" + (success ? " success" : "");
}
function normalize(value) { return String(value || "").trim(); }

async function loadCompanyContext() {
  diagnosticStage = "vérification de la session";
  const {data:{user},error:authError}=await supabase.auth.getUser();
  if(authError && !/auth session missing/i.test(authError.message || "")) throw authError;
  if(!user){
    say("Vous n’êtes pas connecté à ADDIBA. Connectez-vous pour accéder au Réseau professionnel.");
    const directory = $("#network-directory");
    if (directory) directory.innerHTML = '<div class="empty">Connexion requise pour consulter l’annuaire. <a href="/Addiba/pages/auth/connexion.html">Se connecter à ADDIBA</a>, puis revenir ici depuis votre espace entreprise.</div>';
    $("#network-count").textContent = "Connexion requise";
    return false;
  }
  diagnosticStage = "lecture des adhésions de votre compte";
  const {data:members,error:memberError}=await supabase.from("membres_entreprises")
    .select("entreprise_id,role,statut,created_at").eq("utilisateur_id",user.id).eq("statut","actif").order("created_at",{ascending:true});
  if(memberError) throw memberError;
  const ids=[...new Set((members||[]).map(row=>row.entreprise_id))];
  if(!ids.length){say("Aucune adhésion active n’est associée à votre compte. L’annuaire est réservé aux comptes professionnels ADDIBA.");return false;}
  diagnosticStage = "lecture des entreprises auxquelles vous êtes rattaché";
  const {data:companies,error:companyError}=await supabase.from("entreprises")
    .select("id,nom,secteur,pays,statut").in("id",ids);
  if(companyError) throw companyError;
  const approved=(companies||[]).filter(row=>row.statut==="approuvee");
  if(!approved.length){say("Votre entreprise doit être approuvée par ADDIBA avant de rejoindre le réseau.");return false;}
  activeCompany=approved[0];
  const member=members.find(row=>row.entreprise_id===activeCompany.id);
  if(!["proprietaire","administrateur"].includes(member?.role)){
    $("#network-profile-form").hidden=true;
    say("Vous pouvez consulter l’annuaire. La gestion de la fiche publique est réservée au propriétaire ou à l’administrateur.");
  }
  diagnosticStage = "chargement de votre fiche professionnelle";
  await loadOwnProfile();
  return true;
}

async function loadOwnProfile(){
  const {data,error}=await supabase.from("profils_entreprises_publics").select("*").eq("entreprise_id",activeCompany.id).maybeSingle();
  if(error) throw error;
  const form=$("#network-profile-form");
  const row=data||{};
  const values={
    nom_public:row.nom_public||activeCompany.nom||"",
    secteur_public:row.secteur_public||activeCompany.secteur||"",
    pays_public:row.pays_public||activeCompany.pays||"",
    site_web:row.site_web||"",
    email_public:row.email_public||"",
    telephone_public:row.telephone_public||"",
    description_publique:row.description_publique||""
  };
  Object.entries(values).forEach(([key,value])=>{form.elements[key].value=value;});
  ["afficher_site_web","afficher_email","afficher_telephone","visible"].forEach(key=>{form.elements[key].checked=Boolean(row[key]);});
}

$("#network-profile-form").addEventListener("submit",async event=>{
  event.preventDefault();
  const form=event.currentTarget;
  const submit=form.querySelector('button[type="submit"]');
  if(submit.disabled)return;
  const v=new FormData(form);
  const payload={
    entreprise_id:activeCompany.id,
    nom_public:normalize(v.get("nom_public")),
    secteur_public:normalize(v.get("secteur_public"))||null,
    pays_public:normalize(v.get("pays_public")),
    site_web:normalize(v.get("site_web"))||null,
    email_public:normalize(v.get("email_public"))||null,
    telephone_public:normalize(v.get("telephone_public"))||null,
    description_publique:normalize(v.get("description_publique")),
    afficher_site_web:v.has("afficher_site_web"),
    afficher_email:v.has("afficher_email"),
    afficher_telephone:v.has("afficher_telephone"),
    visible:v.has("visible"),
    updated_at:new Date().toISOString()
  };
  if(payload.nom_public.length<2||!payload.pays_public)return say("Le nom public et le pays sont obligatoires.");
  if(payload.site_web&&!/^https:\/\//i.test(payload.site_web))return say("Le site web doit commencer par https://.");
  if(payload.afficher_email&&!payload.email_public)return say("Ajoutez une adresse e-mail avant de choisir son affichage.");
  if(payload.afficher_telephone&&!payload.telephone_public)return say("Ajoutez un numéro avant de choisir son affichage.");
  submit.disabled=true;submit.textContent="Enregistrement…";
  try{
    const {error}=await supabase.from("profils_entreprises_publics").upsert(payload,{onConflict:"entreprise_id"});
    if(error)throw error;
    say(payload.visible?"Votre fiche a été publiée dans l’annuaire.":"Votre fiche a été enregistrée. Elle n’est pas publiée.",true);
    await loadDirectory();
  }catch(error){console.error(error);say("Impossible d’enregistrer la fiche. Vérifiez vos autorisations et réessayez.");}
  finally{submit.disabled=false;submit.textContent="Enregistrer ma fiche";}
});

function renderDirectory(){
  const q=normalize($("#network-search").value).toLocaleLowerCase("fr");
  const country=normalize($("#network-country").value).toLocaleLowerCase("fr");
  const sector=normalize($("#network-sector").value).toLocaleLowerCase("fr");
  const rows=directoryRows.filter(row=>{
    const text=[row.nom_public,row.secteur_public,row.description_publique,row.pays_public].join(" ").toLocaleLowerCase("fr");
    return (!q||text.includes(q))&&(!country||String(row.pays_public||"").toLocaleLowerCase("fr").includes(country))&&(!sector||String(row.secteur_public||"").toLocaleLowerCase("fr").includes(sector));
  });
  $("#network-count").textContent=rows.length+" entreprise"+(rows.length>1?"s":"");
  const target=$("#network-directory");
  if(!rows.length){target.innerHTML='<div class="empty">Aucune entreprise ne correspond à votre recherche. Les entreprises apparaissent ici lorsqu’elles publient leur fiche.</div>';return;}
  target.innerHTML=rows.map(row=>{
    const contacts=[];
    if(row.afficher_site_web&&row.site_web)contacts.push('<a href="'+esc(row.site_web)+'" target="_blank" rel="noopener noreferrer">Site web ↗</a>');
    if(row.afficher_email&&row.email_public)contacts.push('<a href="mailto:'+esc(row.email_public)+'">'+esc(row.email_public)+'</a>');
    if(row.afficher_telephone&&row.telephone_public)contacts.push('<a href="tel:'+esc(row.telephone_public)+'">'+esc(row.telephone_public)+'</a>');
    return '<article class="company-card"><h3>'+esc(row.nom_public)+'</h3><p class="company-meta">'+esc(row.secteur_public||"Secteur non précisé")+' · '+esc(row.pays_public)+'</p><p class="company-description">'+esc(row.description_publique||"Cette entreprise n’a pas encore ajouté de présentation.")+'</p>'+(contacts.length?'<div class="company-contacts">'+contacts.join("")+'</div>':"")+'</article>';
  }).join("");
}

async function loadDirectory(){
  diagnosticStage = "chargement de l’annuaire public";
  const {data,error}=await supabase.from("annuaire_entreprises_publics")
    .select("entreprise_id,nom_public,secteur_public,pays_public,description_publique,site_web,email_public,telephone_public,afficher_site_web,afficher_email,afficher_telephone")
    .order("nom_public",{ascending:true});
  if(error)throw error;
  directoryRows=data||[];
  renderDirectory();
}
["#network-search","#network-country","#network-sector"].forEach(selector=>$(selector).addEventListener("input",renderDirectory));

function describeTechnicalError(error) {
  const parts = [
    error?.message,
    error?.code ? "Code " + error.code : "",
    error?.details,
    error?.hint ? "Conseil : " + error.hint : ""
  ].filter(Boolean);
  return parts.join(" — ").slice(0, 700) || "Erreur inconnue (aucun détail renvoyé).";
}

async function init(){
  try{
    const ready=await loadCompanyContext();
    if(!ready)return;
    await loadDirectory();
    say("Réseau ADDIBA chargé.", true);
  }catch(error){
    console.error("Réseau ADDIBA — étape : " + diagnosticStage, error);
    say("Échec à l’étape « " + diagnosticStage + " » : " + describeTechnicalError(error));
  }
}
init();
