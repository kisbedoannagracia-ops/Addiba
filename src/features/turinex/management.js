import { supabase } from "../../supabase.js";
const $=s=>document.querySelector(s);
const root=$("#requests");
const statuses=[["nouvelle","Nouvelle"],["en_examen","En examen"],["besoin_precision","Précisions requises"],["acceptee","Acceptée"],["en_cours","En cours"],["terminee","Terminée"],["refusee","Refusée"]];
let rows=[];
function say(text,error=false){const n=$("#notice");n.textContent=text;n.classList.toggle("error",error)}
function el(tag,text,cls){const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n}
function stats(){ $("#count-total").textContent=rows.length;$("#count-new").textContent=rows.filter(x=>x.status==="nouvelle").length;$("#count-progress").textContent=rows.filter(x=>["en_examen","besoin_precision","acceptee","en_cours"].includes(x.status)).length;$("#count-done").textContent=rows.filter(x=>["terminee","refusee","annulee"].includes(x.status)).length}
function render(){
 const q=($("#search").value||"").toLowerCase().trim(),st=$("#filter").value;
 const shown=rows.filter(x=>(!st||x.status===st)&&(!q||[x.reference,x.full_name,x.email,x.phone,x.country,x.city,x.origin,x.destination,x.description,x.service_type].join(" ").toLowerCase().includes(q)));
 root.replaceChildren();
 if(!shown.length){root.append(el("p","Aucune demande trouvée.","empty"));return}
 for(const item of shown){
  const card=el("article",null,"request"),details=el("div"),controls=el("div",null,"controls");
  details.append(el("h3",item.reference+" · "+item.full_name));
  details.append(el("p",item.email+" · "+(item.phone||"Téléphone non fourni")));
  details.append(el("p",[item.country,item.city,item.service_type,item.request_type].filter(Boolean).join(" · ")));
  details.append(el("p","Trajet / parcours : "+[item.origin,item.destination].filter(Boolean).join(" → ")));
  if(item.requested_date)details.append(el("p","Date souhaitée : "+item.requested_date));
  if(item.passengers)details.append(el("p","Passagers : "+item.passengers));
  if(item.vehicle_type)details.append(el("p","Véhicule : "+item.vehicle_type));
  if(item.parcel_description)details.append(el("p","Colis : "+item.parcel_description));
  if(item.cargo_description)details.append(el("p","Marchandises : "+item.cargo_description));
  details.append(el("p",item.description));
  details.append(el("small",new Date(item.created_at).toLocaleString("fr-FR")+" · Urgence : "+item.urgency));
  const select=document.createElement("select");select.setAttribute("aria-label","Statut "+item.reference);statuses.forEach(([v,l])=>select.add(new Option(l,v)));select.value=item.status;
  select.addEventListener("change",async()=>{const next=select.value;select.disabled=true;const {error}=await supabase.from("addiba_service_requests").update({status:next}).eq("id",item.id);select.disabled=false;if(error){say("Mise à jour impossible.",true);select.value=item.status;return}item.status=next;stats();say("Statut de "+item.reference+" mis à jour.")});
  const note=document.createElement("textarea");note.rows=2;note.maxLength=3000;note.placeholder="Note interne privée…";
  const add=el("button","Ajouter une note");add.type="button";add.addEventListener("click",async()=>{const value=note.value.trim();if(!value)return;add.disabled=true;const {data}=await supabase.auth.getUser();const {error}=await supabase.from("addiba_service_request_notes").insert({request_id:item.id,author_id:data.user.id,note:value});add.disabled=false;if(error){say("Ajout de note impossible.",true);return}note.value="";say("Note interne ajoutée.")});
  controls.append(select,note,add);card.append(details,controls);root.append(card);
 }
}
async function load(){root.replaceChildren(el("p","Chargement…","empty"));const {data,error}=await supabase.from("addiba_service_requests").select("*").eq("brand","TURINEX").order("created_at",{ascending:false}).limit(500);if(error)throw error;rows=data||[];stats();render()}
const {data,error}=await supabase.auth.getUser();
if(error||!data.user){say("Connexion requise. Cette page est réservée au fondateur ADDIBA.",true);root.replaceChildren(el("p","Accès non autorisé.","empty"))}
else{
 const {data:founder,error:roleError}=await supabase.rpc("est_fondateur");
 if(roleError||founder!==true){say("Accès refusé : compte fondateur requis.",true);root.replaceChildren(el("p","Accès non autorisé.","empty"))}
 else{say("Administration TURINEX connectée à Supabase.");load().catch(e=>{console.error(e);say("Chargement des demandes impossible.",true)})}
}
$("#refresh").addEventListener("click",()=>load().catch(e=>{console.error(e);say("Actualisation impossible.",true)}));
$("#search").addEventListener("input",render);$("#filter").addEventListener("change",render);
