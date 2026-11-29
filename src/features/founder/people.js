import { supabase } from "../../lib/supabase-client.js";
const $ = (s) => document.querySelector(s);
const esc = (v) => String(v ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let context = null;
export function bindPeopleForms(ctx) {
  context = ctx;
  $("#leader-form")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const f = new FormData(form);
    const row = { nom_complet:String(f.get("nom_complet")||"").trim(), poste:String(f.get("fonction")||"").trim(), email:String(f.get("email")||"").trim()||null, telephone:String(f.get("telephone")||"").trim()||null, entreprise_id:String(f.get("entreprise_id")||"").trim() };
    if (!row.entreprise_id) { context.say("Sélectionnez une entreprise approuvée."); return; }
    const { error } = await supabase.from("dirigeants").insert(row);
    if (error) { context.fail(error); return; }
    form.reset(); context.say("Dirigeant ajouté.", true); await loadLeaders();
  });
  $("#employee-form")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const f = new FormData(form);
    const row = { nom_complet:String(f.get("nom_complet")||"").trim(), poste:String(f.get("poste")||"").trim()||null,  email:String(f.get("email")||"").trim()||null, telephone:String(f.get("telephone")||"").trim()||null, date_recrutement:String(f.get("date_embauche")||"")||null, statut:String(f.get("statut")||"actif"), entreprise_id:null };
    const { error } = await supabase.from("employes").insert(row);
    if (error) { context.fail(error); return; }
    form.reset(); context.say("Employé ajouté.", true); await loadEmployees();
  });
}
export async function loadLeaders() {
  const { data: companies, error: companyError } = await supabase.from("entreprises").select("id,nom").eq("statut","approuvee").order("nom");
  if (companyError) throw companyError;
  const select = $("#leader-company");
  select.innerHTML = '<option value="">Choisir une entreprise approuvée</option>' + companies.map(x=>'<option value="'+x.id+'">'+esc(x.nom)+'</option>').join("");
  const submit = $("#leader-form button");
  if (submit) submit.disabled = companies.length === 0;
  const { data, error } = await supabase.from("dirigeants").select("id,nom_complet,poste,email,telephone,entreprise_id,entreprises(nom),created_at").order("created_at",{ascending:false});
  if (error) throw error;
  const empty = companies.length ? "Aucun dirigeant enregistré." : "Aucune entreprise approuvée pour le moment. L'ajout de dirigeants sera disponible après l'approbation d'une entreprise.";
  $("#leaders-list").innerHTML = data.length ? '<table><thead><tr><th>Nom</th><th>Entreprise</th><th>Fonction</th><th>Contact</th><th>Action</th></tr></thead><tbody>'+data.map(x=>'<tr><td><strong>'+esc(x.nom_complet)+'</strong></td><td>'+esc(x.entreprises?.nom||"—")+'</td><td>'+esc(x.poste)+'</td><td>'+esc(x.email||"—")+'<br>'+esc(x.telephone||"")+'</td><td><button class="action reject" data-delete-leader="'+x.id+'">Supprimer</button></td></tr>').join("")+'</tbody></table>' : '<div class="empty">'+empty+'</div>';
  $("#leaders-list").querySelectorAll("[data-delete-leader]").forEach(b=>b.onclick=async()=>{if(!confirm("Supprimer ce dirigeant ?"))return;const {error}=await supabase.from("dirigeants").delete().eq("id",b.dataset.deleteLeader);if(error)context.fail(error);else{context.say("Dirigeant supprimé.",true);await loadLeaders();}});
}
export async function loadEmployees() {
  const { data, error } = await supabase.from("employes").select("id,nom_complet,poste,email,telephone,date_recrutement,statut").is("entreprise_id",null).order("created_at",{ascending:false});
  if (error) throw error;
  $("#employees-list").innerHTML = data.length ? '<table><thead><tr><th>Employé</th><th>Poste / département</th><th>Contact</th><th>Statut</th><th>Action</th></tr></thead><tbody>'+data.map(x=>'<tr><td><strong>'+esc(x.nom_complet)+'</strong><br><small>'+esc(x.date_recrutement||"Date non renseignée")+'</small></td><td>'+esc(x.poste||"—")+'<br>'+esc(x.departement||"—")+'</td><td>'+esc(x.email||"—")+'<br>'+esc(x.telephone||"")+'</td><td>'+esc(x.statut)+'</td><td><button class="action reject" data-delete-employee="'+x.id+'">Supprimer</button></td></tr>').join("")+'</tbody></table>' : '<div class="empty">Aucun employé enregistré.</div>';
  $("#employees-list").querySelectorAll("[data-delete-employee]").forEach(b=>b.onclick=async()=>{if(!confirm("Supprimer cet employé ?"))return;const {error}=await supabase.from("employes").delete().eq("id",b.dataset.deleteEmployee).is("entreprise_id",null);if(error)context.fail(error);else{context.say("Employé supprimé.",true);await loadEmployees();}});
}
