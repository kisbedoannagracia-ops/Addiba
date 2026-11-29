import { supabase } from "../../lib/supabase-client.js";
const $=s=>document.querySelector(s);
const diag=(label,detail="")=>{try{window.__altevaDiagnostic?.(label,detail);}catch{}};
diag("Module Studio Web chargé");

const domains=[
 {key:"developpement_web",name:"Développement web",desc:"Studio Web : éditeur HTML/CSS/JavaScript, aperçu réel isolé, sauvegarde du projet et export HTML."},
 {key:"applications_mobiles",name:"Applications mobiles",desc:"Atelier de prototypage : crée des écrans, définis les contenus et teste la navigation entre les écrans sur une maquette mobile."},
 {key:"intelligence_artificielle",name:"Intelligence artificielle",desc:"Laboratoire de prompts : prépare des instructions, insère des variables et vérifie le prompt final avant connexion future à un moteur IA."},
 {key:"cybersecurite",name:"Cybersécurité",desc:"Audit manuel guidé : contrôle les pratiques, calcule un score de vérification et conserve les constats et actions correctives."},
 {key:"transformation_numerique",name:"Transformation numérique",desc:"Cartographie de processus : documente l'existant, conçoit le parcours cible et suit les étapes de transformation."},
 {key:"recherche_innovation",name:"Recherche & innovation",desc:"Carnet d'expérimentation : formalise hypothèse, méthode, observations, résultats et décision."}
];
let user=null,initializedUserId=null,active=domains[0].key,records=[],mobileScreens=[],editingRecordId=null;
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function msg(text,error=false){const box=$("#tool-message");if(!box)return;box.textContent=text;box.className="feedback"+(error?" error":"");}
function button(label,fn,kind=""){const b=document.createElement("button");b.className="btn "+kind;b.type="button";b.textContent=label;b.addEventListener("click",fn);return b;}
function current(){return domains.find(d=>d.key===active);}
function drawDomains(){const root=$("#domains");root.replaceChildren();domains.forEach(d=>{const b=button(d.name,()=>selectDomain(d.key),active===d.key?"":"secondary");b.classList.add("domain");if(active===d.key)b.classList.add("active");root.append(b);});}
function selectDomain(key){active=key;drawDomains();const d=current();$("#domain-tag").textContent=d.name.toUpperCase();$("#tool-title").textContent=({developpement_web:"Studio Web",applications_mobiles:"Atelier mobile",intelligence_artificielle:"Laboratoire IA",cybersecurite:"Audit cybersécurité",transformation_numerique:"Atelier processus",recherche_innovation:"Carnet de recherche"})[key];$("#tool-desc").textContent=d.desc;renderTool();loadRecords().catch(e=>msg("Impossible de charger les travaux : "+e.message,true));}
function field(label,id,value="",placeholder="",area=false){return '<label>'+label+(area?'<textarea id="'+id+'" placeholder="'+esc(placeholder)+'">'+esc(value)+'</textarea>':'<input id="'+id+'" value="'+esc(value)+'" placeholder="'+esc(placeholder)+'">')+'</label>';}
function renderTool(){const root=$("#tool-area");root.replaceChildren();const shell=document.createElement("div");shell.innerHTML='<div id="tool-message" aria-live="polite"></div><div id="tool-form"></div>';root.append(shell);const form=$("#tool-form");
if(active==="developpement_web")renderWeb(form);
if(active==="applications_mobiles")renderMobile(form);
if(active==="intelligence_artificielle")renderAI(form);
if(active==="cybersecurite")renderCyber(form);
if(active==="transformation_numerique")renderProcess(form);
if(active==="recherche_innovation")renderResearch(form);
}
function renderWeb(root){
root.innerHTML='<div class="cols">'+field("Nom du projet","web-title","","Ex. Site vitrine ALTEVA")+'<label>Fichier actif<select id="web-file"></select></label></div><div class="tool-grid"><div class="tool-card"><h3>Éditeur de code</h3><textarea id="web-code" class="code" spellcheck="false" autocapitalize="off" autocomplete="off"></textarea><div class="row"><button class="btn" id="web-preview">Exécuter l&#39;aperçu</button><button class="btn secondary" id="web-check">Vérifier le code</button><button class="btn secondary" id="web-save">Enregistrer le projet</button><button class="btn secondary" id="web-copy">Créer une copie</button><button class="btn secondary" id="web-export">Exporter HTML</button><button class="btn secondary" id="web-add-file">Nouveau fichier</button><button class="btn danger" id="web-remove-file">Supprimer le fichier</button><button class="btn secondary" id="web-export-project">Exporter le projet (JSON)</button><button class="btn secondary" id="web-import-project">Importer un projet (JSON)</button><input id="web-import-file" type="file" accept=".json,application/json" hidden></div></div><div class="tool-card"><h3>Résultats de vérification</h3><div id="web-diagnostics" class="muted" aria-live="polite">Lance une vérification pour examiner le code du projet.</div></div><div class="tool-card"><h3>Aperçu du site</h3><iframe id="web-frame" class="preview" title="Aperçu du site" sandbox="allow-scripts"></iframe></div></div><p class="muted">L’aperçu s’exécute dans un iframe isolé. L’import/export JSON permet de transférer un projet entre appareils. Aucun serveur public n’est déployé par cet outil.</p>';
const starter={html:'<!doctype html>\n<html lang="fr">\n<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Mon site</title><link rel="stylesheet" href="style.css"></head>\n<body>\n  <main><h1>Bonjour ALTEVA</h1><p>Mon premier projet web.</p><button id="action">Tester</button></main>\n  <script src="app.js"></script>\n</body></html>',css:'body { font-family: Arial, sans-serif; margin: 0; padding: 3rem; background: #f4f7fb; color: #101f3c; }\nmain { max-width: 680px; margin: auto; }\nbutton { padding: 12px 18px; border: 0; border-radius: 8px; background: #20bd83; }',js:'document.querySelector("#action")?.addEventListener("click", () => alert("Ton aperçu fonctionne !"));'};
let files=window.__altevaWebFiles||{...starter};window.__altevaWebFiles=null;
const code=$("#web-code"),file=$("#web-file"),title=$("#web-title"),importInput=$("#web-import-file");
let activeFile="html";
const refreshFileOptions=()=>{const previous=file.value;file.replaceChildren();Object.keys(files).forEach(name=>{const option=document.createElement("option");option.value=name;option.textContent=name;file.append(option);});file.value=Object.hasOwn(files,previous)?previous:(Object.hasOwn(files,"html")?"html":Object.keys(files)[0]);activeFile=file.value;};
refreshFileOptions();
const addFile=()=>{files[activeFile]=code.value;const name=prompt("Nom du fichier (ex. components.js ou styles/theme.css)");if(!name)return;const clean=name.trim().replace(/^\/+/, "");if(!/^[a-zA-Z0-9_./-]{1,100}$/.test(clean)||clean.split("/").includes("..")){msg("Nom de fichier invalide.",true);return;}if(Object.hasOwn(files,clean)){msg("Ce fichier existe déjà.",true);return;}if(Object.keys(files).length>=30){msg("Limite de 30 fichiers par projet atteinte.",true);return;}files[clean]="";refreshFileOptions();file.value=clean;activeFile=clean;code.value="";msg("Fichier ajouté au projet.");};
const removeFile=()=>{const name=activeFile;if(["html","css","js"].includes(name)){msg("Les trois fichiers principaux ne peuvent pas être supprimés.",true);return;}if(!confirm("Supprimer le fichier "+name+" du projet ?"))return;delete files[name];refreshFileOptions();activeFile=file.value;code.value=files[activeFile]||"";msg("Fichier supprimé du projet.");};
$("#web-add-file").onclick=addFile;$("#web-remove-file").onclick=removeFile;
const collect=()=>{files[activeFile]=code.value;return files;};
$("#web-export-project").onclick=()=>{const blob=new Blob([JSON.stringify({format:"alteva-web-project",version:1,name:title.value||"Projet web",files:collect()},null,2)],{type:"application/json"});const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="alteva-projet-web.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
$("#web-import-project").onclick=()=>importInput.click();
importInput.addEventListener("change",async()=>{
 const selected=importInput.files?.[0];if(!selected)return;
 try{
  if(selected.size>1500000)throw new Error("Le fichier dépasse la limite de 1,5 Mo.");
  const data=JSON.parse(await selected.text());
  if(!data||data.format!=="alteva-web-project"||!data.files||typeof data.files!=="object"||Array.isArray(data.files))throw new Error("Ce fichier n’est pas un projet JSON ALTEVA valide.");
  const entries=Object.entries(data.files);
  if(!entries.length||entries.length>30)throw new Error("Le projet doit contenir entre 1 et 30 fichiers.");
  const imported={};let total=0;
  for(const [name,content] of entries){
   if(typeof name!=="string"||!/^[a-zA-Z0-9_./-]{1,100}$/.test(name)||name.split("/").includes(".."))throw new Error("Un nom de fichier est invalide.");
   if(typeof content!=="string")throw new Error("Le contenu du fichier "+name+" n’est pas du texte.");
   total+=new Blob([content]).size;if(total>1200000)throw new Error("Le contenu total dépasse 1,2 Mo.");
   imported[name]=content;
  }
  if(!Object.hasOwn(imported,"html"))throw new Error("Le fichier principal html est absent.");
  files=imported;title.value=String(data.name||selected.name.replace(/\.json$/i,"")).slice(0,180);
  refreshFileOptions();code.value=files[activeFile]||"";
  $("#web-frame").srcdoc="";editingRecordId=null;
  msg("Projet importé dans l’éditeur. Vérifie-le puis enregistre-le dans ton compte.");
 }catch(error){msg("Import impossible : "+error.message,true);}
 finally{importInput.value="";}
});
file.addEventListener("change",()=>{files[activeFile]=code.value;activeFile=file.value;code.value=files[activeFile]||"";});
code.value=files.html||"";
const build=()=>{const f=collect();const parsed=new DOMParser().parseFromString(f.html||"<!doctype html><html><head></head><body></body></html>","text/html");const localPath=value=>String(value||"").split(/[?#]/)[0].replace(/^\.\//,"").replace(/^\/+/,"");const resolve=(path)=>{const clean=localPath(path);if(Object.hasOwn(f,clean))return clean;if(clean==="style.css"&&Object.hasOwn(f,"css"))return "css";if(clean==="app.js"&&Object.hasOwn(f,"js"))return "js";return null;};parsed.querySelectorAll('link[rel~="stylesheet"][href]').forEach(node=>{const path=resolve(node.getAttribute("href"));if(!path)return;const style=parsed.createElement("style");style.textContent=String(f[path]).replace(/<\/style/gi,"<\\/style");node.replaceWith(style);});parsed.querySelectorAll("script[src]").forEach(node=>{const src=node.getAttribute("src");if(/^(?:[a-z]+:)?\/\//i.test(src)||src.startsWith("data:"))return;const path=resolve(src);if(!path)return;const script=parsed.createElement("script");script.textContent=String(f[path]).replace(/<\/script/gi,"<\\/script");node.replaceWith(script);});return "<!doctype html>\n"+parsed.documentElement.outerHTML;};

const diagnostics=$("#web-diagnostics");
const checkCode=()=>{
 const f=collect(),issues=[];
 const add=(level,fileName,message)=>issues.push({level,fileName,message});
 const html=String(f.html||"");
 if(!html.trim())add("error","html","Le fichier HTML est vide.");
 else{
  const doc=new DOMParser().parseFromString(html,"text/html");
  if(!doc.documentElement.lang)add("warning","html","Précise la langue de la page avec l’attribut lang.");
  if(!doc.querySelector("title"))add("warning","html","Ajoute une balise <title> dans le document.");
  const ids=new Set();doc.querySelectorAll("[id]").forEach(el=>{if(ids.has(el.id))add("error","html","Identifiant dupliqué : "+el.id);ids.add(el.id);});
  doc.querySelectorAll("img").forEach(img=>{if(!img.hasAttribute("alt"))add("warning","html","Une image ne possède pas d’attribut alt.");});
  doc.querySelectorAll('script[src],link[rel~="stylesheet"][href]').forEach(el=>{const attr=el.hasAttribute("src")?"src":"href",path=String(el.getAttribute(attr)||"").split(/[?#]/)[0].replace(/^\.\//,"").replace(/^\/+/,"");if(path&&!/^(?:[a-z]+:)?\/\//i.test(path)&&!path.startsWith("data:")&&!Object.hasOwn(f,path)&&!(path==="style.css"&&Object.hasOwn(f,"css"))&&!(path==="app.js"&&Object.hasOwn(f,"js")))add("warning","html","Fichier local introuvable : "+path);});
 }
 const cssEntries=Object.entries(f).filter(([name])=>name==="css"||/\.css$/i.test(name));
 for(const [name,source] of cssEntries){let depth=0,quote="",comment=false,escape=false;for(let i=0;i<source.length;i++){const c=source[i],n=source[i+1];if(comment){if(c==="*"&&n==="/"){comment=false;i++;}continue;}if(quote){if(escape)escape=false;else if(c==="\\")escape=true;else if(c===quote)quote="";continue;}if(c==="/"&&n==="*"){comment=true;i++;continue;}if(c==='"'||c==="'"){quote=c;continue;}if(c==="{")depth++;if(c==="}"){depth--;if(depth<0){add("error",name,"Accolade fermante sans ouverture.");depth=0;}}}if(depth>0)add("error",name,"Il manque "+depth+" accolade(s) fermante(s).");if(quote)add("warning",name,"Une chaîne CSS semble ne pas être terminée.");if(comment)add("warning",name,"Un commentaire CSS semble ne pas être terminé.");}
 const jsEntries=Object.entries(f).filter(([name])=>name==="js"||/\.m?js$/i.test(name));
 for(const [name,source] of jsEntries){try{new Function(source);}catch(error){add("error",name,"Erreur de syntaxe JavaScript : "+error.message);}}
 const errors=issues.filter(x=>x.level==="error").length,warnings=issues.filter(x=>x.level==="warning").length;
 diagnostics.replaceChildren();
 const summary=document.createElement("p");summary.textContent=errors+" erreur(s) · "+warnings+" avertissement(s)";diagnostics.append(summary);
 if(!issues.length){const ok=document.createElement("p");ok.textContent="Aucun problème détecté par les contrôles disponibles.";diagnostics.append(ok);}
 issues.forEach(issue=>{const line=document.createElement("p");line.textContent=(issue.level==="error"?"Erreur":"Avertissement")+" — "+issue.fileName+" : "+issue.message;line.style.color=issue.level==="error"?"#b42318":"#9a6700";diagnostics.append(line);});
 msg(errors?"Vérification terminée : corrige les erreurs signalées.":"Vérification terminée.");
};
$("#web-check").onclick=checkCode;

$("#web-preview").onclick=()=>{$("#web-frame").srcdoc=build();msg("Aperçu exécuté dans un iframe isolé.");};
$("#web-save").onclick=()=>saveRecord("web_project",title.value||"Projet web",{files:collect()});
$("#web-copy").onclick=()=>{editingRecordId=null;if(!title.value.trim())title.value="Projet web";title.value=title.value.trim().endsWith("— copie")?title.value:title.value.trim()+" — copie";msg("Copie prête. Enregistre-la pour créer un nouveau projet indépendant.");};
$("#web-export").onclick=()=>download(title.value||"projet-web",build(),"text/html");
}
function renderMobile(root){
root.innerHTML='<div class="cols">'+field("Nom du prototype","mobile-title","","Ex. Application de réservation")+field("Nom de l'écran","screen-name","","Accueil")+'</div>'+field("Contenu de l'écran","screen-body","","Décris le contenu ou les actions visibles",true)+'<div class="row"><button class="btn" id="add-screen">Ajouter cet écran</button><button class="btn secondary" id="save-mobile">Enregistrer le prototype</button></div><div class="cols"><div><h3>Écrans du prototype</h3><div id="screen-list"></div></div><div><h3>Aperçu mobile interactif</h3><div class="screen-preview" id="screen-preview"></div></div></div><p class="notice">Cet atelier crée un prototype navigable dans le navigateur. Il ne compile pas encore un APK Android ou une application iOS.</p>';
mobileScreens=[];const draw=()=>{const list=$("#screen-list");list.replaceChildren();mobileScreens.forEach((s,i)=>{const b=button((i+1)+". "+s.name,()=>preview(i),"secondary");list.append(b);});if(mobileScreens.length)preview(0);else $("#screen-preview").textContent="Ajoute un écran pour afficher l'aperçu.";};
const preview=i=>{const s=mobileScreens[i];if(!s)return;const p=$("#screen-preview");p.replaceChildren();const h=document.createElement("h3");h.textContent=s.name;p.append(h);const body=document.createElement("p");body.textContent=s.body;p.append(body);mobileScreens.forEach((x,j)=>{if(j!==i){const b=button("Aller à "+x.name,()=>preview(j),"secondary");p.append(b);}});};
$("#add-screen").onclick=()=>{const name=$("#screen-name").value.trim();if(!name){msg("Donne un nom à l'écran.",true);return;}mobileScreens.push({name,body:$("#screen-body").value.trim()});$("#screen-name").value="";$("#screen-body").value="";draw();msg("Écran ajouté au prototype.");};
$("#save-mobile").onclick=()=>saveRecord("mobile_prototype",$("#mobile-title").value||"Prototype mobile",{screens:mobileScreens});
}
function renderAI(root){
root.innerHTML=field("Nom du cas d'usage","ai-title","","Ex. Assistant de support client")+field("Rôle / instructions","ai-role","","Tu es un assistant professionnel…",true)+field("Contexte","ai-context","","Décris le contexte de travail…",true)+field("Entrée à tester","ai-input","","Texte transmis au futur modèle",true)+'<div class="row"><button class="btn" id="ai-build">Construire le prompt final</button><button class="btn secondary" id="ai-save">Enregistrer le cas d’usage</button></div><label>Prompt assemblé<textarea id="ai-output" readonly></textarea></label><p class="notice">Le bouton assemble et vérifie le prompt. Il ne génère pas de réponse IA : aucun fournisseur de modèle ni aucune clé API n&#39;est encore relié à cet espace.</p>';
$("#ai-build").onclick=()=>{$("#ai-output").value=$("#ai-role").value.trim()+"\n\nContexte :\n"+$("#ai-context").value.trim()+"\n\nEntrée :\n"+$("#ai-input").value.trim();msg("Prompt assemblé. Vérifie les instructions avant utilisation.");};
$("#ai-save").onclick=()=>saveRecord("ai_prompt",$("#ai-title").value||"Cas d’usage IA",{role:$("#ai-role").value,context:$("#ai-context").value,input:$("#ai-input").value,assembled:$("#ai-output").value});
}
function renderCyber(root){
const checks=[["mfa","Authentification multifacteur activée sur les comptes sensibles"],["unique","Mots de passe uniques et gestionnaire de mots de passe"],["backup","Sauvegardes récentes et procédure de restauration testée"],["updates","Systèmes, dépendances et logiciels maintenus à jour"],["least","Droits d'accès limités au besoin réel"],["secrets","Aucune clé secrète dans le code public ou le navigateur"],["https","HTTPS activé et certificats valides"],["logs","Journaux de sécurité consultables et surveillés"],["restore","Procédure de réponse aux incidents connue"],["data","Données sensibles minimisées et protégées"]];
root.innerHTML=field("Nom du périmètre audité","cyber-title","","Ex. Application ADDIBA")+'<h3>Liste de contrôle</h3><div id="cyber-checks"></div>'+field("Constats et risques observés","cyber-findings","","Décris les éléments vérifiés, les preuves et les risques…",true)+field("Actions correctives prioritaires","cyber-actions","","Action, responsable et échéance…",true)+'<div class="row"><button class="btn" id="cyber-score">Calculer le bilan</button><button class="btn secondary" id="cyber-save">Enregistrer l&#39;audit</button></div><div id="cyber-result"></div><p class="notice">Audit manuel de bonnes pratiques uniquement. Aucun scan réseau, test d&#39;intrusion ou contrôle automatique d&#39;un site n&#39;est exécuté.</p>';
const box=$("#cyber-checks");checks.forEach(([id,label])=>{const row=document.createElement("label");row.className="checkrow";row.innerHTML='<input type="checkbox" data-check="'+id+'"><span>'+label+'</span>';box.append(row);});
const selected=()=>[...box.querySelectorAll("input:checked")].map(x=>x.dataset.check);
$("#cyber-score").onclick=()=>{const n=selected().length,p=Math.round(n/checks.length*100);$("#cyber-result").innerHTML='<p><strong>'+p+' %</strong> des contrôles cochés ('+n+'/'+checks.length+')</p><div class="meter"><span style="width:'+p+'%"></span></div>';};
$("#cyber-save").onclick=()=>saveRecord("security_audit",$("#cyber-title").value||"Audit de sécurité",{checks:selected(),findings:$("#cyber-findings").value,actions:$("#cyber-actions").value,checklist_total:checks.length});
}
function renderProcess(root){
root.innerHTML=field("Nom du processus","process-title","","Ex. Traitement des commandes")+field("Fonction / service concerné","process-owner","","Service commercial")+ '<div class="cols">'+field("Processus actuel","process-current","","Décris les étapes actuelles…",true)+field("Processus cible","process-target","","Décris le parcours numérique souhaité…",true)+'</div>'+field("Indicateurs de réussite","process-kpi","","Ex. délai de traitement, taux d'erreur, coût…",true)+'<h3>Étapes du plan d&#39;action</h3><div id="process-steps"></div><div class="row"><input id="step-input" placeholder="Nouvelle étape" style="flex:1"><button class="btn secondary" id="step-add">Ajouter étape</button></div><button class="btn" id="process-save">Enregistrer le processus</button>';
let steps=[];const draw=()=>{const box=$("#process-steps");box.replaceChildren();steps.forEach((s,i)=>{const row=document.createElement("label");row.className="checkrow";row.innerHTML='<input type="checkbox" data-step="'+i+'" '+(s.done?"checked":"")+'><span>'+esc(s.label)+'</span>';row.querySelector("input").onchange=e=>steps[i].done=e.target.checked;box.append(row);});};
$("#step-add").onclick=()=>{const v=$("#step-input").value.trim();if(!v)return;steps.push({label:v,done:false});$("#step-input").value="";draw();};
$("#process-save").onclick=()=>saveRecord("process_map",$("#process-title").value||"Processus métier",{owner:$("#process-owner").value,current:$("#process-current").value,target:$("#process-target").value,kpi:$("#process-kpi").value,steps});
}
function renderResearch(root){
root.innerHTML=field("Titre de l'expérience","research-title","","Ex. Évaluer une interface hors ligne")+field("Question de recherche / hypothèse","research-hypothesis","","Je suppose que…",true)+field("Méthode et protocole","research-method","","Étapes, matériel, participants ou données…",true)+field("Observations et résultats","research-results","","Données observées, résultats mesurés…",true)+field("Conclusion et prochaine décision","research-conclusion","","Hypothèse validée, rejetée ou à approfondir…",true)+'<button class="btn" id="research-save">Enregistrer l&#39;expérience</button>';
$("#research-save").onclick=()=>saveRecord("research_experiment",$("#research-title").value||"Expérience",{hypothesis:$("#research-hypothesis").value,method:$("#research-method").value,results:$("#research-results").value,conclusion:$("#research-conclusion").value});
}
async function saveRecord(type,title,payload){if(!user)return;const b=$("#tool-area").querySelector("button.btn");if(b)b.disabled=true;const row={owner_id:user.id,domain_key:active,record_type:type,title:title.trim().slice(0,180),payload,status:"brouillon",updated_at:new Date().toISOString()};let result;if(editingRecordId){result=await supabase.from("alteva_tool_records").update(row).eq("id",editingRecordId).eq("owner_id",user.id).select("id").single();}else{result=await supabase.from("alteva_tool_records").insert(row).select("id").single();}if(b)b.disabled=false;if(result.error){msg("Enregistrement impossible : "+result.error.message,true);return;}if(result.data?.id)editingRecordId=result.data.id;msg("Projet enregistré. Les prochains enregistrements mettront à jour ce même projet.");await loadRecords();}
async function loadRecords(){const {data,error}=await supabase.from("alteva_tool_records").select("id,domain_key,record_type,title,payload,status,created_at,updated_at").eq("owner_id",user.id).eq("domain_key",active).order("updated_at",{ascending:false});if(error)throw error;records=data||[];const root=$("#saved-list");root.replaceChildren();$("#saved-count").textContent=records.length+" élément(s)";if(!records.length){root.textContent="Aucun travail enregistré dans ce laboratoire.";return;}records.forEach(r=>{const card=document.createElement("div");card.className="saved";const title=document.createElement("strong");title.textContent=r.title;const meta=document.createElement("small");meta.textContent=r.record_type+" · Modifié le "+new Date(r.updated_at||r.created_at).toLocaleString("fr-FR");const actions=document.createElement("div");actions.className="row";actions.append(button("Ouvrir / modifier",()=>openSavedRecord(r),"secondary"),button("Voir les données",()=>{const pre=document.createElement("pre");pre.textContent=JSON.stringify(r.payload,null,2);card.append(pre);},"secondary"),button("Supprimer",async()=>{if(!confirm("Supprimer définitivement ce travail ?"))return;const {error}=await supabase.from("alteva_tool_records").delete().eq("id",r.id).eq("owner_id",user.id);if(error){msg("Suppression impossible.",true);return;}loadRecords();},"danger"));card.append(title,meta,actions);root.append(card);});}
function openSavedRecord(r){
 if(r.domain_key!==active)selectDomain(r.domain_key);
 editingRecordId=r.id;const p=r.payload||{};
 if(r.record_type==="web_project"&&p.files){window.__altevaWebFiles=p.files;renderTool();$("#web-title").value=r.title;msg("Projet chargé. Modifie les fichiers puis enregistre.");}
 else if(r.record_type==="mobile_prototype"){$("#mobile-title").value=r.title;mobileScreens=Array.isArray(p.screens)?p.screens:[];$("#screen-list").replaceChildren();mobileScreens.forEach((s,i)=>$("#screen-list").append(button((i+1)+". "+s.name,()=>{$("#screen-preview").textContent=s.name+" — "+s.body;},"secondary")));$("#screen-preview").textContent=mobileScreens.map(s=>s.name+" — "+s.body).join("\n");msg("Prototype chargé.");}
 else {const map={ai_prompt:[["ai-title",r.title],["ai-role",p.role],["ai-context",p.context],["ai-input",p.input],["ai-output",p.assembled]],security_audit:[["cyber-title",r.title],["cyber-findings",p.findings],["cyber-actions",p.actions]],process_map:[["process-title",r.title],["process-owner",p.owner],["process-current",p.current],["process-target",p.target],["process-kpi",p.kpi]],research_experiment:[["research-title",r.title],["research-hypothesis",p.hypothesis],["research-method",p.method],["research-results",p.results],["research-conclusion",p.conclusion]]};(map[r.record_type]||[]).forEach(([id,v])=>{const el=$("#"+id);if(el)el.value=v||"";});if(r.record_type==="security_audit")(p.checks||[]).forEach(k=>{const el=document.querySelector('[data-check="'+k+'"]');if(el)el.checked=true;});msg("Travail chargé. Tu peux le modifier puis l'enregistrer.");}
 window.scrollTo({top:0,behavior:"smooth"});
}
function download(name,content,type){const blob=new Blob([content],{type}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name.toLowerCase().replace(/[^a-z0-9-_]+/g,"-")+".html";a.click();URL.revokeObjectURL(url);}
$("#refresh").addEventListener("click",async()=>{
 const refreshButton=$("#refresh");
 const originalLabel=refreshButton.textContent;
 refreshButton.disabled=true;
 refreshButton.textContent="Actualisation…";
 try{
   await loadRecords();
   const message=$("#tool-message");
   if(message)msg("Liste actualisée : "+records.length+" travail(s).");
 }catch(e){
   const message=$("#tool-message");
   if(message)msg("Actualisation impossible : "+e.message,true);
   else console.error("ALTEVA refresh:",e);
 }finally{
   refreshButton.disabled=false;
   refreshButton.textContent=originalLabel;
 }
});
async function enterTools(authUser){
 diag("Contrôle de session",authUser?"utilisateur présent":"aucun utilisateur");
 if(!authUser){initializedUserId=null;user=null;$("#auth").classList.remove("hide");$("#app").classList.add("hide");return;}
 // Supabase peut réémettre SIGNED_IN (par exemple lors d'un retour sur l'onglet).
 // Ne pas reconstruire l'interface si le même compte est déjà initialisé :
 // cela effacerait les modifications encore présentes dans l'éditeur.
 if(initializedUserId===authUser.id && !$("#app").classList.contains("hide")){
   user=authUser;
   diag("Session déjà initialisée","interface conservée");
   return;
 }
 user=authUser;initializedUserId=authUser.id;$("#auth").classList.add("hide");$("#app").classList.remove("hide");
 const wanted=new URLSearchParams(location.search).get("outil");
 selectDomain(domains.some(d=>d.key===wanted)?wanted:domains[0].key);
}
try {
 diag("Lecture de session", "appel getSession()");
 const {data:sessionData,error:sessionError}=await supabase.auth.getSession();
 if(sessionError){diag("Erreur getSession",sessionError.message||"erreur sans détail");console.error("ALTEVA auth session:",sessionError);$("#auth").classList.remove("hide");}
 else {
   diag("Résultat getSession",sessionData.session?.user?"session et utilisateur présents":"aucune session");
   await enterTools(sessionData.session?.user||null);
 }
} catch(error) {
 diag("Exception au démarrage",error?.message||String(error));
 console.error("ALTEVA startup:",error);
 $("#auth").classList.remove("hide");
}
supabase.auth.onAuthStateChange((event,session)=>{
 diag("Événement Supabase",event+"; "+(session?.user?"session présente":"session absente"));
 if(session?.user){Promise.resolve().then(()=>enterTools(session.user));}
 else{initializedUserId=null;user=null;$("#app").classList.add("hide");$("#auth").classList.remove("hide");}
});

