import { supabase } from "/Addiba/src/core/supabase-client.js";
import { bindPeopleForms, loadLeaders, loadEmployees } from "/Addiba/src/domains/founder/people.js";
const $ = (s) => document.querySelector(s);
const notice = $("#notice");
const say = (msg, ok=false) => { notice.textContent=msg; notice.className="notice show"+(ok?" success":""); };
const fail = (e) => {
 console.error("ADDIBA · erreur du tableau de bord fondateur :", e);
 // Ne jamais laisser un indicateur « Chargement… » affiché indéfiniment.
 // Si une requête Supabase échoue, la vue active affiche un état explicite.
 document.querySelectorAll(".view.active [id]").forEach(node=>{
  if(/^Chargement(?:\s|…|\.)/i.test((node.textContent||"").trim())){
   node.textContent="Données indisponibles. Vérifiez vos autorisations puis réessayez avec le bouton « Vérifier ».";
   node.classList.add("empty");
  }
 });
 say("Certaines données n'ont pas pu être chargées. Vérifiez votre connexion et les autorisations de votre compte, puis réessayez.");
};
const esc = (v) => String(v ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const date = (v) => v ? new Date(v+"T00:00:00").toLocaleDateString("fr-FR") : "—";
const money = (v) => Number(v||0).toLocaleString("fr-FR")+" FCFA";
let founderId=null;
async function init(){
 // Le menu mobile doit rester utilisable même si la vérification de session
 // Supabase est lente ou échoue : il ne dépend pas du chargement des données.
 bindNav();
 const {data:{user},error}=await supabase.auth.getUser(); if(error||!user){location.replace("/Addiba/pages/auth/connexion.html");return;}
 const {data:profile,error:pe}=await supabase.from("profils").select("id,nom_complet,role").eq("id",user.id).single();
 if(pe||profile?.role!=="fondateur"){await supabase.auth.signOut();location.replace("/Addiba/pages/auth/connexion.html");return;}
 founderId=user.id; $("#founder-name").textContent=profile.nom_complet||"Fondateur ADDIBA";
 bindPeopleForms({ founderId, say, fail }); await loadOverview();
}
function bindNav(){
 const sidebar=document.querySelector(".sidebar");
 const menuToggle=$("#sidebar-toggle");
 const closeMobileMenu=()=>{if(!sidebar||!menuToggle)return;sidebar.classList.remove("is-open");menuToggle.setAttribute("aria-expanded","false");menuToggle.querySelector(".toggle-icon").textContent="☰";};
 menuToggle?.addEventListener("click",()=>{const open=sidebar.classList.toggle("is-open");menuToggle.setAttribute("aria-expanded",String(open));menuToggle.querySelector(".toggle-icon").textContent=open?"×":"☰";});
 document.addEventListener("keydown",event=>{if(event.key==="Escape")closeMobileMenu();});
 document.querySelectorAll("[data-view]").forEach(b=>b.addEventListener("click",()=>{openView(b.dataset.view);closeMobileMenu();}));
 document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>openView(b.dataset.go)));
 document.querySelectorAll("[data-refresh]").forEach(b=>b.addEventListener("click",()=>loadView(b.dataset.refresh)));
 $("#logout-button").addEventListener("click",async()=>{await supabase.auth.signOut();location.href="/Addiba/pages/auth/connexion.html";});
}
async function openView(name){document.querySelectorAll(".view").forEach(v=>v.classList.toggle("active",v.id==="view-"+name));document.querySelectorAll("[data-view]").forEach(b=>b.classList.toggle("active",b.dataset.view===name));$("#view-title").textContent=({overview:"Vue générale",companies:"Gestion des entreprises",brands:"Gestion des marques",projects:"Gestion des projets",finance:"Suivi financier",documents:"Documents",messages:"Messages reçus",login:"Connexion",email:"Adresse e-mail",reports:"Rapports",security:"Sécurité",direction:"Direction du groupe",rh:"Ressources humaines"})[name]||name;await loadView(name);}
async function loadView(name){try{if(name==="overview")await loadOverview();if(name==="companies")await loadCompanies();if(name==="brands")await loadBrands();if(name==="direction")await loadLeaders();if(name==="rh")await loadEmployees();if(name==="projects")await loadProjects();if(name==="finance")await loadFinance();if(name==="documents")await loadDocuments();if(name==="messages")await loadMessages();if(name==="login")await loadLogin();if(name==="email")await loadEmailSettings();if(name==="reports")await loadReports();if(name==="security")await loadSecurity();}catch(e){fail(e);}}
async function loadOverview(){
 const [allProjectsResult]=await Promise.all([supabase.from("projets").select("id,statut")]);
 if(allProjectsResult.error)throw allProjectsResult.error;
 const projectStatusRows=[["Idée","idee"],["En préparation","en_preparation"],["En cours","en_cours"],["Suspendu","suspendu"],["Terminé","termine"],["Annulé","annule"]];
 const projectStatusCounts=Object.fromEntries(projectStatusRows.map(([,key])=>[key,allProjectsResult.data.filter(x=>x.statut===key).length]));
 const projectTotal=allProjectsResult.data.length;
 const projectStatusNode=$("#overview-project-status");
 if(projectStatusNode)projectStatusNode.innerHTML=projectTotal?'<div class="project-status-summary"><strong>'+projectTotal+'</strong><span>projet(s) au total</span></div><div class="project-status-list">'+projectStatusRows.map(([label,key])=>{const count=projectStatusCounts[key]||0;const pct=Math.round(count/projectTotal*100);return '<div class="project-status-row"><div class="project-status-label"><span>'+label+'</span><strong>'+count+'</strong></div><div class="project-status-track"><i style="width:'+pct+'%"></i></div></div>';}).join("")+'</div>':'<div class="empty">Aucun projet enregistré. Les statuts apparaîtront ici dès la création du premier projet.</div>';

 const [c,b,p,e,d,msg]=await Promise.all([
  supabase.from("entreprises").select("id,nom,statut,created_at").order("created_at",{ascending:false}),
  supabase.from("marques").select("id"),
  supabase.from("projets").select("id,nom,statut,created_at").eq("est_public",true).order("created_at",{ascending:false}),
  supabase.from("employes").select("id"),
  supabase.from("documents").select("id"),
  supabase.from("contact_messages").select("id").eq("statut","nouveau")
 ]);
 for(const r of [c,b,p,e,d,msg])if(r.error)throw r.error;
 // L'aperçu financier utilise tout l'historique, comme le module Finances et les Rapports.
 const financePageSize=1000;let tData=[];let financeOffset=0;
 while(true){
  const {data:page,error}=await supabase.from("transactions_financieres")
   .select("id,libelle,type,montant,date_operation,created_at")
   .order("date_operation",{ascending:false}).order("created_at",{ascending:false})
   .range(financeOffset,financeOffset+financePageSize-1);
  if(error)throw error;
  tData=tData.concat(page||[]);
  if(!page||page.length<financePageSize)break;
  financeOffset+=financePageSize;
 }
 const t={data:tData,error:null};
 const pending=c.data.filter(x=>x.statut==="en_attente");
 $("#stat-companies").textContent=c.data.length;$("#stat-pending").textContent=pending.length;$("#stat-brands").textContent=b.data.length;$("#stat-projects").textContent=p.data.length;
 const groupCounts={companies:c.data.length,brands:b.data.length,projects:p.data.length,employees:e.data.length,documents:d.data.length,messages:msg.data.length};
 const groupNode=$("#central-group-indicators");if(groupNode)groupNode.innerHTML=[["Entreprises",groupCounts.companies,"companies"],["Marques",groupCounts.brands,"brands"],["Projets publics",groupCounts.projects,"projects"],["Employés",groupCounts.employees,"rh"],["Documents",groupCounts.documents,"documents"],["Messages non lus",groupCounts.messages,"messages"]].map(x=>'<button class="group-indicator" data-go="'+x[2]+'"><span>'+x[0]+'</span><strong>'+x[1]+'</strong><small>Ouvrir le module →</small></button>').join("");
 $("#overview-pending").innerHTML=pending.length?pending.slice(0,5).map(x=>'<div class="row-item"><strong>'+esc(x.nom)+'</strong><span>'+date(String(x.created_at).slice(0,10))+'</span><button class="action approve" data-approve="'+x.id+'">Approuver</button></div>').join(""):'<div class="empty">Aucune demande en attente.</div>';
 $("#overview-pending").querySelectorAll("[data-approve]").forEach(btn=>btn.onclick=()=>setCompanyStatus(btn.dataset.approve,"approuvee"));
 const sum=(type)=>t.data.filter(x=>x.type===type).reduce((n,x)=>n+Number(x.montant||0),0);
 const revenue=sum("revenu"), expense=sum("depense");
 const months=Array.from({length:6},(_,i)=>{const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-(5-i));return {key:d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0"),label:d.toLocaleDateString("fr-FR",{month:"short"}),income:0,out:0};});
 t.data.forEach(x=>{const m=months.find(v=>v.key===String(x.date_operation).slice(0,7));if(m&&x.type==="revenu")m.income+=Number(x.montant||0);if(m&&x.type==="depense")m.out+=Number(x.montant||0);});
 const peak=Math.max(1,...months.flatMap(m=>[m.income,m.out]));
 $("#overview-finance").innerHTML='<div class="finance-dashboard-layout"><div class="finance-dashboard-main"><div class="finance-totals"><div><span>Revenus (historique complet)</span><strong>'+money(revenue)+'</strong></div><div><span>Dépenses (historique complet)</span><strong>'+money(expense)+'</strong></div><div><span>Solde indicatif</span><strong>'+money(revenue-expense)+'</strong></div></div><div class="chart-legend"><span><i class="legend-income"></i>Revenus</span><span><i class="legend-expense"></i>Dépenses</span></div><div class="mini-chart">'+months.map(m=>'<div class="chart-month"><div class="bar-pair"><i class="bar-income" style="height:'+(m.income?Math.max(2,m.income/peak*100):0)+'%"></i><i class="bar-expense" style="height:'+(m.out?Math.max(2,m.out/peak*100):0)+'%"></i></div><small>'+esc(m.label)+'</small></div>').join("")+'</div><p class="chart-footnote">Aperçu calculé sur l’ensemble de l’historique : '+t.data.length.toLocaleString("fr-FR")+' opérations chargées. Il ne constitue pas un relevé bancaire.</p></div><aside class="finance-ring-side"><div class="finance-ring" style="background:conic-gradient(#20bd83 0deg '+(revenue+expense?Math.round(revenue/(revenue+expense)*360):0)+'deg,#e4a64a '+(revenue+expense?Math.round(revenue/(revenue+expense)*360):0)+'deg 360deg)" role="img" aria-label="Répartition circulaire des revenus et dépenses"><div class="finance-ring-center"><strong>'+money(revenue-expense)+'</strong><span>Solde indicatif</span></div></div><div class="finance-ring-legend"><div><i class="legend-income"></i><span>Revenus</span><strong>'+money(revenue)+'</strong></div><div><i class="legend-expense"></i><span>Dépenses</span><strong>'+money(expense)+'</strong></div></div></aside></div>'
 const activity=[
  ...c.data.slice(0,4).map(x=>({label:x.nom,kind:"Entreprise",date:x.created_at,status:x.statut})),
  ...p.data.slice(0,4).map(x=>({label:x.nom,kind:"Projet public",date:x.created_at,status:x.statut}))
 ].sort((a,z)=>new Date(z.date)-new Date(a.date)).slice(0,5);
 $("#overview-activity").innerHTML=activity.length?activity.map(x=>'<div class="activity-row"><span class="activity-mark"></span><div><strong>'+esc(x.label)+'</strong><small>'+esc(x.kind)+' · '+date(String(x.date).slice(0,10))+'</small></div><span class="pill">'+esc(x.status||"Enregistré")+'</span></div>').join(""):'<div class="empty">Aucune activité enregistrée pour le moment.</div>';
}
async function loadCompanies(){
 const {data,error}=await supabase.from("entreprises").select("id,nom,pays,secteur,email,telephone,statut,created_at").order("created_at",{ascending:false});if(error)throw error;
 $("#companies-list").innerHTML=data.length?'<table><thead><tr><th>Entreprise</th><th>Pays / secteur</th><th>Contact</th><th>Statut</th><th>Actions</th></tr></thead><tbody>'+data.map(x=>'<tr><td><strong>'+esc(x.nom)+'</strong><br><small>'+date(x.created_at.slice(0,10))+'</small></td><td>'+esc(x.pays)+'<br>'+esc(x.secteur||"—")+'</td><td>'+esc(x.email||"—")+'<br>'+esc(x.telephone||"")+'</td><td><span class="pill '+(x.statut==="approuvee"?"good":x.statut==="en_attente"?"warn":"")+'">'+esc(x.statut)+'</span></td><td>'+(x.statut==="en_attente"?'<button class="action approve" data-status="approuvee" data-id="'+x.id+'">Approuver</button><button class="action reject" data-status="refusee" data-id="'+x.id+'">Refuser</button>':x.statut==="approuvee"?'<button class="action reject" data-status="suspendue" data-id="'+x.id+'">Suspendre</button>':'<button class="action approve" data-status="approuvee" data-id="'+x.id+'">Réactiver</button>')+'</td></tr>').join("")+'</tbody></table>':'<div class="empty">Aucune entreprise enregistrée.</div>';
 $("#companies-list").querySelectorAll("[data-status]").forEach(b=>b.onclick=()=>setCompanyStatus(b.dataset.id,b.dataset.status));
}
async function setCompanyStatus(id,status){const {error}=await supabase.from("entreprises").update({statut:status}).eq("id",id);if(error){fail(error);return;}say("Statut de l'entreprise mis à jour.",true);await loadCompanies();await loadOverview();}
async function loadBrands(){
 const {data,error}=await supabase.from("marques").select("id,nom,slug,description,statut").order("nom");if(error)throw error;
 $("#brands-list").innerHTML='<table><thead><tr><th>Marque</th><th>Description</th><th>Statut</th><th>Modifier</th></tr></thead><tbody>'+data.map(x=>'<tr><td><strong>'+esc(x.nom)+'</strong><br><small>'+esc(x.slug)+'</small></td><td>'+esc(x.description||"—")+'</td><td><span class="pill">'+esc(x.statut)+'</span></td><td><select data-brand-status="'+x.id+'"><option value="en_preparation" '+(x.statut==="en_preparation"?"selected":"")+'>En préparation</option><option value="active" '+(x.statut==="active"?"selected":"")+'>Active</option><option value="inactive" '+(x.statut==="inactive"?"selected":"")+'>Inactive</option></select></td></tr>').join("")+'</tbody></table>';
 $("#brands-list").querySelectorAll("[data-brand-status]").forEach(s=>s.onchange=async()=>{const {error}=await supabase.from("marques").update({statut:s.value}).eq("id",s.dataset.brandStatus);if(error)fail(error);else say("Statut de marque mis à jour.",true);});
 const sel=$("#project-brand");sel.innerHTML='<option value="">Aucune marque</option>'+data.map(x=>'<option value="'+x.id+'">'+esc(x.nom)+'</option>').join("");
}
$("#brand-form").addEventListener("submit",async e=>{e.preventDefault();const form=e.currentTarget;const f=new FormData(form);const nom=String(f.get("nom")).trim();const slug=nom.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");const {error}=await supabase.from("marques").insert({nom,slug,statut:f.get("statut"),description:f.get("description")});if(error)fail(error);else{form.reset();say("Marque créée.",true);await loadBrands();}});
async function loadProjects(){
 const {data,error}=await supabase.from("projets").select("id,nom,description,statut,date_debut,date_fin,est_public,marque_id,marques(nom)").order("created_at",{ascending:false});if(error)throw error;
 $("#projects-list").innerHTML=data.length?'<table><thead><tr><th>Projet</th><th>Marque</th><th>Dates</th><th>Statut</th><th>Publication</th><th>Action</th></tr></thead><tbody>'+data.map(x=>'<tr><td><strong>'+esc(x.nom)+'</strong><br><small>'+esc(x.description||"")+'</small></td><td>'+esc(x.marques?.nom||"—")+'</td><td>'+date(x.date_debut)+' – '+date(x.date_fin)+'</td><td>'+esc(x.statut)+'</td><td><span class="pill '+(x.est_public?"good":"")+'">'+(x.est_public?"Public":"Privé")+'</span></td><td><button class="action '+(x.est_public?"reject":"approve")+'" data-toggle-project="'+x.id+'" data-visible="'+(!x.est_public)+'">'+(x.est_public?"Dépublier":"Publier")+'</button><button class="action reject" data-delete-project="'+x.id+'">Supprimer</button></td></tr>').join("")+'</tbody></table>':'<div class="empty">Aucun projet.</div>';
 $("#projects-list").querySelectorAll("[data-toggle-project]").forEach(b=>b.onclick=async()=>{const {error}=await supabase.from("projets").update({est_public:b.dataset.visible==="true"}).eq("id",b.dataset.toggleProject);if(error)fail(error);else{say("Publication du projet mise à jour.",true);await loadProjects();}});
 $("#projects-list").querySelectorAll("[data-delete-project]").forEach(b=>b.onclick=async()=>{if(!confirm("Supprimer définitivement ce projet ?"))return;const {error}=await supabase.from("projets").delete().eq("id",b.dataset.deleteProject);if(error)fail(error);else{say("Projet supprimé.",true);await loadProjects();}});
}
$("#project-form").addEventListener("submit",async e=>{e.preventDefault();const form=e.currentTarget;const f=new FormData(form);const payload={nom:String(f.get("nom")).trim(),description:String(f.get("description")||"").trim(),marque_id:f.get("marque_id")?Number(f.get("marque_id")):null,statut:f.get("statut"),date_debut:f.get("date_debut")||null,date_fin:f.get("date_fin")||null,est_public:f.get("est_public")==="on",};if(payload.date_debut&&payload.date_fin&&payload.date_fin<payload.date_debut){say("La date de fin doit être postérieure à la date de début.");return;}const {error}=await supabase.from("projets").insert(payload);if(error)fail(error);else{form.reset();say("Projet créé.",true);await loadProjects();await loadOverview();}});
async function loadFinance(){
 const pageSize=1000;let data=[];let from=0;
 while(true){
  const {data:page,error}=await supabase.from("transactions_financieres").select("id,libelle,type,montant,categorie,date_operation,description,devise,created_at").order("date_operation",{ascending:false}).order("created_at",{ascending:false}).range(from,from+pageSize-1);
  if(error)throw error;
  data=data.concat(page||[]);
  if(!page||page.length<pageSize)break;
  from+=pageSize;
 }
 const total=(type)=>data.filter(x=>x.type===type).reduce((sum,x)=>sum+Number(x.montant||0),0);
 const revenue=total("revenu"),expense=total("depense"),balance=revenue-expense,movements=revenue+expense;
 const summary='<div class="finance-totals finance-totals-four"><div><span>Total des revenus</span><strong>'+money(revenue)+'</strong></div><div><span>Total des dépenses</span><strong>'+money(expense)+'</strong></div><div><span>Solde net</span><strong>'+money(balance)+'</strong></div><div><span>Total général des opérations</span><strong>'+money(movements)+'</strong></div></div><p class="finance-total-note">'+data.length+' opération(s) comptabilisée(s) · Calcul automatique sur tout l’historique enregistré.</p>';
 const table=data.length?'<table><thead><tr><th>Date</th><th>Libellé</th><th>Type</th><th>Montant</th><th>Catégorie</th></tr></thead><tbody>'+data.map(x=>'<tr><td>'+date(x.date_operation)+'</td><td>'+esc(x.libelle)+'</td><td>'+esc(x.type)+'</td><td>'+money(x.montant)+'</td><td>'+esc(x.categorie||"—")+'</td></tr>').join("")+'</tbody></table>':'<div class="empty">Aucune opération enregistrée.</div>';
 $("#finance-list").innerHTML=summary+table;
}
$("#finance-form").addEventListener("submit",async e=>{e.preventDefault();const form=e.currentTarget;const f=new FormData(form);const {error}=await supabase.from("transactions_financieres").insert({libelle:String(f.get("libelle")).trim(),type:f.get("type"),montant:Number(f.get("montant")),date_operation:f.get("date_operation"),categorie:f.get("categorie")||"autre",description:f.get("description")||null,devise:"XOF",});if(error)fail(error);else{form.reset();say("Opération enregistrée.",true);await loadFinance();await loadOverview();}});
async function loadDocuments(){
 const {data,error}=await supabase.from("documents").select("id,nom,description,chemin_fichier,categorie,created_at").order("created_at",{ascending:false});
 if(error)throw error;
 const rows=data||[];
 $("#documents-list").innerHTML=rows.length?'<p class="finance-total-note">'+rows.length.toLocaleString("fr-FR")+' document(s) enregistré(s) dans l’espace privé.</p><table><thead><tr><th>Document</th><th>Catégorie</th><th>Date</th><th>Fichier</th></tr></thead><tbody>'+rows.map(x=>'<tr><td><strong>'+esc(x.nom)+'</strong><br><small>'+esc(x.description||"")+'</small></td><td>'+esc(x.categorie||"—")+'</td><td>'+date(String(x.created_at||"").slice(0,10))+'</td><td><button class="action approve" type="button" data-doc="'+esc(x.chemin_fichier)+'">Ouvrir</button></td></tr>').join("")+'</tbody></table>':'<div class="empty">Aucun document.</div>';
 $("#documents-list").querySelectorAll("[data-doc]").forEach(b=>b.onclick=async()=>{
  b.disabled=true;
  try{const {data,error}=await supabase.storage.from("addiba-documents").createSignedUrl(b.dataset.doc,60);if(error)throw error;const opened=window.open(data.signedUrl,"_blank","noopener");if(!opened)say("Le navigateur a bloqué l’ouverture. Autorise les fenêtres contextuelles puis réessaie.");}
  catch(error){fail(error);}finally{b.disabled=false;}
 });
}
$("#document-form").addEventListener("submit",async e=>{
 e.preventDefault();
 const form=e.currentTarget,button=form.querySelector("button"),f=new FormData(form),file=f.get("file");
 if(!String(f.get("nom")||"").trim()){say("Donne un nom au document.");return;}
 if(!file||!file.size){say("Sélectionne un fichier avant de continuer.");return;}
 if(file.size>50*1024*1024){say("Le fichier dépasse la limite configurée de 50 Mo.");return;}
 if(!/\.(pdf|doc|docx|xls|xlsx|ppt|pptx|png|jpe?g|webp|txt|csv)$/i.test(file.name)){say("Format non accepté. Utilise PDF, Office, image, TXT ou CSV.");return;}
 button.disabled=true;button.textContent="Téléversement…";
 let path=null;
 try{
  path=founderId+"/"+crypto.randomUUID()+"-"+file.name.replace(/[^a-zA-Z0-9._-]/g,"_");
  const {error:up}=await supabase.storage.from("addiba-documents").upload(path,file,{upsert:false,contentType:file.type||"application/octet-stream"});
  if(up)throw up;
  const {error}=await supabase.from("documents").insert({nom:String(f.get("nom")).trim(),description:String(f.get("description")||"").trim()||null,chemin_fichier:path,categorie:String(f.get("categorie")||"autre"),created_by:founderId});
  if(error){const cleanup=await supabase.storage.from("addiba-documents").remove([path]);if(cleanup.error)console.error("ADDIBA · nettoyage du fichier orphelin impossible :",cleanup.error);throw error;}
  form.reset();say("Document téléversé dans l’espace privé.",true);await loadDocuments();
 }catch(error){fail(error);}finally{button.disabled=false;button.textContent="Téléverser le document";}
});
async function loadMessages(){const {data,error}=await supabase.from("contact_messages").select("id,nom,email,sujet,message,statut,created_at").order("created_at",{ascending:false}).limit(100);if(error)throw error;$("#messages-list").innerHTML=data.length?'<table><thead><tr><th>Expéditeur</th><th>Sujet / catégorie</th><th>Message</th><th>Statut</th><th>Action</th></tr></thead><tbody>'+data.map(x=>'<tr><td><strong>'+esc(x.nom)+'</strong><br>'+esc(x.email)+'</td><td>'+esc(x.sujet||"—")+'<br><small>'+"—"+'</small></td><td>'+esc(x.message)+'</td><td>'+esc(x.statut)+'</td><td><button class="action approve" data-message="'+x.id+'">Marquer lu</button></td></tr>').join("")+'</tbody></table>':'<div class="empty">Aucun message reçu.</div>';$("#messages-list").querySelectorAll("[data-message]").forEach(b=>b.onclick=async()=>{const {error}=await supabase.from("contact_messages").update({statut:"lu"}).eq("id",b.dataset.message);if(error)fail(error);else await loadMessages();});}

async function loadLogin(){
 const {data:{user},error}=await supabase.auth.getUser();if(error)throw error;
 const {data:{session},error:se}=await supabase.auth.getSession();if(se)throw se;
 const created=user?.created_at?new Date(user.created_at).toLocaleString("fr-FR"):"—";
 const expiry=session?.expires_at?new Date(session.expires_at*1000).toLocaleString("fr-FR"):"—";
 $("#login-content").innerHTML='<article class="info-card"><span>Compte connecté</span><strong>'+esc(user?.email||"—")+'</strong><small>Identifiant : '+esc(user?.id||"—")+'</small></article><article class="info-card"><span>État de session</span><strong class="status-online">Session active</strong><small>Expiration estimée : '+esc(expiry)+'</small></article><article class="info-card"><span>Compte créé le</span><strong>'+esc(created)+'</strong><small>Authentification gérée par Supabase Auth</small></article>';
}
async function loadEmailSettings(){
 const {data:{user},error}=await supabase.auth.getUser();
 if(error)throw error;
 const node=$("#email-settings");
 if(!user||!node)throw new Error("Session utilisateur introuvable. Reconnectez-vous.");
 const current=String(user.email||"");
 const pending=String(user.new_email||"");
 node.innerHTML='<div class="email-current"><span>Adresse actuellement utilisée</span><strong>'+esc(current||"—")+'</strong></div>'
  +(pending?'<div class="email-pending"><strong>Changement en attente</strong><p>Une demande de changement vers '+esc(pending)+' est déjà en attente de confirmation. Vérifiez les boîtes de réception concernées.</p></div>':'')
  +'<form id="email-change-form" class="email-change-form"><label for="new-login-email">Nouvelle adresse e-mail</label><input id="new-login-email" name="email" type="email" autocomplete="email" maxlength="254" required value="'+esc(pending||current)+'"><p class="email-help">Après l’envoi, Supabase peut demander une confirmation à l’adresse actuelle et à la nouvelle adresse. Le changement ne sera effectif qu’après les confirmations requises.</p><button class="primary" type="submit">Envoyer la demande de changement</button></form><div class="security-note"><strong>Important</strong><p>Ne vous déconnectez pas avant d’avoir terminé les confirmations. N’envoyez jamais votre mot de passe ni un code de vérification à quelqu’un.</p></div>';
 const form=$("#email-change-form");
 form?.addEventListener("submit",async event=>{
  event.preventDefault();
  const button=form.querySelector("button[type=submit]");
  const next=String(new FormData(form).get("email")||"").trim().toLowerCase();
  if(!next||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(next)){say("Saisissez une adresse e-mail valide.");return;}
  if(next===current){say("Cette adresse est déjà celle de votre compte ADDIBA.",true);return;}
  button.disabled=true;button.textContent="Envoi en cours…";
  try{
   const {data,error:updateError}=await supabase.auth.updateUser({email:next});
   if(updateError)throw updateError;
   const requested=data?.user?.new_email||next;
   say("Demande envoyée pour "+requested+". Consultez votre ancienne et votre nouvelle boîte e-mail et suivez les liens de confirmation Supabase.",true);
   await loadEmailSettings();
  }catch(error){
   console.error("ADDIBA · changement d’adresse e-mail :",error);
   say(error?.message||"Impossible d’envoyer la demande. Vérifiez votre session et réessayez.");
  }finally{
   if(button.isConnected){button.disabled=false;button.textContent="Envoyer la demande de changement";}
  }
 });
}

async function loadReports(){
 const [co,br,pr,em]=await Promise.all([
  supabase.from("entreprises").select("id,statut"),
  supabase.from("marques").select("id,statut"),
  supabase.from("projets").select("id,statut,est_public"),
  supabase.from("employes").select("id,statut")
 ]);
 for(const x of [co,br,pr,em])if(x.error)throw x.error;

 // Les rapports financiers parcourent tout l'historique, sans dépendre de la limite
 // implicite de lignes renvoyées par une seule requête PostgREST.
 const pageSize=1000;let transactions=[];let from=0;
 while(true){
  const {data:page,error}=await supabase.from("transactions_financieres")
   .select("type,montant")
   .order("created_at",{ascending:true})
   .range(from,from+pageSize-1);
  if(error)throw error;
  transactions=transactions.concat(page||[]);
  if(!page||page.length<pageSize)break;
  from+=pageSize;
 }
 const total=(type)=>transactions.filter(x=>x.type===type).reduce((s,x)=>s+Number(x.montant||0),0);
 const cards=[["Entreprises",co.data.length],["Marques actives",br.data.filter(x=>x.statut==="active").length],["Projets publics",pr.data.filter(x=>x.est_public).length],["Employés",em.data.length],["Revenus enregistrés",money(total("revenu"))],["Dépenses enregistrées",money(total("depense"))]];
 $("#reports-content").innerHTML='<div class="stats report-stats">'+cards.map(x=>'<article><span>'+esc(x[0])+'</span><strong>'+esc(x[1])+'</strong><small>Données actuellement enregistrées</small></article>').join("")+'</div><div class="empty">Rapport calculé à partir de '+transactions.length.toLocaleString("fr-FR")+' opérations financières. Ces indicateurs sont un aperçu de gestion et ne constituent pas des états financiers certifiés.</div>';
}

async function loadSecurity(){
 const {data:{user},error}=await supabase.auth.getUser();if(error)throw error;
 const {data:{session},error:se}=await supabase.auth.getSession();if(se)throw se;
 $("#security-content").innerHTML='<div class="security-grid"><article class="info-card"><span>Authentification</span><strong class="status-online">Active</strong><small>Compte : '+esc(user?.email||"—")+'</small></article><article class="info-card"><span>Rôle applicatif</span><strong>Fondateur</strong><small>Le rôle est vérifié depuis la table profils à l’ouverture de cet espace.</small></article><article class="info-card"><span>Jeton de session</span><strong>'+(session?.access_token?"Présent":"Absent")+'</strong><small>Ne partagez jamais vos jetons ni vos clés secrètes.</small></article></div><div class="security-note"><strong>Contrôles à maintenir</strong><ul><li>Conserver les politiques RLS activées sur les tables exposées.</li><li>Ne jamais placer une clé service_role dans le navigateur.</li><li>Protéger le compte fondateur avec un mot de passe unique et la MFA si elle est activée sur le projet.</li><li>Vérifier régulièrement les politiques d’accès et les journaux Auth dans le tableau de bord Supabase.</li></ul><p>Cette page ne prétend pas afficher l’historique complet des connexions : celui-ci doit être consulté dans les journaux Auth de Supabase.</p></div>';
}

init().catch(fail);
