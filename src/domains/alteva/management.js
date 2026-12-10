import { supabase } from "/Addiba/src/core/supabase-client.js";

const $ = (s) => document.querySelector(s);
const list = $("#requests");
const notice = $("#notice");
let requests = [];
let messages = [];
let clients = [];
let clientProfiles = new Map();
let clientManagement = new Map();

let founderUser = null;

const esc = (v) => String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const date = (v) => new Date(v).toLocaleString("fr-FR", {dateStyle:"medium",timeStyle:"short"});
const say = (message, error=false) => {
  notice.textContent = message;
  notice.style.background = error ? "#fff0f0" : "#eaf8f1";
  notice.style.color = error ? "#9d2020" : "#126244";
  notice.classList.add("show");
};
const labels = {
  nouvelle:"Nouvelle", en_examen:"En examen", besoin_precision:"Précisions requises",
  acceptee:"Acceptée", en_cours:"En cours", terminee:"Terminée", refusee:"Refusée"
};
const domains = {
  developpement_web:"Développement web", applications_mobiles:"Applications mobiles",
  intelligence_artificielle:"Intelligence artificielle", cybersecurite:"Cybersécurité",
  transformation_numerique:"Transformation numérique", recherche_innovation:"Recherche & innovation", autre:"Autre"
};
const types = {information:"Information",devis:"Devis",partenariat:"Partenariat",assistance:"Assistance"};

async function init() {
  const {data:{user},error} = await supabase.auth.getUser();
  if (error || !user) { location.replace("/Addiba/pages/auth/connexion.html"); return; }
  founderUser = user;
  const {data:profile,error:profileError} = await supabase.from("profils").select("role").eq("id",user.id).maybeSingle();
  if (profileError || profile?.role !== "fondateur") {
    await supabase.auth.signOut();
    location.replace("/Addiba/pages/auth/connexion.html");
    return;
  }
  $("#refresh").addEventListener("click",load);
  $("#filter").addEventListener("change",render);
  $("#client-search").addEventListener("input",renderClients);
  $("#client-status-filter").addEventListener("change",renderClients);
  $("#client-country-filter").addEventListener("change",renderClients);
  $("#search").addEventListener("input",render);
  await load();
}
async function load() {
  list.innerHTML = '<div class="empty">Chargement de tout l’historique des demandes…</div>';
  requests = [];
  const pageSize = 200;
  for (let from = 0; ; from += pageSize) {
    const {data:page,error} = await supabase.from("alteva_demandes")
      .select("id,reference,nom_complet,email,telephone,organisation,pays,domaine,type_demande,description,urgence,statut,internal_notes,client_user_id,created_at")
      .order("created_at",{ascending:false}).range(from,from+pageSize-1);
    if(error) { console.error(error); say("Impossible de charger les demandes. Vérifie les autorisations Supabase.",true); list.innerHTML='<div class="empty">Chargement impossible.</div>'; return; }
    requests.push(...(page||[]));
    if(!page || page.length < pageSize) break;
  }
  clients = buildClients(requests);
  const accountIds = [...new Set(requests.map(item=>item.client_user_id).filter(Boolean))];
  clientProfiles = new Map();

  if (accountIds.length) {
    const extended = await supabase.from("alteva_profils_clients")
      .select("user_id,nom_contact,telephone,type_client,pays,langue_preferee,fuseau_horaire,organisation,site_web,adresse,ville,region,code_postal,statut_relation")
      .in("user_id",accountIds);
    if (extended.error) { console.error("Profils ALTEVA",extended.error); say("Les demandes sont chargées, mais les profils détaillés ne sont pas tous accessibles.",true); }
    else (extended.data || []).forEach(item=>clientProfiles.set(item.user_id,item));
  }
  if (accountIds.length) {
    const managed = await supabase.from("alteva_gestion_clients")
      .select("user_id,statut_relation,note_privee")
      .in("user_id",accountIds);
    if (managed.error) { console.error("Suivi privé ALTEVA",managed.error); say("Les profils sont chargés, mais le suivi privé est indisponible.",true); }
    else clientManagement = new Map((managed.data || []).map(item=>[item.user_id,item]));
  } else clientManagement = new Map();
  if (requests.length) {
    const messageRows = [];
    let messageError = null;
    const requestIds = requests.map(item=>item.id);
    for (let i=0; i<requestIds.length; i+=100) {
      const {data:batch,error} = await supabase.from("alteva_messages")
        .select("id,demande_id,message,created_at")
        .in("demande_id",requestIds.slice(i,i+100))
        .order("created_at",{ascending:true});
      if (error) { messageError = error; break; }
      messageRows.push(...(batch||[]));
    }
    if (messageError) {
      console.error(messageError);
      say("Les demandes sont chargées, mais les messages clients ne sont pas disponibles.",true);
      messages = [];
    } else messages = messageRows;
  } else messages = [];
  $("#count-total").textContent = requests.length;
  $("#count-new").textContent = requests.filter(x=>x.statut==="nouvelle").length;
  $("#count-progress").textContent = requests.filter(x=>x.statut==="en_cours").length;
  $("#count-done").textContent = requests.filter(x=>x.statut==="terminee").length;
  renderClients();
  render();
  say(requests.length.toLocaleString("fr-FR")+" demande(s) chargée(s) — historique complet.");
}
function buildClients(rows) {
  const grouped = new Map();
  for (const request of rows) {
    // Les demandes sans compte restent des prospects distincts : ne pas fusionner des identités sur le seul e-mail.
    const key = request.client_user_id ? "user:" + request.client_user_id : "guest:" + request.id;
    const current = grouped.get(key);
    if (!current) grouped.set(key, {key, userId:request.client_user_id, name:request.nom_complet, email:request.email, phone:request.telephone, organization:request.organisation, country:request.pays, requests:[request], latest:request});
    else {
      current.requests.push(request);
      if (new Date(request.created_at) > new Date(current.latest.created_at)) current.latest = request;
      if (!current.phone && request.telephone) current.phone = request.telephone;
      if (!current.organization && request.organisation) current.organization = request.organisation;
    }
  }
  return [...grouped.values()].sort((a,b)=>new Date(b.latest.created_at)-new Date(a.latest.created_at));
}
const ISO_COUNTRY_CODES = "AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW".split(" ");
function getWorldCountries() {
  const names = new Intl.DisplayNames(["fr"], {type:"region"});
  return ISO_COUNTRY_CODES.map(code=>({code,name:names.of(code)}))
    .filter(item=>item.name && item.name !== item.code)
    .sort((a,b)=>a.name.localeCompare(b.name,"fr"));
}
function renderClients() {
  const target = $("#clients-list");
  if (!target) return;
  const term = ($("#client-search")?.value || "").trim().toLocaleLowerCase("fr");
  const statusFilter = $("#client-status-filter")?.value || "";
  const countryFilter = $("#client-country-filter")?.value || "";
  const filtered = clients.filter(client => {
    const profile = client.userId ? clientProfiles.get(client.userId) : null;
    const managed = client.userId ? clientManagement.get(client.userId) : null;
    const country = profile?.pays || client.country || "";
    const relation = managed?.statut_relation || "prospect";
    return (!statusFilter || relation === statusFilter) &&
      (!countryFilter || country === countryFilter) &&
      (!term || [profile?.nom_contact,client.name,client.email,profile?.organisation,client.organization,country]
      .some(v=>String(v||"").toLocaleLowerCase("fr").includes(term)));
  });
  const countrySelect = $("#client-country-filter");
  if (countrySelect && !countrySelect.dataset.worldListLoaded) {
    const countries = getWorldCountries();
    countrySelect.innerHTML = '<option value="">Tous les pays</option>' +
      countries.map(item=>'<option value="'+esc(item.name)+'">'+esc(item.name)+'</option>').join("");
    countrySelect.dataset.worldListLoaded = "true";
  }
  $("#client-count").textContent = clients.length;
  if (!filtered.length) { target.innerHTML = '<div class="empty">Aucun client ne correspond à cette recherche.</div>'; return; }
  target.innerHTML = filtered.map(client => {
    const extended = client.userId ? clientProfiles.get(client.userId) : null;
    const name = extended?.nom_contact || client.name || "Client sans nom";
    const phone = extended?.telephone || client.phone || "Téléphone non renseigné";
    const organization = extended?.organisation || client.organization || (extended?.type_client === "entreprise" ? "Entreprise" : "Particulier");
    const country = extended?.pays || client.country || "Pays non renseigné";
    const language = extended?.langue_preferee || "—";
    const timezone = extended?.fuseau_horaire || "—";
    const managed = client.userId ? clientManagement.get(client.userId) : null;
    const relation = managed?.statut_relation || "prospect";
    const privateNote = managed?.note_privee || "";
    const relationLabel = ({prospect:"Prospect",actif:"Client actif",inactif:"Inactif"})[relation] || relation;
    const profileFields = [
      ["Type de profil", extended?.type_client === "entreprise" ? "Entreprise" : extended?.type_client === "particulier" ? "Particulier" : "Non renseigné"],
      ["Nom du contact", name], ["Organisation", organization], ["E-mail", client.email],
      ["Téléphone", phone], ["Pays", country], ["Langue préférée", language],
      ["Fuseau horaire", timezone], ["Site web", extended?.site_web],
      ["Adresse", extended?.adresse], ["Ville", extended?.ville],
      ["Région / province", extended?.region], ["Code postal", extended?.code_postal]
    ];
    const profileHtml = profileFields.map(([label,value]) =>
      '<div class="profile-field"><span>'+esc(label)+'</span><strong>'+esc(value || "Non renseigné")+'</strong></div>'
    ).join("");
    const historyHtml = client.requests.map(request => {
      const requestMessages = messages.filter(message=>message.demande_id===request.id);
      return '<article class="history-item"><div class="history-head"><strong>'+esc(request.reference)+'</strong><span class="pill '+esc(request.statut)+'">'+esc(labels[request.statut]||request.statut)+'</span></div>'+
        '<div class="client-sub">'+date(request.created_at)+' · '+esc(types[request.type_demande]||request.type_demande)+' · '+esc(domains[request.domaine]||request.domaine)+'</div>'+
        '<p>'+esc(request.description)+'</p><div class="history-messages"><strong>Échanges avec ALTEVA</strong>'+
        (requestMessages.length ? requestMessages.map(message=>'<div class="history-message"><p>'+esc(message.message)+'</p><small>'+date(message.created_at)+'</small></div>').join("") : '<p class="client-sub">Aucun message enregistré pour cette demande.</p>')+
        '</div></article>';
    }).join("");
    return '<div class="client-card-wrap"><article class="client-row client-row-detail">'+
      '<div><strong>'+esc(name)+'</strong><div class="client-sub">'+esc(client.email)+'</div><div class="client-sub">'+esc(organization)+' · '+esc(country)+'</div><div class="client-sub">'+esc(phone)+' · Langue : '+esc(language)+' · Fuseau : '+esc(timezone)+'</div><span class="client-relation '+esc(relation)+'">'+esc(relationLabel)+'</span></div>'+
      '<div class="client-stats"><strong>'+client.requests.length+'</strong><span>demande(s)</span><small>Dernière : '+date(client.latest.created_at)+'</small></div>'+
      '<button type="button" class="client-open" data-client-key="'+esc(client.key)+'" aria-expanded="false">Consulter la fiche</button>'+
      '</article><section class="client-profile-panel" data-profile-key="'+esc(client.key)+'" hidden>'+
      '<h3>Profil complet du client</h3><div class="profile-grid">'+profileHtml+'</div>'+
      '<section class="crm-private"><h3>Suivi interne confidentiel</h3><form class="client-crm-form" data-user-id="'+esc(client.userId || "")+'"><label>Statut relationnel</label><select name="statut_relation"><option value="prospect" '+(relation==="prospect"?"selected":"")+'>Prospect</option><option value="actif" '+(relation==="actif"?"selected":"")+'>Client actif</option><option value="inactif" '+(relation==="inactif"?"selected":"")+'>Inactif</option></select><label>Notes privées du fondateur</label><textarea name="note_privee" maxlength="5000" placeholder="Notes de suivi confidentielles…">'+esc(privateNote)+'</textarea><button class="save" type="submit" '+(!client.userId?'disabled':'')+'>Enregistrer le suivi</button>'+(client.userId?'':'<small>Un compte client est nécessaire pour enregistrer ce suivi.</small>')+'</form></section>'+
      '<div class="history-title"><h3>Historique des demandes et échanges</h3><span>'+client.requests.length+' demande(s)</span></div>'+
      '<div class="client-history">'+historyHtml+'</div></section></div>';
  }).join("");
  target.querySelectorAll(".client-crm-form[data-user-id]").forEach(form => form.addEventListener("submit", saveClientCrm));
  target.querySelectorAll(".client-open").forEach(button => button.addEventListener("click", () => {
    const panel = [...target.querySelectorAll(".client-profile-panel")].find(item=>item.dataset.profileKey===button.dataset.clientKey);
    if (!panel) return;
    const opening = panel.hidden;
    panel.hidden = !opening;
    button.setAttribute("aria-expanded",String(opening));
    button.textContent = opening ? "Fermer la fiche" : "Consulter la fiche";
  }));
}
function render() {
  const term = $("#search").value.trim().toLocaleLowerCase("fr");
  const status = $("#filter").value;
  const filtered = requests.filter(x => (!status || x.statut===status) &&
    (!term || [x.reference,x.nom_complet,x.email,x.organisation,x.description].some(v=>String(v||"").toLocaleLowerCase("fr").includes(term))));
  if (!filtered.length) { list.innerHTML='<div class="empty">Aucune demande ne correspond à cette recherche.</div>'; return; }
  list.innerHTML = filtered.map(x => `
  <article class="item">
    <div>
      <div class="meta"><span class="ref">${esc(x.reference)}</span><span>${date(x.created_at)}</span><span class="pill ${esc(x.statut)}">${labels[x.statut]||esc(x.statut)}</span><span>Urgence : ${esc(x.urgence)}</span></div>
      <h3>${esc(x.nom_complet)} — ${esc(domains[x.domaine]||x.domaine)}</h3>
      <div class="meta"><span>${esc(x.email)}</span><span>${esc(x.telephone||"Téléphone non fourni")}</span><span>${esc(x.organisation||"Particulier")}</span><span>${esc(x.pays)}</span></div>
      <p class="description"><strong>Type :</strong> ${esc(types[x.type_demande]||x.type_demande)}\n\n${esc(x.description)}</p>
    </div>
    <form class="manage" data-id="${esc(x.id)}">
      <label>Statut de traitement</label>
      <select name="statut">${Object.entries(labels).map(([k,v])=>`<option value="${k}" ${x.statut===k?"selected":""}>${v}</option>`).join("")}</select>
      <label>Note interne (visible uniquement à l'administration)</label>
      <textarea name="internal_notes" maxlength="3000" placeholder="Notes de suivi…">${esc(x.internal_notes||"")}</textarea>
      <button class="save" type="submit">Enregistrer</button>
    </form>
    <section class="client-messages">
      <h4>Messages visibles par le client</h4>
      <div class="client-message-list">${messages.filter(msg=>msg.demande_id===x.id).map(msg=>'<div class="client-message"><p>'+esc(msg.message)+'</p><small>'+date(msg.created_at)+'</small></div>').join("") || '<p class="no-client-message">Aucun message envoyé au client.</p>'}</div>
      <form class="client-message-form" data-id="${esc(x.id)}">
        <label>Envoyer une réponse au client</label>
        <textarea name="client_message" maxlength="4000" minlength="2" required placeholder="Écris ici un message que le client pourra lire…"></textarea>
        <button class="save" type="submit">Envoyer au client</button>
      </form>
    </section>
  </article>`).join("");
  list.querySelectorAll("form.manage[data-id]").forEach(form => form.addEventListener("submit",save));
  list.querySelectorAll("form.client-message-form[data-id]").forEach(form => form.addEventListener("submit",sendClientMessage));
}
async function saveClientCrm(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const userId = form.dataset.userId;
  const button = form.querySelector("button");
  if (!userId) return;
  button.disabled = true;
  try {
    const values = new FormData(form);
    const payload = {
      user_id:userId,
      statut_relation:String(values.get("statut_relation")),
      note_privee:String(values.get("note_privee") || "").trim() || null,
      created_by:founderUser.id,
      updated_by:founderUser.id,
      updated_at:new Date().toISOString()
    };
    const {error} = await supabase.from("alteva_gestion_clients").upsert(payload,{onConflict:"user_id"});
    if (error) throw error;
    say("Le suivi confidentiel du client a été enregistré.");
    await load();
  } catch(error) {
    console.error(error);
    say("Enregistrement du suivi impossible. Vérifie les autorisations et la connexion.",true);
  } finally {
    button.disabled = false;
  }
}
async function sendClientMessage(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector("button");
  const text = String(form.elements.client_message.value || "").trim();
  if (text.length < 2 || text.length > 4000) {
    say("Le message doit contenir entre 2 et 4 000 caractères.",true);
    return;
  }
  button.disabled = true;
  try {
    const {error} = await supabase.from("alteva_messages").insert({
      demande_id:form.dataset.id,
      auteur_id:founderUser.id,
      message:text
    });
    if (error) throw error;
    say("Le message a été envoyé au client.");
    await load();
  } catch(error) {
    console.error(error);
    say("L’envoi du message a échoué. Vérifie la connexion et les autorisations.",true);
  } finally {
    button.disabled = false;
  }
}
async function save(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector("button");
  button.disabled = true;
  try {
    const values = new FormData(form);
    const {error} = await supabase.from("alteva_demandes").update({
      statut:String(values.get("statut")),
      internal_notes:String(values.get("internal_notes")||"").trim()||null,
      updated_at:new Date().toISOString()
    }).eq("id",form.dataset.id);
    if(error) throw error;
    say("La demande a été mise à jour.");
    await load();
  } catch(error) {
    console.error(error);
    say("La mise à jour a échoué. Vérifie ta connexion et tes autorisations.",true);
  } finally {
    button.disabled = false;
  }
}
init().catch(error => { console.error(error); say("Erreur lors de l'ouverture de l'espace ALTEVA.",true); });
