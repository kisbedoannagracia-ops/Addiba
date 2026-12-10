import { supabase } from "/Addiba/src/core/supabase-client.js";

const $ = (selector) => document.querySelector(selector);
const esc = (value) => String(value ?? "").replace(/[&<>"']/g, char => ({
  "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
}[char]));
let context = null;

function setBusy(form, busy) {
  const button = form.querySelector('button[type="submit"],button:not([type])');
  if (!button) return;
  if (!button.dataset.originalLabel) button.dataset.originalLabel = button.textContent;
  button.disabled = busy;
  button.textContent = busy ? "Enregistrement…" : button.dataset.originalLabel;
}

function showError(error, fallback) {
  console.error("ADDIBA · gestion des équipes :", error);
  context?.fail(error || new Error(fallback));
}

export function bindPeopleForms(ctx) {
  context = ctx;

  $("#leader-form")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (form.dataset.submitting === "true") return;
    const values = new FormData(form);
    const row = {
      nom_complet: String(values.get("nom_complet") || "").trim(),
      poste: String(values.get("fonction") || "").trim(),
      email: String(values.get("email") || "").trim() || null,
      telephone: String(values.get("telephone") || "").trim() || null,
      entreprise_id: String(values.get("entreprise_id") || "").trim()
    };
    if (row.nom_complet.length < 2 || !row.poste || !row.entreprise_id) {
      context.say("Renseignez le nom, la fonction et une entreprise approuvée.");
      return;
    }
    form.dataset.submitting = "true";
    setBusy(form, true);
    try {
      const { error } = await supabase.from("dirigeants").insert(row);
      if (error) throw error;
      form.reset();
      context.say("Dirigeant ajouté.", true);
      await loadLeaders();
    } catch (error) {
      showError(error, "Impossible d'ajouter le dirigeant.");
    } finally {
      delete form.dataset.submitting;
      setBusy(form, false);
    }
  });

  $("#employee-form")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (form.dataset.submitting === "true") return;
    const values = new FormData(form);
    const row = {
      nom_complet: String(values.get("nom_complet") || "").trim(),
      poste: String(values.get("poste") || "").trim() || null,
      email: String(values.get("email") || "").trim() || null,
      telephone: String(values.get("telephone") || "").trim() || null,
      date_recrutement: String(values.get("date_embauche") || "") || null,
      statut: String(values.get("statut") || "actif"),
      entreprise_id: null
    };
    if (row.nom_complet.length < 2) {
      context.say("Le nom complet de l'employé doit contenir au moins deux caractères.");
      return;
    }
    form.dataset.submitting = "true";
    setBusy(form, true);
    try {
      const { error } = await supabase.from("employes").insert(row);
      if (error) throw error;
      form.reset();
      context.say("Employé ajouté.", true);
      await loadEmployees();
    } catch (error) {
      showError(error, "Impossible d'ajouter l'employé.");
    } finally {
      delete form.dataset.submitting;
      setBusy(form, false);
    }
  });
}

export async function loadLeaders() {
  const { data: companies, error: companyError } = await supabase
    .from("entreprises").select("id,nom").eq("statut","approuvee").order("nom");
  if (companyError) throw companyError;
  const approvedCompanies = companies || [];
  const select = $("#leader-company");
  if (select) {
    select.innerHTML = '<option value="">Choisir une entreprise approuvée</option>' +
      approvedCompanies.map(company => '<option value="' + esc(company.id) + '">' + esc(company.nom) + '</option>').join("");
  }
  const submit = $("#leader-form button");
  if (submit) submit.disabled = approvedCompanies.length === 0;

  const { data, error } = await supabase.from("dirigeants")
    .select("id,nom_complet,poste,email,telephone,entreprise_id,entreprises(nom),created_at")
    .order("created_at",{ascending:false});
  if (error) throw error;
  const leaders = data || [];
  const empty = approvedCompanies.length
    ? "Aucun dirigeant enregistré."
    : "Aucune entreprise approuvée pour le moment. L'ajout de dirigeants sera disponible après l'approbation d'une entreprise.";
  const list = $("#leaders-list");
  if (!list) return;
  list.innerHTML = leaders.length
    ? '<table><thead><tr><th>Nom</th><th>Entreprise</th><th>Fonction</th><th>Contact</th><th>Action</th></tr></thead><tbody>' +
      leaders.map(item => '<tr><td><strong>' + esc(item.nom_complet) + '</strong></td><td>' +
        esc(item.entreprises?.nom || "—") + '</td><td>' + esc(item.poste) + '</td><td>' +
        esc(item.email || "—") + '<br>' + esc(item.telephone || "") +
        '</td><td><button class="action reject" data-delete-leader="' + esc(item.id) + '">Supprimer</button></td></tr>').join("") +
      '</tbody></table>'
    : '<div class="empty">' + empty + '</div>';

  list.querySelectorAll("[data-delete-leader]").forEach(button => {
    button.onclick = async () => {
      if (!confirm("Supprimer ce dirigeant ?")) return;
      button.disabled = true;
      try {
        const { error } = await supabase.from("dirigeants").delete().eq("id",button.dataset.deleteLeader);
        if (error) throw error;
        context.say("Dirigeant supprimé.", true);
        await loadLeaders();
      } catch (error) {
        showError(error, "Impossible de supprimer ce dirigeant.");
        button.disabled = false;
      }
    };
  });
}

export async function loadEmployees() {
  const { data, error } = await supabase.from("employes")
    .select("id,nom_complet,poste,email,telephone,date_recrutement,statut")
    .is("entreprise_id",null).order("created_at",{ascending:false});
  if (error) throw error;
  const employees = data || [];
  const list = $("#employees-list");
  if (!list) return;
  list.innerHTML = employees.length
    ? '<table><thead><tr><th>Employé</th><th>Poste / département</th><th>Contact</th><th>Statut</th><th>Action</th></tr></thead><tbody>' +
      employees.map(item => '<tr><td><strong>' + esc(item.nom_complet) + '</strong><br><small>' +
        esc(item.date_recrutement || "Date non renseignée") + '</small></td><td>' +
        esc(item.poste || "—") + '</td><td>' + esc(item.email || "—") + '<br>' +
        esc(item.telephone || "") + '</td><td>' + esc(item.statut) +
        '</td><td><button class="action reject" data-delete-employee="' + esc(item.id) + '">Supprimer</button></td></tr>').join("") +
      '</tbody></table>'
    : '<div class="empty">Aucun employé enregistré.</div>';

  list.querySelectorAll("[data-delete-employee]").forEach(button => {
    button.onclick = async () => {
      if (!confirm("Supprimer cet employé ?")) return;
      button.disabled = true;
      try {
        const { error } = await supabase.from("employes").delete()
          .eq("id",button.dataset.deleteEmployee).is("entreprise_id",null);
        if (error) throw error;
        context.say("Employé supprimé.", true);
        await loadEmployees();
      } catch (error) {
        showError(error, "Impossible de supprimer cet employé.");
        button.disabled = false;
      }
    };
  });
}
