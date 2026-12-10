import { supabase } from "/Addiba/src/core/supabase-client.js";

const $ = (selector) => document.querySelector(selector);
const notice = $("#company-notice");
const esc = (value) => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const money = (value) => Number(value || 0).toLocaleString("fr-FR") + " FCFA";
const date = (value) => value ? new Date(value + "T00:00:00").toLocaleDateString("fr-FR") : "—";
let currentUser = null;
let currentCompany = null;
let currentMembership = null;
let memberships = [];
let companies = [];
let canManage = false;

function say(message, success = false) {
  if (!notice) return;
  notice.textContent = message;
  notice.className = "company-notice show" + (success ? " success" : "");
}
function fail(error) {
  console.error("ADDIBA entreprise :", error);
  say("Cette opération n’a pas abouti. Vérifiez votre connexion et vos autorisations, puis réessayez.");
}
function setBusy(button, busy, label) {
  if (!button) return;
  button.disabled = busy;
  button.textContent = busy ? "Veuillez patienter…" : label;
}
function roleLabel(role) {
  return ({proprietaire:"Propriétaire",administrateur:"Administrateur",gestionnaire:"Gestionnaire",membre:"Membre"})[role] || "Membre";
}
function showRestricted(target, message = "Ce module est réservé au propriétaire ou à l’administrateur de l’entreprise.") {
  const node = $(target);
  if (node) node.innerHTML = '<div class="company-empty">' + esc(message) + '</div>';
}
function bindNavigation() {
  const sidebar = $("#company-sidebar");
  const toggle = $("#company-menu-toggle");
  const close = () => {
    sidebar?.classList.remove("is-open");
    toggle?.setAttribute("aria-expanded", "false");
    if (toggle) toggle.querySelector("span").textContent = "☰";
  };
  toggle?.addEventListener("click", () => {
    const open = sidebar.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(open));
    toggle.querySelector("span").textContent = open ? "×" : "☰";
  });
  document.addEventListener("keydown", event => { if (event.key === "Escape") close(); });
  document.querySelectorAll("[data-view]").forEach(button => button.addEventListener("click", () => {
    openView(button.dataset.view);
    close();
  }));
  document.querySelectorAll("[data-go]").forEach(button => button.addEventListener("click", () => openView(button.dataset.go)));
  document.querySelectorAll("[data-refresh]").forEach(button => button.addEventListener("click", () => loadView(button.dataset.refresh)));
  $("#company-logout")?.addEventListener("click", async () => {
    const { error } = await supabase.auth.signOut();
    if (error) return fail(error);
    location.href = "/Addiba/pages/auth/connexion.html";
  });
}
async function openView(name) {
  document.querySelectorAll(".company-view").forEach(view => view.classList.toggle("active", view.id === "company-view-" + name));
  document.querySelectorAll("[data-view]").forEach(button => button.classList.toggle("active", button.dataset.view === name));
  $("#company-view-title").textContent = ({overview:"Vue générale",profile:"Mon entreprise",projects:"Projets",employees:"Personnel",finance:"Finances",documents:"Documents",team:"Membres"})[name] || "Espace entreprise";
  await loadView(name);
}
async function loadView(name) {
  try {
    if (name === "overview") await loadOverview();
    if (name === "profile") loadProfile();
    if (name === "projects") await loadProjects();
    if (name === "employees") await loadEmployees();
    if (name === "finance") await loadFinance();
    if (name === "documents") await loadDocuments();
    if (name === "team") await loadTeam();
  } catch (error) { fail(error); }
}
async function loadContext() {
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) { location.replace("/Addiba/pages/auth/connexion.html"); return false; }
  currentUser = user;
  const { data: profile, error: profileError } = await supabase.from("profils")
    .select("id,nom_complet,role").eq("id", user.id).maybeSingle();
  if (profileError) throw profileError;
  if (profile?.role === "fondateur") { location.replace("/Addiba/pages/app/espace-fondateur.html"); return false; }

  const { data: memberRows, error: memberError } = await supabase.from("membres_entreprises")
    .select("id,entreprise_id,role,statut,created_at").eq("utilisateur_id", user.id).order("created_at", {ascending:true});
  if (memberError) throw memberError;
  memberships = memberRows || [];
  const activeRows = memberships.filter(row => row.statut === "actif");
  if (activeRows.length) {
    const ids = [...new Set(activeRows.map(row => row.entreprise_id))];
    const { data: companyRows, error: companyError } = await supabase.from("entreprises")
      .select("id,nom,secteur,pays,email,telephone,statut,created_by")
      .in("id", ids);
    if (companyError) throw companyError;
    companies = (companyRows || []).filter(row => row.statut === "approuvee");
    if (!companies.length) {
      const pending = (companyRows || []).some(row => row.statut === "en_attente");
      if (pending) location.replace("/Addiba/pages/auth/demande-attente.html");
      else say("Aucune entreprise approuvée n’est accessible avec ce compte. Contactez le fondateur ADDIBA.");
      return false;
    }
    currentCompany = companies[0];
    currentMembership = activeRows.find(row => row.entreprise_id === currentCompany.id);
  } else {
    const { data: ownCompany, error: ownError } = await supabase.from("entreprises")
      .select("id,nom,secteur,pays,email,telephone,statut,created_by")
      .eq("created_by", user.id).order("created_at", {ascending:false}).limit(1).maybeSingle();
    if (ownError) throw ownError;
    if (ownCompany?.statut === "en_attente") { location.replace("/Addiba/pages/auth/demande-attente.html"); return false; }
    if (ownCompany?.statut === "refusee" || ownCompany?.statut === "suspendue") {
      say("L’accès professionnel de cette entreprise est suspendu ou refusé. Contactez l’administration ADDIBA.");
      return false;
    }
    say("Aucune adhésion active à une entreprise n’est associée à ce compte.");
    return false;
  }

  if (currentCompany.statut === "en_attente") { location.replace("/Addiba/pages/auth/demande-attente.html"); return false; }
  if (currentCompany.statut !== "approuvee" || currentMembership?.statut !== "actif") {
    say("L’accès à cette entreprise n’est pas actif. Contactez l’administration ADDIBA.");
    return false;
  }

  canManage = ["proprietaire", "administrateur"].includes(currentMembership.role);
  $("#company-role-chip").textContent = roleLabel(currentMembership.role);
  $("#welcome-company").textContent = currentCompany.nom;
  $("#company-status-pill").textContent = "Entreprise approuvée";
  if (companies.length > 1) {
    const wrap = $("#company-switcher-wrap");
    const select = $("#company-switcher");
    wrap.hidden = false;
    select.innerHTML = companies.map(company => '<option value="' + esc(company.id) + '">' + esc(company.nom) + '</option>').join("");
    select.addEventListener("change", () => {
      currentCompany = companies.find(company => company.id === select.value);
      currentMembership = activeRows.find(row => row.entreprise_id === currentCompany.id);
      canManage = ["proprietaire", "administrateur"].includes(currentMembership?.role);
      $("#company-role-chip").textContent = roleLabel(currentMembership?.role);
      openView("overview");
    });
  }
  return true;
}
function loadProfile() {
  const form = $("#company-profile-form");
  const fields = ["nom","secteur","pays","email","telephone"];
  fields.forEach(key => { if (form.elements[key]) form.elements[key].value = currentCompany[key] || ""; });
  form.querySelectorAll("input,textarea,button").forEach(control => { control.disabled = !canManage; });
  $("#company-profile-help").textContent = canManage
    ? "Vous pouvez modifier les coordonnées et la présentation de votre entreprise. Le statut d’approbation reste contrôlé par ADDIBA."
    : "Consultation seule : seul le propriétaire ou l’administrateur peut modifier cette fiche.";
}
$("#company-profile-form").addEventListener("submit", async event => {
  event.preventDefault();
  if (!canManage) return say("Vous n’avez pas les droits pour modifier cette fiche.");
  const form = event.currentTarget;
  const values = new FormData(form);
  const payload = {};
  for (const key of ["nom","secteur","pays","email","telephone"]) {
    const value = String(values.get(key) || "").trim();
    payload[key] = value || (["secteur","email","telephone"].includes(key) ? null : "");
  }
  if (payload.nom.length < 2 || !payload.pays) return say("Le nom de l’entreprise et le pays sont obligatoires.");
  const button = form.querySelector('button[type="submit"]');
  setBusy(button, true, "Enregistrer les modifications");
  try {
    const { data, error } = await supabase.from("entreprises").update(payload)
      .eq("id",currentCompany.id).select("id,nom,secteur,pays,email,telephone,statut,created_by").single();
    if (error) throw error;
    currentCompany = data;
    $("#welcome-company").textContent = data.nom;
    say("Les informations de l’entreprise ont été mises à jour.", true);
    await loadOverview();
  } catch (error) { fail(error); }
  finally { setBusy(button, false, "Enregistrer les modifications"); }
});
async function loadOverview() {
  const [projects, docs, members] = await Promise.all([
    supabase.from("projets").select("id,nom,statut,created_at").eq("entreprise_id",currentCompany.id).order("created_at",{ascending:false}).limit(5),
    supabase.from("documents").select("id,nom,created_at").eq("entreprise_id",currentCompany.id).order("created_at",{ascending:false}).limit(5),
    supabase.from("membres_entreprises").select("id,role,statut").eq("entreprise_id",currentCompany.id)
  ]);
  for (const result of [projects,docs,members]) if (result.error) throw result.error;
  let employeeCount = "—";
  if (canManage) {
    const count = await supabase.from("employes").select("id",{count:"exact",head:true}).eq("entreprise_id",currentCompany.id);
    if (count.error) throw count.error;
    employeeCount = count.count ?? 0;
  }
  const projectCount = await supabase.from("projets").select("id",{count:"exact",head:true}).eq("entreprise_id",currentCompany.id);
  if (projectCount.error) throw projectCount.error;
  const docCount = await supabase.from("documents").select("id",{count:"exact",head:true}).eq("entreprise_id",currentCompany.id);
  if (docCount.error) throw docCount.error;
  $("#company-stats").innerHTML = '<article><span>Projets</span><strong>'+(projectCount.count??0)+'</strong></article><article><span>Personnel</span><strong>'+employeeCount+'</strong></article><article><span>Documents</span><strong>'+(docCount.count??0)+'</strong></article><article><span>Membres visibles</span><strong>'+members.data.length+'</strong></article>';
  $("#company-summary").innerHTML = '<div class="company-summary-list">'+[
    ["Nom",currentCompany.nom],["Secteur",currentCompany.secteur||"Non renseigné"],["Pays",currentCompany.pays],["E-mail",currentCompany.email||"Non renseigné"],["Téléphone",currentCompany.telephone||"Non renseigné"]
  ].map(([label,value])=>'<div class="company-summary-row"><span>'+label+'</span><strong>'+esc(value)+'</strong></div>').join("")+'</div>';
  const activity = [
    ...(projects.data||[]).map(row=>({label:row.nom,kind:"Projet",date:row.created_at})),
    ...(docs.data||[]).map(row=>({label:row.nom,kind:"Document",date:row.created_at}))
  ].sort((a,b)=>new Date(b.date)-new Date(a.date)).slice(0,6);
  $("#company-activity").innerHTML = activity.length ? activity.map(row=>'<div class="company-activity-row"><div><strong>'+esc(row.label)+'</strong><br><span>'+esc(row.kind)+'</span></div><span>'+new Date(row.date).toLocaleDateString("fr-FR")+'</span></div>').join("") : '<div class="company-empty">Aucune activité enregistrée pour le moment.</div>';
}
async function loadProjects() {
  $("#company-project-form").hidden = !canManage;
  const {data,error} = await supabase.from("projets").select("id,nom,description,statut,date_debut,date_fin,est_public,created_at")
    .eq("entreprise_id",currentCompany.id).order("created_at",{ascending:false});
  if(error) throw error;
  $("#company-projects-list").innerHTML = data.length ? '<table><thead><tr><th>Projet</th><th>Dates</th><th>Statut</th><th>Visibilité</th></tr></thead><tbody>'+data.map(row=>'<tr><td><strong>'+esc(row.nom)+'</strong><br>'+esc(row.description||"")+'</td><td>'+date(row.date_debut)+' – '+date(row.date_fin)+'</td><td>'+esc(row.statut)+'</td><td>'+(row.est_public?"Publié par ADDIBA":"Privé")+'</td></tr>').join("")+'</tbody></table>' : '<div class="company-empty">Aucun projet n’est encore enregistré pour cette entreprise.</div>';
}
$("#company-project-form").addEventListener("submit",async event=>{
  event.preventDefault();if(!canManage)return say("Vous n’avez pas les droits pour créer un projet.");
  const form=event.currentTarget, values=new FormData(form);
  const payload={nom:String(values.get("nom")||"").trim(),description:String(values.get("description")||"").trim()||null,statut:values.get("statut"),date_debut:values.get("date_debut")||null,date_fin:values.get("date_fin")||null,entreprise_id:currentCompany.id,est_public:false};
  if(payload.nom.length<2)return say("Le nom du projet est trop court.");
  if(payload.date_debut&&payload.date_fin&&payload.date_fin<payload.date_debut)return say("La date de fin doit être postérieure à la date de début.");
  const button=form.querySelector('button[type="submit"]');setBusy(button,true,"Créer un projet privé");
  try{const {error}=await supabase.from("projets").insert(payload);if(error)throw error;form.reset();say("Projet privé créé. Sa publication reste sous le contrôle du fondateur ADDIBA.",true);await loadProjects();await loadOverview();}
  catch(error){fail(error)}finally{setBusy(button,false,"Créer un projet privé")}
});
async function loadEmployees() {
  $("#company-employee-form").hidden = !canManage;
  if(!canManage)return showRestricted("#company-employees-list");
  const {data,error}=await supabase.from("employes").select("id,nom_complet,poste,email,telephone,date_recrutement,statut,created_at")
    .eq("entreprise_id",currentCompany.id).order("created_at",{ascending:false});
  if(error)throw error;
  $("#company-employees-list").innerHTML=data.length?'<table><thead><tr><th>Employé</th><th>Fonction</th><th>Contact</th><th>Statut</th></tr></thead><tbody>'+data.map(row=>'<tr><td><strong>'+esc(row.nom_complet)+'</strong><br><small>'+date(row.date_recrutement)+'</small></td><td>'+esc(row.poste||"—")+'</td><td>'+esc(row.email||"—")+'<br>'+esc(row.telephone||"")+'</td><td>'+esc(row.statut)+'</td></tr>').join("")+'</tbody></table>':'<div class="company-empty">Aucun employé enregistré.</div>';
}
$("#company-employee-form").addEventListener("submit",async event=>{
  event.preventDefault();if(!canManage)return say("Vous n’avez pas les droits pour gérer le personnel.");
  const form=event.currentTarget,values=new FormData(form);
  const payload={entreprise_id:currentCompany.id,nom_complet:String(values.get("nom_complet")||"").trim(),poste:String(values.get("poste")||"").trim()||null,email:String(values.get("email")||"").trim().toLowerCase()||null,telephone:String(values.get("telephone")||"").trim()||null,date_recrutement:values.get("date_embauche")||null,statut:"actif"};
  if(payload.nom_complet.length<2)return say("Le nom complet doit contenir au moins deux caractères.");
  const button=form.querySelector('button[type="submit"]');setBusy(button,true,"Ajouter un employé");
  try{const {error}=await supabase.from("employes").insert(payload);if(error)throw error;form.reset();say("Employé ajouté au répertoire de l’entreprise.",true);await loadEmployees();await loadOverview();}
  catch(error){fail(error)}finally{setBusy(button,false,"Ajouter un employé")}
});
async function loadFinance() {
  if (!canManage) {
    $("#company-finance-form").hidden = true;
    $("#company-finance-summary").innerHTML = "";
    return showRestricted("#company-finance-list");
  }
  $("#company-finance-form").hidden = false;

  // Charger l'historique par pages pour ne pas limiter les totaux aux 200 dernières opérations.
  const pageSize = 1000;
  let data = [];
  for (let from = 0; ; from += pageSize) {
    const { data: page, error } = await supabase
      .from("transactions_financieres")
      .select("id,libelle,type,montant,categorie,date_operation,description,devise")
      .eq("entreprise_id", currentCompany.id)
      .order("date_operation", { ascending: false })
      .range(from, from + pageSize - 1);
    if (error) throw error;
    data = data.concat(page || []);
    if (!page || page.length < pageSize) break;
  }

  const total = (type) => data
    .filter((row) => row.type === type)
    .reduce((sum, row) => sum + Number(row.montant || 0), 0);
  const revenues = total("revenu");
  const expenses = total("depense");
  const net = revenues - expenses;
  const operations = revenues + expenses;

  $("#company-finance-summary").innerHTML = [
    ["Total des revenus", revenues],
    ["Total des dépenses", expenses],
    ["Solde net", net],
    ["Total des opérations", operations]
  ].map(([label, value]) =>
    '<article><span>' + label + '</span><strong>' + money(value) + '</strong></article>'
  ).join("") + '<p class="company-finance-note">Calcul automatique sur tout l’historique chargé (' +
    data.length.toLocaleString("fr-FR") + ' opérations). Les transferts sont affichés dans le registre mais ne sont pas comptés comme revenus ou dépenses.</p>';

  $("#company-finance-list").innerHTML = data.length
    ? '<table><thead><tr><th>Date</th><th>Libellé</th><th>Type</th><th>Montant</th><th>Catégorie</th></tr></thead><tbody>' +
      data.map(row => '<tr><td>' + date(row.date_operation) + '</td><td>' + esc(row.libelle) +
        '</td><td>' + esc(row.type) + '</td><td>' + money(row.montant) +
        '</td><td>' + esc(row.categorie || "—") + '</td></tr>').join("") +
      '</tbody></table>'
    : '<div class="company-empty">Aucune opération enregistrée.</div>';
}
$("#company-finance-form").addEventListener("submit",async event=>{
  event.preventDefault();if(!canManage)return say("Vous n’avez pas les droits pour gérer les finances.");
  const form=event.currentTarget,values=new FormData(form),amount=Number(values.get("montant"));
  if(!Number.isFinite(amount)||amount<=0)return say("Saisissez un montant supérieur à zéro.");
  const button=form.querySelector('button[type="submit"]');setBusy(button,true,"Enregistrer l’opération");
  try{const {error}=await supabase.from("transactions_financieres").insert({libelle:String(values.get("libelle")||"").trim(),type:values.get("type"),montant:amount,date_operation:values.get("date_operation"),categorie:String(values.get("categorie")||"").trim()||"autre",description:String(values.get("description")||"").trim()||null,devise:"XOF",entreprise_id:currentCompany.id,});if(error)throw error;form.reset();say("Opération enregistrée dans le suivi financier de l’entreprise.",true);await loadFinance();await loadOverview();}
  catch(error){fail(error)}finally{setBusy(button,false,"Enregistrer l’opération")}
});
async function loadDocuments() {
  // Charger tout l'historique par pages sans dépendre de la limite PostgREST par défaut.
  const pageSize = 500;
  let data = [];
  for (let from = 0; ; from += pageSize) {
    const { data: page, error } = await supabase
      .from("documents")
      .select("id,nom,description,chemin_fichier,categorie,created_at")
      .eq("entreprise_id", currentCompany.id)
      .order("created_at", { ascending: false })
      .range(from, from + pageSize - 1);
    if (error) throw error;
    data = data.concat(page || []);
    if (!page || page.length < pageSize) break;
  }

  const list = $("#company-documents-list");
  list.innerHTML = data.length
    ? '<p class="company-finance-note">' + data.length.toLocaleString("fr-FR") + ' document(s) chargé(s).</p><table><thead><tr><th>Document</th><th>Catégorie</th><th>Date</th><th>Accès</th></tr></thead><tbody>' +
      data.map(row => '<tr><td><strong>' + esc(row.nom) + '</strong><br><small>' + esc(row.description || "") +
        '</small></td><td>' + esc(row.categorie || "—") + '</td><td>' +
        new Date(row.created_at).toLocaleDateString("fr-FR") +
        '</td><td><button class="company-secondary" type="button" data-document="' + esc(row.chemin_fichier) + '">Ouvrir</button></td></tr>').join("") +
      '</tbody></table>'
    : '<div class="company-empty">Aucun document disponible.</div>';

  list.querySelectorAll("[data-document]").forEach(button => button.addEventListener("click", async () => {
    // Ouvrir une fenêtre synchroniquement au clic pour éviter le blocage des popups après await.
    const popup = window.open("about:blank", "_blank");
    if (!popup) return say("Le navigateur a bloqué l’ouverture. Autorisez les fenêtres contextuelles puis réessayez.");
    button.disabled = true;
    try {
      const { data: link, error: linkError } = await supabase.storage
        .from("addiba-documents")
        .createSignedUrl(button.dataset.document, 60);
      if (linkError) throw linkError;
      popup.location.replace(link.signedUrl);
    } catch (error) {
      popup.close();
      fail(error);
    } finally {
      button.disabled = false;
    }
  }));
}
$("#company-document-form").addEventListener("submit", async event => {
  event.preventDefault();
  const form = event.currentTarget, values = new FormData(form), file = values.get("file");
  if (!String(values.get("nom") || "").trim()) return say("Donnez un nom au document.");
  if (!file || !file.size) return say("Choisissez un fichier à téléverser.");
  if (file.size > 50 * 1024 * 1024) return say("Le fichier dépasse la limite configurée de 50 Mo.");
  if (!/\.(pdf|doc|docx|xls|xlsx|ppt|pptx|png|jpe?g|webp|txt|csv)$/i.test(file.name))
    return say("Format non accepté. Utilisez PDF, Office, image, TXT ou CSV.");

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const objectPath = currentCompany.id + "/" + crypto.randomUUID() + "-" + safeName;
  const button = form.querySelector('button[type="submit"]');
  setBusy(button, true, "Téléverser un document");
  let uploaded = false;
  try {
    const { error: uploadError } = await supabase.storage.from("addiba-documents")
      .upload(objectPath, file, { upsert: false, contentType: file.type || "application/octet-stream" });
    if (uploadError) throw uploadError;
    uploaded = true;

    const { error: insertError } = await supabase.from("documents").insert({
      nom: String(values.get("nom") || "").trim(),
      description: String(values.get("description") || "").trim() || null,
      chemin_fichier: objectPath,
      categorie: "document",
      entreprise_id: currentCompany.id,
      created_by: currentUser.id
    });
    if (insertError) throw insertError;

    uploaded = false;
    form.reset();
    say("Document téléversé dans l’espace privé de l’entreprise.", true);
    await loadDocuments();
    await loadOverview();
  } catch (error) {
    if (uploaded) {
      const { error: cleanupError } = await supabase.storage.from("addiba-documents").remove([objectPath]);
      if (cleanupError) console.error("ADDIBA · nettoyage du fichier orphelin impossible :", cleanupError);
    }
    fail(error);
  } finally {
    setBusy(button, false, "Téléverser un document");
  }
});
async function loadTeam() {
  const {data,error}=await supabase.from("membres_entreprises").select("id,utilisateur_id,role,statut,created_at")
    .eq("entreprise_id",currentCompany.id).order("created_at",{ascending:true});
  if(error)throw error;
  $("#company-team-list").innerHTML=data.length?'<table><thead><tr><th>Compte utilisateur</th><th>Rôle</th><th>Statut</th><th>Depuis</th></tr></thead><tbody>'+data.map(row=>'<tr><td>'+ (row.utilisateur_id===currentUser.id?"Votre compte":"Membre associé") +'</td><td>'+esc(roleLabel(row.role))+'</td><td>'+esc(row.statut)+'</td><td>'+new Date(row.created_at).toLocaleDateString("fr-FR")+'</td></tr>').join("")+'</tbody></table>':'<div class="company-empty">Aucun membre associé visible.</div>';
}
async function init() {
  bindNavigation();
  const ready = await loadContext();
  if (!ready) return;
  await loadOverview();
}
init().catch(fail);
