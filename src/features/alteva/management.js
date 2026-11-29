import { supabase } from "../../supabase.js";

const $ = (selector) => document.querySelector(selector);
const root = $("#requests");
const statusOptions = [
  ["nouvelle","Nouvelle"],["en_examen","En examen"],["besoin_precision","Précisions requises"],
  ["acceptee","Acceptée"],["en_cours","En cours"],["terminee","Terminée"],["refusee","Refusée"]
];
let allRequests = [];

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
function renderClients(rows) {
  const host = $("#clients-list");
  if (!host) return;
  host.replaceChildren();
  const clients = new Map();
  for (const item of rows) {
    const key = item.email.toLowerCase();
    if (!clients.has(key)) clients.set(key, { name:item.full_name,email:item.email,country:item.country,count:0,last:item.created_at });
    clients.get(key).count++;
  }
  const list = [...clients.values()];
  $("#client-count").textContent = list.length;
  if (!list.length) {
    host.append(node("p","Aucun client enregistré pour le moment.","empty"));
    return;
  }
  for (const client of list) {
    const card = node("article",null,"client-row");
    const info = node("div");
    info.append(node("strong",client.name),node("p",client.email),node("small",client.country+" · "+client.count+" demande(s)"));
    card.append(info);
    host.append(card);
  }
  const countries = [...new Set(list.map(x=>x.country).filter(Boolean))].sort();
  const select = $("#client-country-filter");
  if (select) {
    const selected = select.value;
    select.replaceChildren(new Option("Tous les pays",""));
    countries.forEach(country=>select.add(new Option(country,country)));
    select.value = countries.includes(selected) ? selected : "";
  }
}
async function loadRequests() {
  root?.replaceChildren(node("p","Chargement des demandes…","empty"));
  const { data, error } = await supabase.from("addiba_service_requests")
    .select("id,reference,brand,service_type,request_type,full_name,email,phone,organization,country,city,origin,destination,requested_date,passengers,vehicle_type,parcel_description,cargo_description,description,urgency,status,created_at,created_by")
    .eq("brand","ALTEVA").order("created_at",{ascending:false}).limit(500);
  if (error) throw error;
  allRequests = data || [];
  updateStats(allRequests);
  renderClients(allRequests);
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
    main.append(node("p",(item.organization||"Sans organisation")+" · "+item.service_type+" · "+item.request_type));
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
      note.value="";notice("Note interne ajoutée à "+item.reference+".");
    });
    controls.append(select,note,addNote);
    card.append(main,controls);
    root.append(card);
  }
}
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
