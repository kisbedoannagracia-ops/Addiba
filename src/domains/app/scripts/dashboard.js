import { supabase } from "/src/core/supabase-client.js";

const $ = id => document.getElementById(id);

let utilisateurAutorise = false;
let marqueEnModification = null;
let dirigeantEnModification = null;
let employeEnModification = null;

let marquesActuelles = [];
let dirigeantsActuels = [];
let employesActuels = [];

function afficherMessage(texte,erreur=false){
  const element=$("message");
  element.textContent=texte;
  element.className=erreur?"message error":"message success";
  element.scrollIntoView({behavior:"smooth",block:"nearest"});
}

function securiserTexte(texte){
  return String(texte??"").replace(/[&<>"']/g,c=>({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"
  })[c]);
}

function statutTexte(statut){
  const valeurs={
    active:"Active",inactive:"Inactive",en_preparation:"En préparation",
    actif:"Actif",inactif:"Inactif",en_attente:"En attente",
    approuvee:"Approuvée",refusee:"Refusée",suspendue:"Suspendue"
  };
  return valeurs[statut]||statut||"Non renseigné";
}

function classeStatut(statut){
  if(["active","actif","approuvee"].includes(statut))return "status-active";
  if(["inactive","inactif","refusee","suspendue"].includes(statut))return "status-inactive";
  return "status-preparation";
}

function formaterMontant(montant){
  return Number(montant||0).toLocaleString("fr-FR")+" FCFA";
}

function afficherErreur(element,texte){
  element.innerHTML='<div class="empty">'+securiserTexte(texte)+'</div>';
}

async function verifierFondateur(){
  const {data:{session},error}=await supabase.auth.getSession();
  if(error)throw error;

  if(!session){
    window.location.href="/pages/auth/connexion.html";
    return false;
  }

  const {data:profil,error:erreurProfil}=await supabase
    .from("profils")
    .select("nom_complet,role")
    .eq("id",session.user.id)
    .maybeSingle();

  if(erreurProfil)throw erreurProfil;

  if(!profil||profil.role!=="fondateur"){
    afficherMessage("Accès réservé au fondateur ADDIBA.",true);
    await supabase.auth.signOut();
    setTimeout(()=>window.location.href="/pages/auth/connexion.html",1500);
    return false;
  }

  $("founderName").textContent=profil.nom_complet||"Fondateur ADDIBA";
  utilisateurAutorise=true;
  return true;
}

/* MARQUES */

async function chargerMarques(){
  const {data,error}=await supabase.from("marques")
    .select("id,nom,description,statut,entreprise_id")
    .is("entreprise_id",null)
    .order("id",{ascending:false});

  if(error)throw error;
  marquesActuelles=data||[];

  $("brandList").innerHTML=marquesActuelles.length
    ?marquesActuelles.map(m=>`
      <article class="brand-card">
        <div class="brand-head">
          <h3>${securiserTexte(m.nom)}</h3>
          <span class="status ${classeStatut(m.statut)}">${securiserTexte(statutTexte(m.statut))}</span>
        </div>
        <p class="brand-description">${securiserTexte(m.description||"Aucune description")}</p>
        <div class="brand-actions">
          <button type="button" class="btn btn-edit" data-brand-edit="${m.id}">Modifier</button>
          <button type="button" class="btn btn-delete" data-brand-delete="${m.id}">Supprimer</button>
        </div>
      </article>`).join("")
    :'<div class="empty">Aucune marque enregistrée.</div>';

  ["leaderBrand","rhMarque"].forEach(id=>{
    const select=$(id);
    const ancienne=select.value;
    select.innerHTML='<option value="">Groupe ADDIBA</option>'+
      marquesActuelles.map(m=>`<option value="${m.id}">${securiserTexte(m.nom)}</option>`).join("");
    select.value=ancienne;
  });

  $("statMarques").textContent=marquesActuelles.length;
}

async function chargerEntreprises(){
  const {data,error}=await supabase.from("entreprises")
    .select("id,nom,pays,secteur,email,telephone,statut,created_at")
    .order("created_at",{ascending:false});

  if(error)throw error;
  const entreprises=data||[];

  $("companyList").innerHTML=entreprises.length
    ?entreprises.map(e=>`
      <article class="brand-card">
        <div class="brand-head">
          <h3>${securiserTexte(e.nom)}</h3>
          <span class="status ${classeStatut(e.statut)}">${securiserTexte(statutTexte(e.statut))}</span>
        </div>
        <p class="brand-description">
          Pays : ${securiserTexte(e.pays)}<br>
          Secteur : ${securiserTexte(e.secteur)}<br>
          E-mail : ${securiserTexte(e.email||"Non renseigné")}<br>
          Téléphone : ${securiserTexte(e.telephone||"Non renseigné")}
        </p>
        <div class="brand-actions">
          ${e.statut!=="approuvee"?`<button type="button" class="btn btn-primary" data-company-action="approuvee" data-id="${e.id}">Approuver</button>`:""}
          ${e.statut!=="refusee"?`<button type="button" class="btn btn-delete" data-company-action="refusee" data-id="${e.id}">Refuser</button>`:""}
          ${e.statut!=="suspendue"?`<button type="button" class="btn btn-toggle" data-company-action="suspendue" data-id="${e.id}">Suspendre</button>`:""}
          ${e.statut==="suspendue"?`<button type="button" class="btn btn-primary" data-company-action="approuvee" data-id="${e.id}">Réactiver</button>`:""}
        </div>
      </article>`).join("")
    :'<div class="empty">Aucune entreprise enregistrée.</div>';
}

async function chargerDirigeants(){
  const {data,error}=await supabase.from("dirigeants")
    .select("id,nom_complet,poste,marque_id,email,telephone,statut")
    .is("entreprise_id",null)
    .order("id",{ascending:false});

  if(error)throw error;
  dirigeantsActuels=data||[];

  $("leaderList").innerHTML=dirigeantsActuels.length
    ?dirigeantsActuels.map(d=>`
      <article class="brand-card">
        <div class="brand-head">
          <h3>${securiserTexte(d.nom_complet)}</h3>
          <span class="status ${classeStatut(d.statut)}">${securiserTexte(statutTexte(d.statut))}</span>
        </div>
        <p class="brand-description">
          Poste : ${securiserTexte(d.poste)}<br>
          E-mail : ${securiserTexte(d.email||"Non renseigné")}<br>
          Téléphone : ${securiserTexte(d.telephone||"Non renseigné")}
        </p>
        <div class="brand-actions">
          <button type="button" class="btn btn-edit" data-leader-edit="${d.id}">Modifier</button>
          <button type="button" class="btn btn-delete" data-leader-delete="${d.id}">Supprimer</button>
        </div>
      </article>`).join("")
    :'<div class="empty">Aucun dirigeant enregistré.</div>';
}

async function chargerEmployes(){
  const {data,error}=await supabase.from("employes")
    .select("id,nom_complet,email,poste,marque_id,statut,date_recrutement,salaire_mensuel")
    .is("entreprise_id",null)
    .order("id",{ascending:false});

  if(error)throw error;
  employesActuels=data||[];

  const actifs=employesActuels.filter(e=>e.statut==="actif");
  const masse=actifs.reduce((s,e)=>s+Number(e.salaire_mensuel||0),0);

  $("rhTotal").textContent=employesActuels.length;
  $("rhActifs").textContent=actifs.length;
  $("rhSalaires").textContent=formaterMontant(masse);

  $("rhList").innerHTML=employesActuels.length
    ?employesActuels.map(e=>`
      <article class="brand-card">
        <div class="brand-head">
          <h3>${securiserTexte(e.nom_complet)}</h3>
          <span class="status ${classeStatut(e.statut)}">${securiserTexte(statutTexte(e.statut))}</span>
        </div>
        <p class="brand-description">
          Poste : ${securiserTexte(e.poste||"Non renseigné")}<br>
          E-mail : ${securiserTexte(e.email||"Non renseigné")}<br>
          Salaire : ${formaterMontant(e.salaire_mensuel)}
        </p>
        <div class="brand-actions">
          <button type="button" class="btn btn-edit" data-employee-edit="${e.id}">Modifier</button>
          <button type="button" class="btn btn-delete" data-employee-delete="${e.id}">Supprimer</button>
        </div>
      </article>`).join("")
    :'<div class="empty">Aucun employé enregistré.</div>';
}

async function chargerFinances(){
  const [transactions,finances]=await Promise.all([
    supabase.from("transactions_financieres")
      .select("id,libelle,type,montant,categorie,date_operation,description,devise")
      .is("entreprise_id",null)
      .order("date_operation",{ascending:false}),

    supabase.from("finances")
      .select("id,type_operation,montant,devise,description,date_operation,marque_id,entreprise_id")
      .is("entreprise_id",null)
      .is("marque_id",null)
      .order("date_operation",{ascending:false})
  ]);

  if(transactions.error)throw transactions.error;
  if(finances.error)throw finances.error;

  const operations=transactions.data||[];
  let revenus=0,depenses=0;

  operations.forEach(o=>{
    const type=String(o.type||"").toLowerCase();
    if(["revenu","entree","entrée","income"].includes(type))revenus+=Number(o.montant||0);
    else if(["depense","dépense","sortie","expense"].includes(type))depenses+=Number(o.montant||0);
  });

  $("financeRevenus").textContent=formaterMontant(revenus);
  $("financeDepenses").textContent=formaterMontant(depenses);
  $("financeSolde").textContent=formaterMontant(revenus-depenses);

  const lignesTransactions=operations.map(o=>`
    <tr><td>${securiserTexte(o.date_operation||"")}</td>
    <td>${securiserTexte(o.libelle||o.categorie||"Opération")}</td>
    <td>${securiserTexte(o.type||"")}</td>
    <td>${formaterMontant(o.montant)}</td></tr>`).join("");

  const lignesFinances=(finances.data||[]).map(o=>`
    <tr><td>${securiserTexte(o.date_operation||"")}</td>
    <td>${securiserTexte(o.description||"Opération")}</td>
    <td>${securiserTexte(o.type_operation||"")}</td>
    <td>${formaterMontant(o.montant)}</td></tr>`).join("");

  $("financeList").innerHTML=`
    <h3 style="color:#101f3c;margin-bottom:12px">Transactions financières</h3>
    <table><thead><tr><th>Date</th><th>Libellé</th><th>Type</th><th>Montant</th></tr></thead>
    <tbody>${lignesTransactions||'<tr><td colspan="4">Aucune transaction.</td></tr>'}</tbody></table>
    <h3 style="color:#101f3c;margin:25px 0 12px">Historique de la table finances</h3>
    <table><thead><tr><th>Date</th><th>Description</th><th>Type</th><th>Montant</th></tr></thead>
    <tbody>${lignesFinances||'<tr><td colspan="4">Aucune opération.</td></tr>'}</tbody></table>`;
}

async function chargerStatistiques(){
  const [marques,projets,employes,documents]=await Promise.all([
    supabase.from("marques").select("id",{count:"exact",head:true}).is("entreprise_id",null),
    supabase.from("projets").select("id",{count:"exact",head:true}).is("entreprise_id",null),
    supabase.from("employes").select("id",{count:"exact",head:true}).is("entreprise_id",null),
    supabase.from("documents").select("id",{count:"exact",head:true}).is("entreprise_id",null)
  ]);

  [marques,projets,employes,documents].forEach(r=>{if(r.error)throw r.error;});

  $("statMarques").textContent=marques.count??0;
  $("statProjets").textContent=projets.count??0;
  $("statEmployes").textContent=employes.count??0;
  $("statDocuments").textContent=documents.count??0;
  $("documentCount").textContent=documents.count??0;
}

async function initialiserDashboard(){
  try{
    const autorise=await verifierFondateur();
    if(!autorise)return;

    const resultats=await Promise.allSettled([
      chargerMarques(),chargerEntreprises(),chargerDirigeants(),
      chargerFinances(),chargerEmployes(),chargerStatistiques()
    ]);

    const erreurs=resultats.filter(r=>r.status==="rejected");
    erreurs.forEach(r=>console.error("Erreur de chargement :",r.reason));

    if(erreurs.length)afficherMessage(
      "Certaines données n'ont pas pu être chargées. Vérifie les autorisations Supabase et les tables concernées.",true
    );
  }catch(erreur){
    console.error("Erreur du tableau de bord :",erreur);
    afficherMessage("Impossible de charger le tableau de bord : "+erreur.message,true);
  }
}

/* CRÉATION D'UNE ENTREPRISE */

$("companyForm").addEventListener("submit",async evenement=>{
  evenement.preventDefault();
  if(!utilisateurAutorise)return;

  const bouton=$("companySaveBtn");
  bouton.disabled=true;

  try{
    const {data:{user},error:erreurSession}=await supabase.auth.getUser();
    if(erreurSession)throw erreurSession;
    if(!user)throw new Error("Session utilisateur absente.");

    const email=$("companyEmail").value.trim();

    if(!email){
      afficherMessage("L'adresse e-mail de l'entreprise est obligatoire.",true);
      bouton.disabled=false;
      return;
    }

    const {error}=await supabase.from("entreprises").insert({
      nom:$("companyName").value.trim(),
      pays:$("companyCountry").value.trim(),
      secteur:$("companySector").value.trim(),
      email:email,
      telephone:$("companyPhone").value.trim()||null,
      statut:$("companyStatus").value,
      created_by:user.id
    });

    if(error)throw error;

    $("companyForm").reset();
    $("companyCountry").value="Burkina Faso";
    afficherMessage("Entreprise créée avec succès.");
    await chargerEntreprises();
  }catch(erreur){
    afficherMessage("Erreur lors de la création : "+erreur.message,true);
  }finally{
    bouton.disabled=false;
  }
});

/* MODIFICATION DU STATUT DES ENTREPRISES */

$("companyList").addEventListener("click",async evenement=>{
  const bouton=evenement.target.closest("button[data-company-action]");
  if(!bouton||!utilisateurAutorise)return;

  const id=bouton.dataset.id;
  const statut=bouton.dataset.companyAction;
  if(!confirm("Voulez-vous vraiment modifier le statut de cette entreprise ?"))return;

  bouton.disabled=true;
  try{
    const {error}=await supabase.from("entreprises").update({statut}).eq("id",id);
    if(error)throw error;
    afficherMessage("Statut de l'entreprise mis à jour.");
    await chargerEntreprises();
  }catch(erreur){
    afficherMessage("Erreur : "+erreur.message,true);
    bouton.disabled=false;
  }
});

/* AJOUT ET MODIFICATION DES MARQUES */

function reinitialiserFormulaireMarque(){
  marqueEnModification=null;
  $("brandForm").reset();
  $("formTitle").textContent="Ajouter une marque";
  $("saveBtn").textContent="Enregistrer la marque";
  $("cancelBtn").hidden=true;
}

$("brandForm").addEventListener("submit",async evenement=>{
  evenement.preventDefault();
  if(!utilisateurAutorise)return;

  const bouton=$("saveBtn");
  bouton.disabled=true;

  const donneesModification={
    nom:$("brandName").value.trim(),
    statut:$("brandStatus").value,
    description:$("brandDescription").value.trim()
  };

  if(!donneesModification.nom){
    afficherMessage("Le nom de la marque est obligatoire.",true);
    bouton.disabled=false;
    return;
  }

  const donneesCreation={...donneesModification,entreprise_id:null};

  try{
    let resultat;

    if(marqueEnModification){
      resultat=await supabase.from("marques")
        .update(donneesModification)
        .eq("id",marqueEnModification)
        .is("entreprise_id",null);
    }else{
      resultat=await supabase.from("marques").insert(donneesCreation);
    }

    if(resultat.error)throw resultat.error;

    reinitialiserFormulaireMarque();
    afficherMessage("Marque enregistrée avec succès.");
    await chargerMarques();
    await chargerStatistiques();
  }catch(erreur){
    afficherMessage("Erreur marque : "+erreur.message,true);
  }finally{
    bouton.disabled=false;
  }
});

$("cancelBtn").addEventListener("click",reinitialiserFormulaireMarque);

$("brandList").addEventListener("click",async evenement=>{
  const modifier=evenement.target.closest("[data-brand-edit]");
  const supprimer=evenement.target.closest("[data-brand-delete]");

  if(!utilisateurAutorise)return;

  if(modifier){
    const marque=marquesActuelles.find(m=>String(m.id)===modifier.dataset.brandEdit);
    if(!marque)return;

    marqueEnModification=marque.id;
    $("brandName").value=marque.nom||"";
    $("brandStatus").value=marque.statut||"en_preparation";
    $("brandDescription").value=marque.description||"";
    $("formTitle").textContent="Modifier la marque";
    $("saveBtn").textContent="Enregistrer les modifications";
    $("cancelBtn").hidden=false;
    $("brandForm").scrollIntoView({behavior:"smooth"});
  }

  if(supprimer){
    const id=supprimer.dataset.brandDelete;
    const marque=marquesActuelles.find(m=>String(m.id)===String(id));

    if(!marque){
      afficherMessage("Marque introuvable.",true);
      return;
    }

    const confirmation=prompt(
      `Pour supprimer définitivement "${marque.nom}", écris exactement son nom :`
    );

    if(confirmation!==marque.nom){
      afficherMessage("Suppression annulée.");
      return;
    }

    supprimer.disabled=true;
    try{
      const {error}=await supabase.from("marques")
        .delete()
        .eq("id",id)
        .is("entreprise_id",null);

      if(error)throw error;

      afficherMessage("Marque supprimée.");
      if(String(marqueEnModification)===String(id))reinitialiserFormulaireMarque();
      await chargerMarques();
      await chargerStatistiques();
    }catch(erreur){
      afficherMessage("Erreur : "+erreur.message,true);
    }finally{
      supprimer.disabled=false;
    }
  }
});

/* AJOUT ET MODIFICATION DES DIRIGEANTS */

function reinitialiserFormulaireDirigeant(){
  dirigeantEnModification=null;
  $("leaderForm").reset();
  $("leaderFormTitle").textContent="Ajouter un dirigeant";
  $("leaderSaveBtn").textContent="Enregistrer le dirigeant";
  $("leaderCancelBtn").hidden=true;
}

$("leaderForm").addEventListener("submit",async evenement=>{
  evenement.preventDefault();
  if(!utilisateurAutorise)return;

  const bouton=$("leaderSaveBtn");
  bouton.disabled=true;

  const donneesModification={
    nom_complet:$("leaderName").value.trim(),
    poste:$("leaderPost").value.trim(),
    marque_id:$("leaderBrand").value?Number($("leaderBrand").value):null,
    statut:$("leaderStatus").value,
    email:$("leaderEmail").value.trim()||null,
    telephone:$("leaderPhone").value.trim()||null
  };

  const donneesCreation={...donneesModification,entreprise_id:null};

  try{
    const resultat=dirigeantEnModification
      ?await supabase.from("dirigeants").update(donneesModification)
        .eq("id",dirigeantEnModification).is("entreprise_id",null)
      :await supabase.from("dirigeants").insert(donneesCreation);

    if(resultat.error)throw resultat.error;

    reinitialiserFormulaireDirigeant();
    afficherMessage("Dirigeant enregistré.");
    await chargerDirigeants();
  }catch(erreur){
    afficherMessage("Erreur dirigeant : "+erreur.message,true);
  }finally{
    bouton.disabled=false;
  }
});

$("leaderCancelBtn").addEventListener("click",reinitialiserFormulaireDirigeant);

$("leaderList").addEventListener("click",async evenement=>{
  const modifier=evenement.target.closest("[data-leader-edit]");
  const supprimer=evenement.target.closest("[data-leader-delete]");
  if(!utilisateurAutorise)return;

  if(modifier){
    const d=dirigeantsActuels.find(x=>String(x.id)===modifier.dataset.leaderEdit);
    if(!d)return;

    dirigeantEnModification=d.id;
    $("leaderName").value=d.nom_complet||"";
    $("leaderPost").value=d.poste||"";
    $("leaderBrand").value=d.marque_id||"";
    $("leaderStatus").value=d.statut||"actif";
    $("leaderEmail").value=d.email||"";
    $("leaderPhone").value=d.telephone||"";
    $("leaderFormTitle").textContent="Modifier le dirigeant";
    $("leaderSaveBtn").textContent="Enregistrer les modifications";
    $("leaderCancelBtn").hidden=false;
    $("leaderForm").scrollIntoView({behavior:"smooth"});
  }

  if(supprimer){
    if(!confirm("Supprimer ce dirigeant ?"))return;
    supprimer.disabled=true;
    try{
      const {error}=await supabase.from("dirigeants").delete()
        .eq("id",supprimer.dataset.leaderDelete).is("entreprise_id",null);
      if(error)throw error;
      afficherMessage("Dirigeant supprimé.");
      await chargerDirigeants();
    }catch(erreur){
      afficherMessage("Erreur : "+erreur.message,true);
    }finally{
      supprimer.disabled=false;
    }
  }
});

/* AJOUT ET MODIFICATION DES EMPLOYÉS */

function reinitialiserFormulaireEmploye(){
  employeEnModification=null;
  $("rhForm").reset();
  $("rhSalaire").value=0;
  $("rhStatut").value="actif";
  $("rhFormTitle").textContent="Ajouter un employé";
  $("rhSaveBtn").textContent="Enregistrer l'employé";
  $("rhCancelBtn").hidden=true;
}

$("rhForm").addEventListener("submit",async evenement=>{
  evenement.preventDefault();
  if(!utilisateurAutorise)return;

  const bouton=$("rhSaveBtn");
  bouton.disabled=true;

  const salaire=Number($("rhSalaire").value||0);

  if(!Number.isFinite(salaire)||salaire<0){
    afficherMessage("Le salaire doit être un nombre positif ou égal à zéro.",true);
    bouton.disabled=false;
    return;
  }

  const donneesModification={
    nom_complet:$("rhNom").value.trim(),
    email:$("rhEmail").value.trim()||null,
    poste:$("rhPoste").value.trim()||null,
    marque_id:$("rhMarque").value?Number($("rhMarque").value):null,
    salaire_mensuel:salaire,
    date_recrutement:$("rhDate").value||null,
    statut:$("rhStatut").value
  };

  const donneesCreation={...donneesModification,entreprise_id:null};

  try{
    const resultat=employeEnModification
      ?await supabase.from("employes").update(donneesModification)
        .eq("id",employeEnModification).is("entreprise_id",null)
      :await supabase.from("employes").insert(donneesCreation);

    if(resultat.error)throw resultat.error;

    reinitialiserFormulaireEmploye();
    afficherMessage("Employé enregistré avec succès.");
    await chargerEmployes();
    await chargerStatistiques();
  }catch(erreur){
    afficherMessage("Erreur employé : "+erreur.message,true);
  }finally{
    bouton.disabled=false;
  }
});

$("rhCancelBtn").addEventListener("click",reinitialiserFormulaireEmploye);

$("rhList").addEventListener("click",async evenement=>{
  const modifier=evenement.target.closest("[data-employee-edit]");
  const supprimer=evenement.target.closest("[data-employee-delete]");
  if(!utilisateurAutorise)return;

  if(modifier){
    const e=employesActuels.find(x=>String(x.id)===modifier.dataset.employeeEdit);
    if(!e)return;

    employeEnModification=e.id;
    $("rhNom").value=e.nom_complet||"";
    $("rhEmail").value=e.email||"";
    $("rhPoste").value=e.poste||"";
    $("rhMarque").value=e.marque_id||"";
    $("rhSalaire").value=e.salaire_mensuel||0;
    $("rhDate").value=e.date_recrutement||"";
    $("rhStatut").value=e.statut||"actif";
    $("rhFormTitle").textContent="Modifier l'employé";
    $("rhSaveBtn").textContent="Enregistrer les modifications";
    $("rhCancelBtn").hidden=false;
    $("rhForm").scrollIntoView({behavior:"smooth"});
  }

  if(supprimer){
    if(!confirm("Supprimer cet employé ?"))return;
    supprimer.disabled=true;
    try{
      const {error}=await supabase.from("employes").delete()
        .eq("id",supprimer.dataset.employeeDelete).is("entreprise_id",null);
      if(error)throw error;
      afficherMessage("Employé supprimé.");
      await chargerEmployes();
      await chargerStatistiques();
    }catch(erreur){
      afficherMessage("Erreur : "+erreur.message,true);
    }finally{
      supprimer.disabled=false;
    }
  }
});

/* ENREGISTRER UNE TRANSACTION FINANCIÈRE */

$("financeForm").addEventListener("submit",async evenement=>{
  evenement.preventDefault();
  if(!utilisateurAutorise)return;

  const bouton=$("financeSaveBtn");
  bouton.disabled=true;

  const montant=Number($("financeMontant").value);
  const categorie=$("financeCategorie").value.trim();
  const date=$("financeDate").value;

  if(!Number.isFinite(montant)||montant<=0||!categorie||!date){
    afficherMessage("Vérifie le montant, la catégorie et la date de l'opération.",true);
    bouton.disabled=false;
    return;
  }

  const donnees={
    libelle:categorie,
    type:$("financeType").value,
    montant:montant,
    categorie:categorie,
    date_operation:date,
    description:$("financeDescription").value.trim()||null,
    devise:"FCFA",
    entreprise_id:null
  };

  try{
    const {error}=await supabase.from("transactions_financieres").insert(donnees);
    if(error)throw error;

    $("financeForm").reset();
    $("financeDate").value=new Date().toISOString().slice(0,10);
    afficherMessage("Transaction enregistrée.");
    await chargerFinances();
  }catch(erreur){
    afficherMessage("Erreur financière : "+erreur.message,true);
  }finally{
    bouton.disabled=false;
  }
});

/* MENU MOBILE */

function fermerMenu(){
  $("sidebar").classList.remove("open");
  $("overlay").classList.remove("show");
}

$("mobileMenu").addEventListener("click",()=>{
  $("sidebar").classList.add("open");
  $("overlay").classList.add("show");
});

$("sidebarClose").addEventListener("click",fermerMenu);
$("overlay").addEventListener("click",fermerMenu);

document.querySelectorAll(".menu a").forEach(lien=>{
  lien.addEventListener("click",()=>{
    fermerMenu();
    document.querySelectorAll(".menu a").forEach(a=>a.classList.remove("active"));
    lien.classList.add("active");
  });
});

/* DÉCONNEXION */

$("sidebarLogout").addEventListener("click",async()=>{
  if(!confirm("Voulez-vous vous déconnecter ?"))return;

  const {error}=await supabase.auth.signOut();
  if(error){
    afficherMessage("Erreur de déconnexion : "+error.message,true);
    return;
  }
  window.location.href="/pages/auth/connexion.html";
});

/* DÉMARRAGE */

$("financeDate").value=new Date().toISOString().slice(0,10);
$("currentYear").textContent=new Date().getFullYear();
initialiserDashboard();
