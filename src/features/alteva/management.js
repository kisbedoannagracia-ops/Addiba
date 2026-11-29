import { supabase } from "../../lib/supabase-client.js";

const $ = (selector) => document.querySelector(selector);
const root = $("#requests");
const statusOptions = [
  ["nouvelle","Nouvelle"],["en_examen","En examen"],["besoin_precision","Précisions requises"],
  ["acceptee","Acceptée"],["en_cours","En cours"],["terminee","Terminée"],["refusee","Refusée"]
];
const serviceLabels={developpement_web:"Développement web",applications_mobiles:"Applications mobiles",intelligence_artificielle:"Intelligence artificielle",cybersecurite:"Cybersécurité",transformation_numerique:"Transformation numérique",recherche_innovation:"Recherche & innovation",autre:"Autre besoin"};
let allRequests = [];
let allClients = [];
let allClientProfiles = [];

function notice(text, error = false) {
  const node = $("#notice");
  if (!node) return;
  node.textContent = text;
  node.classList.toggle("error", error);
}
function node(tag, text, className) {
  const el = document.createElement(tag);
  if (text != null) el.textContent = text;
  if (className) el.className = className;
  return el;
}
function updateStats(rows) {
  $("#count-total").textContent = rows.length;
  $("#count-new").textContent = rows.filter(x => x.status === "nouvelle").length;
  $("#count-progress").textContent = rows.filter(x => ["en_examen","besoin_precision","acceptee","en_cours"].includes(x.status)).length;
  $("#count-done").textContent = rows.filter(x => ["terminee","refusee","annulee"].includes(x.status)).length;
}
const ALTEVA_COUNTRIES = ["Afghanistan","Afrique du Sud","Albanie","Algérie","Allemagne","Andorre","Angola","Antigua-et-Barbuda","Arabie saoudite","Argentine","Arménie","Australie","Autriche","Azerbaïdjan","Bahamas","Bahreïn","Bangladesh","Barbade","Belgique","Belize","Bénin","Bhoutan","Biélorussie","Bolivie","Bosnie-Herzégovine","Botswana","Brésil","Brunei","Bulgarie","Burkina Faso","Burundi","Cambodge","Cameroun","Canada","Cap-Vert","Chili","Chine","Chypre","Colombie","Comores","Congo","Corée du Nord","Corée du Sud","Costa Rica","Côte d’Ivoire","Croatie","Cuba","Danemark","Djibouti","Dominique","Égypte","Émirats arabes unis","Équateur","Érythrée","Espagne","Estonie","Eswatini","États-Unis","Éthiopie","Fidji","Finlande","France","Gabon","Gambie","Géorgie","Ghana","Grèce","Grenade","Guatemala","Guinée","Guinée-Bissau","Guinée équatoriale","Guyana","Haïti","Honduras","Hongrie","Îles Marshall","Îles Salomon","Inde","Indonésie","Irak","Iran","Irlande","Islande","Israël","Italie","Jamaïque","Japon","Jordanie","Kazakhstan","Kenya","Kirghizistan","Kiribati","Koweït","Laos","Lesotho","Lettonie","Liban","Liberia","Libye","Liechtenstein","Lituanie","Luxembourg","Macédoine du Nord","Madagascar","Malaisie","Malawi","Maldives","Mali","Malte","Maroc","Maurice","Mauritanie","Mexique","Micronésie","Moldavie","Monaco","Mongolie","Monténégro","Mozambique","Myanmar","Namibie","Nauru","Népal","Nicaragua","Niger","Nigeria","Norvège","Nouvelle-Zélande","Oman","Ouganda","Ouzbékistan","Pakistan","Palaos","Panama","Papouasie-Nouvelle-Guinée","Paraguay","Pays-Bas","Pérou","Philippines","Pologne","Portugal","Qatar","République centrafricaine","République démocratique du Congo","République dominicaine","Roumanie","Royaume-Uni","Russie","Rwanda","Saint-Christophe-et-Niévès","Sainte-Lucie","Saint-Marin","Saint-Vincent-et-les-Grenadines","Salvador","Samoa","Sao Tomé-et-Principe","Sénégal","Serbie","Seychelles","Sierra Leone","Singapour","Slovaquie","Slovénie","Somalie","Soudan","Soudan du Sud","Sri Lanka","Suède","Suisse","Suriname","Syrie","Tadjikistan","Tanzanie","Tchad","Tchéquie","Thaïlande","Timor oriental","Togo","Tonga","Trinité-et-Tobago","Tunisie","Turkménistan","Turquie","Tuvalu","Ukraine","Uruguay","Vanuatu","Vatican","Venezuela","Viêt Nam","Yémen","Zambie","Zimbabwe"];

function renderClients(rows, profiles = allClientProfiles) {
  const host = $("#clients-list");
  if (!host) return;
  host.replaceChildren();
  const clients = new Map();
  for (const profile of profiles || []) {
    const key = profile.user_id;
    if (!key) continue;
    clients.set(key, {
      name: profile.nom_complet || "Client ALTEVA",
      email: "E-mail non renseigné",
      country: profile.pays || "",
      phone: profile.telephone || "",
      organization: profile.organisation || "",
      city: profile.ville || "",
      count: 0,
      hasAccount: true
    });
  }
  for (const item of rows || []) {
    const key = item.created_by || ("anonymous:" + item.id);
    if (!clients.has(key)) {
      clients.set(key, {
        name: item.full_name || "Contact ALTEVA",
        email: item.email || "E-mail non renseigné",
        country: item.country || "",
        phone: item.phone || "",
        organization: item.organization || "",
        city: item.city || "",
        count: 0,
        hasAccount: !!item.created_by
      });
    }
    const client = clients.get(key);
    client.count++;
    if (!client.name || client.name === "Client ALTEVA") client.name = item.full_name || client.name;
    if (client.email === "E-mail non renseigné" && item.email) client.email = item.email;
    if (!client.country && item.country) client.country = item.country;
    if (!client.phone && item.phone) client.phone = item.phone;
    if (!client.organization && item.organization) client.organization = item.organization;
  }
  allClients = [...clients.values()];
  const countries = [...new Set([...ALTEVA_COUNTRIES, ...allClients.map(x => x.country.trim()).filter(Boolean)])].sort((a,b)=>a.localeCompare(b,"fr"));
  const countrySelect = $("#client-country-filter");
  if (countrySelect) {
    const selected = countrySelect.value;
    countrySelect.replaceChildren(new Option("Tous les pays",""));
    if (!countries.length) {
      const emptyOption = new Option("Aucun pays enregistré","");
      emptyOption.disabled = true;
      countrySelect.add(emptyOption);
    } else countries.forEach(country => countrySelect.add(new Option(country,country)));
    countrySelect.value = countries.includes(selected) ? selected : "";
  }
  const query = ($("#client-search")?.value || "").trim().toLowerCase();
  const country = countrySelect?.value || "";
  const type = $("#client-status-filter")?.value || "";
  const list = allClients.filter(x =>
    (!country || x.country === country) &&
    (!type || (type === "compte" ? x.hasAccount : !x.hasAccount)) &&
    (!query || [x.name,x.email,x.country,x.organization,x.city].join(" ").toLowerCase().includes(query))
  );
  $("#client-count").textContent = list.length;
  if (!list.length) {
    host.append(node("p", allClients.length
      ? "Aucun contact ne correspond aux filtres."
      : "Aucun client ALTEVA n'est encore enregistré. Les fiches apparaîtront lorsqu'un client aura créé son profil ALTEVA ou envoyé une demande de service.", "empty"));
    return;
  }
  for (const client of list) {
    const card = node("article",null,"client-row");
    const info = node("div");
    info.append(node("strong",client.name),node("p",client.email),node("small",[client.country,client.city,client.organization,client.count+" demande(s)",client.hasAccount?"Compte client":"Sans compte"].filter(Boolean).join(" · ")));
    card.append(info);
    host.append(card);
  }
}
async function loadRequests() {
  root?.replaceChildren(node("p","Chargement des demandes…","empty"));
  const { data, error } = await supabase.from("addiba_service_requests")
    .select("id,reference,brand,service_type,request_type,full_name,email,phone,organization,country,city,origin,destination,requested_date,passengers,vehicle_type,parcel_description,cargo_description,description,urgency,status,created_at,created_by")
    .eq("brand","ALTEVA").order("created_at",{ascending:false}).limit(500);
  if (error) throw error;
  allRequests = data || [];
  const { data: profiles, error: profilesError } = await supabase.from("alteva_client_profiles")
    .select("user_id,nom_complet,telephone,type_client,organisation,pays,ville,region,site_web,updated_at")
    .order("updated_at",{ascending:false}).limit(1000);
  if (profilesError) throw profilesError;
  allClientProfiles = profiles || [];
  const ids = allRequests.map(x=>x.id);
  if (ids.length) {
    const { data: notes, error: notesError } = await supabase.from("addiba_service_request_notes")
      .select("id,request_id,note,created_at").in("request_id", ids).order("created_at",{ascending:true});
    if (notesError) throw notesError;
    const byRequest = new Map();
    for (const note of notes || []) {
      if (!byRequest.has(note.request_id)) byRequest.set(note.request_id, []);
      byRequest.get(note.request_id).push(note);
    }
    allRequests.forEach(item => item.internalNotes = byRequest.get(item.id) || []);
  }
  updateStats(allRequests);
  renderClients(allRequests, allClientProfiles);
  render();
}
function render() {
  if (!root) return;
  const query = ($("#search")?.value || "").trim().toLowerCase();
  const status = $("#filter")?.value || "";
  const rows = allRequests.filter(x =>
    (!status || x.status === status) &&
    (!query || [x.reference,x.full_name,x.email,x.organization,x.country,x.description].join(" ").toLowerCase().includes(query))
  );
  root.replaceChildren();
  if (!rows.length) {
    root.append(node("p","Aucune demande ne correspond aux filtres.","empty"));
    return;
  }
  for (const item of rows) {
    const card = node("article",null,"item");
    const main = node("div");
    main.append(node("strong",item.reference+" · "+item.full_name));
    main.append(node("p",item.email+" · "+(item.phone||"Téléphone non fourni")+" · "+item.country));
    main.append(node("p",(item.organization||"Sans organisation")+" · "+(serviceLabels[item.service_type]||item.service_type)+" · "+item.request_type));
    main.append(node("p",item.description));
    main.append(node("small",new Date(item.created_at).toLocaleString("fr-FR")+" · Urgence : "+item.urgency));
    const controls = node("div");
    const select = document.createElement("select");
    select.setAttribute("aria-label","Modifier le statut de "+item.reference);
    statusOptions.forEach(([value,label])=>select.add(new Option(label,value)));
    select.value = item.status;
    select.addEventListener("change",async()=>{
      select.disabled=true;
      const {error}=await supabase.from("addiba_service_requests").update({status:select.value}).eq("id",item.id);
      select.disabled=false;
      if(error){notice("Modification du statut impossible.",true);select.value=item.status;return}
      item.status=select.value;updateStats(allRequests);notice("Statut mis à jour pour "+item.reference+".");
    });
    if (item.internalNotes?.length) {
      const notesBox = node("div", null, "history-messages");
      notesBox.append(node("strong", "Notes internes"));
      for (const savedNote of item.internalNotes) {
        const noteItem = node("div", null, "history-message");
        noteItem.append(node("p", savedNote.note), node("small", new Date(savedNote.created_at).toLocaleString("fr-FR")));
        notesBox.append(noteItem);
      }
      main.append(notesBox);
    }
    const note = document.createElement("textarea");
    note.rows=2;note.maxLength=3000;note.placeholder="Note interne (visible uniquement par le fondateur)";
    const addNote = node("button","Ajouter une note");
    addNote.type="button";
    addNote.addEventListener("click",async()=>{
      const value=note.value.trim();if(!value)return;
      addNote.disabled=true;
      const {data:userData}=await supabase.auth.getUser();
      const {error}=await supabase.from("addiba_service_request_notes").insert({request_id:item.id,author_id:userData.user.id,note:value});
      addNote.disabled=false;
      if(error){notice("Impossible d'ajouter la note interne.",true);return}
      note.value="";
      if (!item.internalNotes) item.internalNotes=[];
      item.internalNotes.push({note:value,created_at:new Date().toISOString()});
      notice("Note interne ajoutée à "+item.reference+".");
      render();
    });
    controls.append(select,note,addNote);
    card.append(main,controls);
    root.append(card);
  }
}
$("#client-search")?.addEventListener("input",()=>renderClients(allRequests, allClientProfiles));
$("#client-status-filter")?.addEventListener("change",()=>renderClients(allRequests));
$("#client-country-filter")?.addEventListener("change",()=>renderClients(allRequests));
$("#refresh")?.addEventListener("click",()=>loadRequests().catch(e=>{console.error(e);notice("Impossible de charger les demandes.",true)}));
$("#search")?.addEventListener("input",render);
$("#filter")?.addEventListener("change",render);

const {data:userData,error:userError}=await supabase.auth.getUser();
if(userError||!userData.user){notice("Connecte-toi avec le compte fondateur pour accéder à cette administration.",true);root?.replaceChildren(node("p","Connexion requise.","empty"));}
else {
  const {data:isFounder,error:roleError}=await supabase.rpc("est_fondateur");
  if(roleError||isFounder!==true){notice("Accès refusé : cette page est réservée au fondateur ADDIBA.",true);root?.replaceChildren(node("p","Accès non autorisé.","empty"));}
  else {
    notice("Administration ALTEVA connectée. Les demandes affichées proviennent de Supabase.");
    loadRequests().catch(error=>{console.error(error);notice("Chargement impossible. Vérifie les autorisations et la connexion Supabase.",true)});
  }
}
