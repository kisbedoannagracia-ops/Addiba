import { supabase } from "/Addiba/src/core/supabase-client.js?v=20261129fix5";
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
function selectDomain(key,preserveEditing=false){
 if(!domains.some(d=>d.key===key))return;
 if(!preserveEditing)editingRecordId=null;
 active=key;drawDomains();
 const d=current();
 $("#domain-tag").textContent=d.name.toUpperCase();
 $("#tool-title").textContent=({developpement_web:"Studio Web",applications_mobiles:"Atelier mobile",intelligence_artificielle:"Laboratoire IA",cybersecurite:"Audit cybersécurité",transformation_numerique:"Atelier processus",recherche_innovation:"Carnet de recherche"})[key];
 $("#tool-desc").textContent=d.desc;
 renderTool();
 loadRecords().catch(e=>msg("Impossible de charger les travaux : "+e.message,true));
}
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
root.innerHTML='<div class="cols">'+field("Nom du projet","web-title","","Ex. Site vitrine ALTEVA")+'<label>Fichier actif<select id="web-file"></select></label></div><div class="tool-grid"><div class="tool-card"><h3>Éditeur de code</h3><textarea id="web-code" class="code" spellcheck="false" autocapitalize="off" autocomplete="off"></textarea><div class="row"><button class="btn" id="web-preview">Exécuter l&#39;aperçu</button><button class="btn secondary" id="web-check">Vérifier le code</button><button class="btn secondary" id="web-save">Enregistrer le projet</button><button class="btn secondary" id="web-copy">Créer une copie</button><button class="btn secondary" id="web-export">Exporter HTML</button><button class="btn secondary" id="web-add-file">Nouveau fichier</button><button class="btn danger" id="web-remove-file">Supprimer le fichier</button><button class="btn secondary" id="web-export-project">Exporter le projet (JSON)</button><button class="btn secondary" id="web-import-project">Importer un projet (JSON)</button><input id="web-import-file" type="file" accept=".json,application/json" hidden></div></div><div class="tool-card"><h3>Résultats de vérification</h3><div id="web-diagnostics" class="muted" aria-live="polite">Lance une vérification pour examiner le code du projet.</div></div><div class="tool-card"><div class="row" style="justify-content:space-between"><h3>Aperçu du site</h3><label style="margin:0">Format<select id="web-viewport"><option value="100%">Ordinateur</option><option value="768px">Tablette</option><option value="390px">Téléphone</option></select></label></div><div style="overflow:auto;text-align:center;background:#edf2f7;border-radius:9px;padding:8px"><iframe id="web-frame" class="preview" title="Aperçu du site" sandbox="allow-scripts" style="width:100%;max-width:100%;transition:width .2s"></iframe></div></div></div><p class="muted">L’aperçu s’exécute dans un iframe isolé. L’import/export JSON permet de transférer un projet entre appareils. Aucun serveur public n’est déployé par cet outil.</p>';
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
$("#web-viewport").addEventListener("change",e=>{
 const frame=$("#web-frame"),width=e.target.value;
 frame.style.width=width;
 frame.style.maxWidth=width==="100%"?"100%":"none";
});
code.addEventListener("keydown",e=>{
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="s"){
  e.preventDefault();$("#web-save").click();
 }else if((e.ctrlKey||e.metaKey)&&e.key==="Enter"){
  e.preventDefault();$("#web-preview").click();
 }else if(e.key==="Tab"){
  e.preventDefault();
  const start=code.selectionStart,end=code.selectionEnd,value=code.value;
  code.value=value.slice(0,start)+"  "+value.slice(end);
  code.selectionStart=code.selectionEnd=start+2;
 }
});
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
  if(!doc.querySelector("h1"))add("warning","html","Ajoute un titre principal h1 pour structurer la page.");
  if(!doc.querySelector('meta[name="viewport"]'))add("warning","html","Ajoute la balise meta viewport pour adapter la page aux écrans mobiles.");
  doc.querySelectorAll("img").forEach(img=>{if(!img.hasAttribute("alt"))add("warning","html","Une image ne possède pas d’attribut alt.");});
  doc.querySelectorAll("input,select,textarea").forEach(control=>{
   if(control.type==="hidden"||control.type==="submit"||control.type==="button")return;
   const id=control.id;
   const hasLabel=(id&&doc.querySelector('label[for="'+CSS.escape(id)+'"]'))||control.closest("label")||control.getAttribute("aria-label")||control.getAttribute("aria-labelledby");
   if(!hasLabel)add("warning","html","Un champ de formulaire ne possède pas de libellé accessible.");
  });
  doc.querySelectorAll('a[target="_blank"]').forEach(link=>{
   const rel=(link.getAttribute("rel")||"").toLowerCase().split(/\\s+/);
   if(!rel.includes("noopener"))add("warning","html","Un lien target=\"_blank\" devrait inclure rel=\"noopener noreferrer\".");
  });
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
root.innerHTML='<div class="cols">'+field("Nom du prototype","mobile-title","","Ex. Application de réservation")+'<label>Écran sélectionné<select id="mobile-screen-select"><option value="">Nouvel écran</option></select></label></div><div class="tool-grid"><div class="tool-card"><h3>Éditeur d’écran</h3>'+field("Nom de l’écran","screen-name","","Ex. Accueil")+field("Contenu de l’écran","screen-body","","Décris les éléments visibles…",true)+'<div class="row"><button class="btn" id="mobile-add">Ajouter</button><button class="btn secondary" id="mobile-update" disabled>Modifier</button><button class="btn danger" id="mobile-delete" disabled>Supprimer</button></div><div class="row"><button class="btn secondary" id="mobile-up" disabled>Monter</button><button class="btn secondary" id="mobile-down" disabled>Descendre</button></div><div id="screen-list"></div></div><div class="tool-card"><h3>Aperçu du téléphone</h3><div id="screen-preview" class="screen-preview" style="max-width:390px;min-height:390px;margin:auto;background:white"></div><label>Largeur<select id="mobile-preview-size"><option value="320px">Petit téléphone</option><option value="390px" selected>Téléphone standard</option><option value="430px">Grand téléphone</option></select></label><button class="btn secondary" id="mobile-save">Enregistrer le prototype</button></div></div><p class="notice">Prototype interactif dans le navigateur. La génération d’APK Android et d’application iOS n’est pas encore disponible.</p>';
mobileScreens=[];let selected=-1,previewIndex=-1;
const list=$("#screen-list"),picker=$("#mobile-screen-select"),preview=$("#screen-preview");
const showPreview=i=>{
 previewIndex=i;preview.replaceChildren();
 const screen=mobileScreens[i];if(!screen){preview.textContent="Ajoute un écran pour voir ton prototype.";return;}
 const bar=document.createElement("div");bar.textContent=$("#mobile-title").value||"Mon application";bar.style.cssText="background:#101f3c;color:white;padding:12px;font-weight:bold";preview.append(bar);
 const h=document.createElement("h2");h.textContent=screen.name;h.style.cssText="padding:12px 12px 0;color:#101f3c";preview.append(h);
 const p=document.createElement("p");p.textContent=screen.body||"Écran sans contenu";p.style.cssText="padding:0 12px;white-space:pre-wrap;line-height:1.5";preview.append(p);
 mobileScreens.forEach((target,j)=>{if(j===i)return;const nav=button("Ouvrir "+target.name,()=>{selectScreen(j);},"secondary");nav.style.display="block";nav.style.margin="8px 12px";preview.append(nav);});
};
const selectScreen=i=>{
 selected=i;const s=mobileScreens[i];
 $("#screen-name").value=s?.name||"";$("#screen-body").value=s?.body||"";
 $("#mobile-add").disabled=!!s;$("#mobile-update").disabled=!s;$("#mobile-delete").disabled=!s;
 $("#mobile-up").disabled=!s||i===0;$("#mobile-down").disabled=!s||i===mobileScreens.length-1;
 picker.value=s?String(i):"";showPreview(s?i:-1);drawList();
};
const drawList=()=>{
 list.replaceChildren();picker.replaceChildren();
 const none=document.createElement("option");none.value="";none.textContent="Nouvel écran";picker.append(none);
 mobileScreens.forEach((s,i)=>{
  const opt=document.createElement("option");opt.value=String(i);opt.textContent=(i+1)+". "+s.name;picker.append(opt);
  const item=document.createElement("div");item.className="saved";
  const choose=button((i+1)+". "+s.name,()=>selectScreen(i),"secondary");choose.style.marginRight="8px";item.append(choose);
  const up=button("↑",()=>move(i,-1),"secondary");up.disabled=i===0;item.append(up);
  const down=button("↓",()=>move(i,1),"secondary");down.disabled=i===mobileScreens.length-1;item.append(down);
  list.append(item);
 });
};
const move=(i,d)=>{
 const j=i+d;if(j<0||j>=mobileScreens.length)return;
 const temp=mobileScreens[i];mobileScreens[i]=mobileScreens[j];mobileScreens[j]=temp;
 selectScreen(j);msg("Ordre des écrans modifié.");
};
$("#mobile-add").onclick=()=>{
 const name=$("#screen-name").value.trim();if(!name){msg("Donne un nom à l’écran.",true);return;}
 if(mobileScreens.some(s=>s.name.toLowerCase()===name.toLowerCase())){msg("Ce nom d’écran existe déjà.",true);return;}
 mobileScreens.push({name,body:$("#screen-body").value.trim()});selectScreen(mobileScreens.length-1);msg("Écran ajouté.");
};
$("#mobile-update").onclick=()=>{
 if(selected<0)return;const name=$("#screen-name").value.trim();if(!name){msg("Le nom est obligatoire.",true);return;}
 if(mobileScreens.some((s,i)=>i!==selected&&s.name.toLowerCase()===name.toLowerCase())){msg("Ce nom d’écran existe déjà.",true);return;}
 mobileScreens[selected]={name,body:$("#screen-body").value.trim()};selectScreen(selected);msg("Écran modifié.");
};
$("#mobile-delete").onclick=()=>{
 if(selected<0)return;if(!confirm("Supprimer cet écran ?"))return;
 mobileScreens.splice(selected,1);selectScreen(-1);msg("Écran supprimé.");
};
$("#mobile-up").onclick=()=>move(selected,-1);$("#mobile-down").onclick=()=>move(selected,1);
picker.onchange=()=>selectScreen(picker.value===""?-1:Number(picker.value));
$("#mobile-preview-size").onchange=e=>{preview.style.width=e.target.value;preview.style.maxWidth="100%";};
$("#mobile-title").addEventListener("input",()=>{if(previewIndex>=0)showPreview(previewIndex);});
$("#mobile-save").onclick=()=>saveRecord("mobile_prototype",$("#mobile-title").value||"Prototype mobile",{screens:mobileScreens});
window.__altevaLoadMobile=(title,screens)=>{
 $("#mobile-title").value=title||"Prototype mobile";
 mobileScreens=Array.isArray(screens)?screens.map(s=>({name:String(s.name||"Écran"),body:String(s.body||"")})):[];
 drawList();selectScreen(mobileScreens.length?0:-1);
};
drawList();selectScreen(-1);
}
function renderAI(root){
root.innerHTML='<div class="cols">'+field("Nom du cas d’usage","ai-title","","Ex. Assistant de support client")+'<label>Modèle de départ<select id="ai-template"><option value="">Partir de zéro</option><option value="support">Support client</option><option value="marketing">Rédaction marketing</option><option value="analysis">Analyse de données</option><option value="dev">Assistant développeur</option><option value="research">Assistant de recherche</option></select></label></div>'+field("Rôle et instructions","ai-role","","Définis le rôle, les objectifs et les règles…",true)+field("Contexte","ai-context","","Décris le contexte, les utilisateurs et les contraintes…",true)+field("Entrée de test","ai-input","","Exemple de demande ou de données à traiter…",true)+'<div class="tool-card"><h3>Variables dynamiques</h3><p class="muted">Dans les instructions ou le contexte, écris des variables comme {{nom_client}} ou {{langue}}. Elles apparaîtront ci-dessous pour tes essais.</p><div id="ai-variables" class="cols"></div></div><div class="row"><button class="btn" id="ai-build">Assembler le prompt</button><button class="btn secondary" id="ai-test">Tester la qualité</button><button class="btn secondary" id="ai-save">Enregistrer</button><button class="btn secondary" id="ai-version">Créer une version</button></div><label>Prompt final<textarea id="ai-output" readonly></textarea></label><div class="tool-card"><h3>Résultat du contrôle</h3><div id="ai-test-result" class="muted">Assemble ton prompt puis lance le contrôle.</div></div><div class="tool-card"><h3>Versions enregistrées</h3><div id="ai-versions" class="muted">Aucune version locale dans cette session.</div></div><p class="notice">Cet espace prépare, teste et versionne les instructions. Il ne produit pas encore de réponse générée : aucun fournisseur IA n’est connecté. Les tests évaluent la structure du prompt, pas la qualité d’une réponse de modèle.</p>';
const templates={
 support:{title:"Assistant de support client",role:"Tu es un assistant de support client professionnel. Réponds avec empathie, clarté et précision. N’invente jamais une information. Si une donnée manque, pose une question.",context:"Entreprise : {{entreprise}}\nLangue de réponse : {{langue}}\nPolitique : propose une solution adaptée et indique quand une intervention humaine est nécessaire.",input:"Demande du client : {{message_client}}"},
 marketing:{title:"Assistant de rédaction marketing",role:"Tu es un spécialiste de la rédaction marketing. Produis un texte clair, convaincant et adapté au public cible. Évite les promesses non vérifiées.",context:"Marque : {{marque}}\nPublic cible : {{public_cible}}\nTon : {{ton}}",input:"Produit ou service : {{produit}}\nObjectif : {{objectif}}"},
 analysis:{title:"Assistant d’analyse de données",role:"Tu es un analyste rigoureux. Sépare les faits, les hypothèses et les limites. N’invente aucun chiffre et signale les données manquantes.",context:"Organisation : {{organisation}}\nIndicateur principal : {{indicateur}}",input:"Données à analyser : {{donnees}}"},
 dev:{title:"Assistant développeur",role:"Tu es un ingénieur logiciel senior. Propose une solution maintenable, explique les hypothèses et signale les risques de sécurité. N’expose jamais de secrets.",context:"Technologie : {{technologie}}\nEnvironnement : {{environnement}}\nContraintes : {{contraintes}}",input:"Problème ou fonctionnalité : {{besoin}}"},
 research:{title:"Assistant de recherche",role:"Tu es un assistant de recherche méthodique. Distingue observations, interprétations et incertitudes. Ne fabrique ni source ni référence.",context:"Sujet : {{sujet}}\nNiveau : {{niveau}}\nMéthode : {{methode}}",input:"Question de recherche : {{question}}"}
};
let versions=[];
const snapshot=()=>({role:$("#ai-role").value,context:$("#ai-context").value,input:$("#ai-input").value,assembled:$("#ai-output").value,created_at:new Date().toISOString()});
const findVars=()=>{
 const all=$("#ai-role").value+"\n"+$("#ai-context").value+"\n"+$("#ai-input").value;
 return [...new Set([...all.matchAll(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g)].map(m=>m[1]))];
};
const drawVars=()=>{
 const box=$("#ai-variables");box.replaceChildren();
 findVars().forEach(name=>{
  const label=document.createElement("label");label.textContent=name.replace(/_/g," ");
  const input=document.createElement("input");input.dataset.aiVariable=name;input.placeholder="Valeur pour "+name;
  label.append(input);box.append(label);
 });
};
["ai-role","ai-context","ai-input"].forEach(id=>$("#"+id).addEventListener("input",drawVars));
$("#ai-template").onchange=e=>{
 const t=templates[e.target.value];if(!t)return;
 $("#ai-title").value=t.title;$("#ai-role").value=t.role;$("#ai-context").value=t.context;$("#ai-input").value=t.input;
 $("#ai-output").value="";versions=[];drawVars();drawVersions();msg("Modèle chargé. Personnalise les consignes et les variables.");
};
const substitute=text=>{
 const values={};document.querySelectorAll("[data-ai-variable]").forEach(el=>values[el.dataset.aiVariable]=el.value.trim());
 return text.replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g,(match,key)=>values[key]||match);
};
const assemble=()=>{
 const role=substitute($("#ai-role").value.trim()),context=substitute($("#ai-context").value.trim()),input=substitute($("#ai-input").value.trim());
 const final=[role,context?"CONTEXTE :\n"+context:"",input?"ENTRÉE :\n"+input:""].filter(Boolean).join("\n\n");
 $("#ai-output").value=final;return final;
};
$("#ai-build").onclick=()=>{const result=assemble();msg(result?"Prompt assemblé.":"Ajoute des instructions ou un contexte avant de continuer.",!result);};
$("#ai-test").onclick=()=>{
 const result=assemble(),issues=[];
 if($("#ai-role").value.trim().length<20)issues.push("Les instructions sont très courtes : précise le rôle et les règles.");
 if(!$("#ai-context").value.trim())issues.push("Le contexte est vide.");
 if(!$("#ai-input").value.trim())issues.push("Aucune entrée de test n’est définie.");
 if(/\{\{\s*[a-zA-Z0-9_]+\s*\}\}/.test(result))issues.push("Certaines variables n’ont pas encore de valeur.");
 if(result.length>12000)issues.push("Le prompt dépasse 12 000 caractères ; envisage de le simplifier.");
 const box=$("#ai-test-result");box.replaceChildren();
 const summary=document.createElement("p");summary.textContent=issues.length?issues.length+" point(s) à examiner":"Structure de base vérifiée. Aucun problème simple détecté.";box.append(summary);
 issues.forEach(item=>{const p=document.createElement("p");p.textContent="• "+item;box.append(p);});
 msg("Contrôle de structure terminé. Ce test ne remplace pas un essai avec un véritable modèle IA.");
};
const drawVersions=()=>{
 const box=$("#ai-versions");box.replaceChildren();
 if(!versions.length){box.textContent="Aucune version enregistrée dans ce projet.";return;}
 versions.forEach((v,i)=>{
  const row=document.createElement("div");row.className="saved";
  const label=document.createElement("strong");label.textContent="Version "+(i+1)+" · "+new Date(v.created_at).toLocaleString("fr-FR");row.append(label);
  const restore=button("Restaurer",()=>{applySnapshot(v);msg("Version "+(i+1)+" restaurée dans l’éditeur.");},"secondary");row.append(restore);box.append(row);
 });
};
const applySnapshot=v=>{
 $("#ai-role").value=v.role||"";$("#ai-context").value=v.context||"";$("#ai-input").value=v.input||"";$("#ai-output").value=v.assembled||"";drawVars();
};
$("#ai-version").onclick=()=>{
 const snap=snapshot();if(!snap.role.trim()&&!snap.context.trim()&&!snap.input.trim()){msg("Prépare un prompt avant de créer une version.",true);return;}
 versions.push(snap);drawVersions();msg("Version "+versions.length+" créée. Enregistre le cas d’usage pour la conserver dans ton compte.");
};
$("#ai-save").onclick=()=>saveRecord("ai_prompt",$("#ai-title").value||"Cas d’usage IA",{role:$("#ai-role").value,context:$("#ai-context").value,input:$("#ai-input").value,assembled:$("#ai-output").value,versions});
window.__altevaLoadAI=(title,payload)=>{
 $("#ai-title").value=title||"Cas d’usage IA";$("#ai-role").value=payload.role||"";$("#ai-context").value=payload.context||"";$("#ai-input").value=payload.input||"";$("#ai-output").value=payload.assembled||"";
 versions=Array.isArray(payload.versions)?payload.versions:[];drawVars();drawVersions();
};
drawVars();drawVersions();
}
function renderCyber(root){
const checks=[["mfa","Authentification multifacteur activée sur les comptes sensibles"],["unique","Mots de passe uniques et gestionnaire de mots de passe"],["backup","Sauvegardes récentes et restauration testée"],["updates","Systèmes et dépendances maintenus à jour"],["least","Droits d’accès limités au besoin réel"],["secrets","Aucune clé secrète dans le code public ou le navigateur"],["https","HTTPS activé et certificats valides"],["logs","Journaux de sécurité surveillés"],["restore","Procédure de réponse aux incidents connue"],["data","Données sensibles minimisées et protégées"]];
let risks=[];let editingRisk=-1;
root.innerHTML=field("Nom du périmètre audité","cyber-title","","Ex. Application ADDIBA")+'<div class="tool-card"><h3>Autorisation et périmètre</h3><p>Confirme que tu es propriétaire du système ou que tu disposes d’une autorisation écrite pour cet audit.</p><label class="checkrow"><input type="checkbox" id="cyber-authorized"><span>Je confirme être autorisé à auditer ce périmètre.</span></label>'+field("Périmètre et exclusions","cyber-scope","", "Systèmes inclus, environnement, limites…",true)+'</div><div class="tool-card"><h3>Liste de contrôle</h3><p class="muted">Coche uniquement les contrôles réellement vérifiés.</p><div id="cyber-checks"></div><button class="btn secondary" id="cyber-score">Calculer le bilan</button><div id="cyber-result"></div></div><div class="tool-card"><h3>Registre des risques et vulnérabilités</h3><div class="cols">'+field("Titre du constat","risk-title","","Ex. Absence de MFA sur les comptes administrateurs")+'<label>Gravité<select id="risk-severity"><option value="critique">Critique</option><option value="élevée" selected>Élevée</option><option value="moyenne">Moyenne</option><option value="faible">Faible</option><option value="information">Information</option></select></label><label>État<select id="risk-status"><option value="ouvert">Ouvert</option><option value="en_cours">En cours</option><option value="corrigé">Corrigé</option><option value="accepté">Risque accepté</option></select></label></div>'+field("Preuve / observation","risk-evidence","","Fait observé, date, référence ou preuve non sensible…",true)+field("Impact potentiel","risk-impact","","Conséquence possible pour le système ou les utilisateurs…",true)+field("Mesure corrective","risk-action","","Action concrète recommandée…",true)+'<div class="row"><button class="btn" id="risk-add">Ajouter au registre</button><button class="btn secondary" id="risk-cancel" hidden>Annuler la modification</button></div><div id="risk-list"></div></div><div class="tool-card"><h3>Synthèse et rapport</h3>'+field("Constats généraux","cyber-findings","","Résumé des vérifications et éléments importants…",true)+field("Plan d’action prioritaire","cyber-actions","","Responsable, échéance et priorité…",true)+'<textarea id="cyber-report" readonly rows="10" placeholder="Le rapport sera généré ici après calcul."></textarea><div class="row"><button class="btn secondary" id="cyber-report-build">Générer le rapport</button><button class="btn secondary" id="cyber-report-copy">Copier le rapport</button><button class="btn secondary" id="cyber-report-download">Télécharger .txt</button><button class="btn" id="cyber-save">Enregistrer l’audit</button></div></div><p class="notice">Outil de gouvernance et d’audit manuel. Il ne réalise aucun scan réseau, test d’intrusion ou exploitation de vulnérabilité. Ne stocke pas de mots de passe, jetons, données personnelles ni secrets dans les preuves.</p>';
const box=$("#cyber-checks");
checks.forEach(([id,label])=>{const row=document.createElement("label");row.className="checkrow";const input=document.createElement("input");input.type="checkbox";input.dataset.check=id;const span=document.createElement("span");span.textContent=label;row.append(input,span);box.append(row);});
const selected=()=>[...box.querySelectorAll("input:checked")].map(x=>x.dataset.check);
const escapeText=s=>String(s||"").trim();
const drawRisks=()=>{
 const list=$("#risk-list");list.replaceChildren();
 if(!risks.length){list.textContent="Aucun risque enregistré dans cet audit.";return;}
 risks.forEach((r,i)=>{
  const card=document.createElement("div");card.className="saved";
  const title=document.createElement("strong");title.textContent=r.title+" — "+r.severity.toUpperCase();card.append(title);
  const status=document.createElement("p");status.textContent="État : "+r.status.replace("_"," ");card.append(status);
  if(r.impact){const impact=document.createElement("p");impact.textContent="Impact : "+r.impact;card.append(impact);}
  const actions=document.createElement("div");actions.className="row";
  actions.append(button("Modifier",()=>editRisk(i),"secondary"),button("Supprimer",()=>{if(!confirm("Supprimer ce constat du registre ?"))return;risks.splice(i,1);if(editingRisk===i)editingRisk=-1;drawRisks();},"danger"));
  card.append(actions);list.append(card);
 });
};
const clearRisk=()=>{editingRisk=-1;["risk-title","risk-evidence","risk-impact","risk-action"].forEach(id=>$("#"+id).value="");$("#risk-severity").value="élevée";$("#risk-status").value="ouvert";$("#risk-add").textContent="Ajouter au registre";$("#risk-cancel").hidden=true;};
const editRisk=i=>{const r=risks[i];editingRisk=i;$("#risk-title").value=r.title;$("#risk-severity").value=r.severity;$("#risk-status").value=r.status;$("#risk-evidence").value=r.evidence||"";$("#risk-impact").value=r.impact||"";$("#risk-action").value=r.action||"";$("#risk-add").textContent="Enregistrer les modifications";$("#risk-cancel").hidden=false;};
$("#risk-add").onclick=()=>{
 const title=escapeText($("#risk-title").value);if(!title){msg("Donne un titre au constat.",true);return;}
 const item={title,severity:$("#risk-severity").value,status:$("#risk-status").value,evidence:escapeText($("#risk-evidence").value),impact:escapeText($("#risk-impact").value),action:escapeText($("#risk-action").value)};
 if(editingRisk>=0)risks[editingRisk]=item;else risks.push(item);
 clearRisk();drawRisks();msg("Registre des risques mis à jour.");
};
$("#risk-cancel").onclick=clearRisk;
$("#cyber-score").onclick=()=>{
 const n=selected().length,p=Math.round(n/checks.length*100);
 const result=$("#cyber-result");result.replaceChildren();
 const strong=document.createElement("strong");strong.textContent=p+" % — "+n+" contrôles vérifiés sur "+checks.length;result.append(strong);
 const bar=document.createElement("div");bar.className="meter";const fill=document.createElement("span");fill.style.width=p+"%";bar.append(fill);result.append(bar);
 const count=document.createElement("p");count.textContent=risks.length+" constat(s) dans le registre.";result.append(count);
};
const buildReport=()=>{
 const score=Math.round(selected().length/checks.length*100);
 const lines=["RAPPORT D’AUDIT DE SÉCURITÉ — ALTEVA","Périmètre : "+($("#cyber-title").value||"Non renseigné"),"Autorisation confirmée : "+($("#cyber-authorized").checked?"Oui":"Non"),"Périmètre et exclusions : "+$("#cyber-scope").value,"Date : "+new Date().toLocaleString("fr-FR"),"","CONTRÔLES : "+score+" % ("+selected().length+"/"+checks.length+")",...checks.map(([id,label])=>(selected().includes(id)?"[VÉRIFIÉ] ":"[À VÉRIFIER] ")+label),"","REGISTRE DES RISQUES",...risks.map((r,i)=>(i+1)+". "+r.title+" | "+r.severity+" | "+r.status+"\nPreuve : "+r.evidence+"\nImpact : "+r.impact+"\nAction : "+r.action),"","CONSTATS GÉNÉRAUX",$("#cyber-findings").value,"","PLAN D’ACTION",$("#cyber-actions").value,"","Limite : audit manuel. Aucun scan technique n’a été exécuté."];
 $("#cyber-report").value=lines.join("\n");return $("#cyber-report").value;
};
$("#cyber-report-build").onclick=()=>{buildReport();msg("Rapport généré.");};
$("#cyber-report-copy").onclick=async()=>{const report=$("#cyber-report").value||buildReport();try{await navigator.clipboard.writeText(report);msg("Rapport copié.");}catch{msg("Copie automatique indisponible. Sélectionne le texte du rapport pour le copier.",true);}};
$("#cyber-report-download").onclick=()=>{const report=$("#cyber-report").value||buildReport();const blob=new Blob([report],{type:"text/plain;charset=utf-8"});const url=URL.createObjectURL(blob);const link=document.createElement("a");link.href=url;link.download="audit-alteva-"+new Date().toISOString().slice(0,10)+".txt";link.click();URL.revokeObjectURL(url);};
$("#cyber-save").onclick=()=>{
 if(!$("#cyber-authorized").checked){msg("Confirme ton autorisation avant d’enregistrer cet audit.",true);return;}
 saveRecord("security_audit",$("#cyber-title").value||"Audit de sécurité",{authorized:true,scope:$("#cyber-scope").value,checks:selected(),findings:$("#cyber-findings").value,actions:$("#cyber-actions").value,checklist_total:checks.length,risks,report:$("#cyber-report").value});
};
window.__altevaLoadCyber=(title,payload)=>{
 $("#cyber-title").value=title||"Audit de sécurité";$("#cyber-authorized").checked=payload.authorized===true;$("#cyber-scope").value=payload.scope||"";
 $("#cyber-findings").value=payload.findings||"";$("#cyber-actions").value=payload.actions||"";
 (payload.checks||[]).forEach(k=>{const el=box.querySelector('[data-check="'+k+'"]');if(el)el.checked=true;});
 risks=Array.isArray(payload.risks)?payload.risks:[];drawRisks();$("#cyber-report").value=payload.report||"";
};
drawRisks();
}
function renderProcess(root){
root.innerHTML=field("Nom du processus","process-title","","Ex. Traitement des commandes")
+field("Service / responsable","process-owner","","Ex. Service commercial")
+'<div class="cols">'+field("Processus actuel","process-current","","Étapes et difficultés actuelles…",true)+field("Processus cible","process-target","","Parcours numérique souhaité…",true)+'</div>'
+'<div class="tool-card"><h3>Indicateurs de performance (KPI)</h3><p class="muted">Compare une valeur de départ, une valeur actuelle et une cible mesurable.</p><div class="cols"><label>Indicateur<input id="kpi-name" placeholder="Ex. Délai de traitement"></label><label>Unité<input id="kpi-unit" placeholder="heures, %, FCFA"></label><label>Valeur initiale<input id="kpi-start" type="number" step="any"></label><label>Valeur actuelle<input id="kpi-current" type="number" step="any"></label><label>Valeur cible<input id="kpi-target" type="number" step="any"></label></div><button class="btn secondary" id="kpi-add">Ajouter l’indicateur</button><div id="process-kpis"></div></div>'
+'<div class="tool-card"><h3>Plan de transformation</h3><div class="cols"><label>Nouvelle action<input id="step-input" placeholder="Ex. Automatiser les validations"></label><label>Responsable<input id="step-assignee" placeholder="Nom ou fonction"></label><label>Échéance<input id="step-due" type="date"></label><label>Priorité<select id="step-priority"><option value="haute">Haute</option><option value="normale" selected>Normale</option><option value="basse">Basse</option></select></label></div><button class="btn secondary" id="step-add">Ajouter l’action</button><div id="process-steps"></div><div id="process-progress" class="notice"></div></div>'
+'<div class="tool-card"><h3>Risques et synthèse</h3><textarea id="process-risks" rows="3" placeholder="Risques, dépendances, conditions de réussite…"></textarea><div class="row"><button class="btn secondary" id="process-report">Générer le rapport</button><button class="btn secondary" id="process-export">Télécharger le rapport</button><button class="btn" id="process-save">Enregistrer le processus</button></div><textarea id="process-report-text" rows="10" readonly></textarea></div>'
+'<p class="notice">Outil de cartographie et de pilotage métier. Les échéances sont suivies dans cet espace ; aucune notification automatique n’est envoyée.</p>';
let steps=[],kpis=[];
const kpiProgress=k=>{const s=Number(k.start),v=Number(k.current),t=Number(k.target);if(![s,v,t].every(Number.isFinite)||s===t)return 0;return Math.max(0,Math.min(100,Math.round((v-s)/(t-s)*100)));};
const draw=()=>{
 const list=$("#process-steps");list.replaceChildren();
 if(!steps.length)list.textContent="Aucune action définie."; 
 steps.forEach((s,i)=>{const card=document.createElement("div");card.className="saved";const row=document.createElement("div");row.className="row";const check=document.createElement("input");check.type="checkbox";check.checked=!!s.done;check.addEventListener("change",()=>{steps[i].done=check.checked;draw();});const title=document.createElement("strong");title.textContent=s.label;row.append(check,title);card.append(row);const meta=document.createElement("p");meta.textContent="Responsable : "+(s.assignee||"Non attribué")+" · Échéance : "+(s.due||"Non définie")+" · Priorité : "+(s.priority||"normale");card.append(meta);const actions=document.createElement("div");actions.className="row";actions.append(button("Modifier",()=>{const v=prompt("Intitulé de l’action",s.label);if(v!==null&&v.trim()){steps[i].label=v.trim();draw();}},"secondary"));actions.append(button("Monter",()=>{if(i>0){const temp=steps[i-1];steps[i-1]=steps[i];steps[i]=temp;draw();}},"secondary"));actions.append(button("Descendre",()=>{if(i<steps.length-1){const temp=steps[i+1];steps[i+1]=steps[i];steps[i]=temp;draw();}},"secondary"));actions.append(button("Supprimer",()=>{if(confirm("Supprimer cette action ?")){steps.splice(i,1);draw();}},"danger"));card.append(actions);list.append(card);});
 const done=steps.filter(s=>s.done).length;$("#process-progress").textContent=done+" action(s) terminée(s) sur "+steps.length+" · "+(steps.length?Math.round(done/steps.length*100):0)+" %";
 const kp=$("#process-kpis");kp.replaceChildren();if(!kpis.length)kp.textContent="Aucun indicateur ajouté.";kpis.forEach((k,i)=>{const card=document.createElement("div");card.className="saved";const p=document.createElement("p");p.textContent=k.name+" : départ "+k.start+", actuel "+k.current+", cible "+k.target+" "+(k.unit||"")+" · progression "+kpiProgress(k)+" %";card.append(p,button("Supprimer",()=>{kpis.splice(i,1);draw();},"danger"));kp.append(card);});
};
$("#step-add").onclick=()=>{const label=$("#step-input").value.trim();if(!label){msg("Saisis une action.",true);return;}steps.push({label,assignee:$("#step-assignee").value.trim(),due:$("#step-due").value,priority:$("#step-priority").value,done:false});["step-input","step-assignee","step-due"].forEach(id=>$("#"+id).value="");draw();};
$("#kpi-add").onclick=()=>{const name=$("#kpi-name").value.trim(),start=$("#kpi-start").value,current=$("#kpi-current").value,target=$("#kpi-target").value;if(!name||start===""||current===""||target===""){msg("Complète le nom et les trois valeurs du KPI.",true);return;}kpis.push({name,unit:$("#kpi-unit").value.trim(),start:Number(start),current:Number(current),target:Number(target)});["kpi-name","kpi-unit","kpi-start","kpi-current","kpi-target"].forEach(id=>$("#"+id).value="");draw();};
const makeReport=()=>{const done=steps.filter(s=>s.done).length;const lines=["PLAN DE TRANSFORMATION — ALTEVA","Processus : "+$("#process-title").value,"Responsable : "+$("#process-owner").value,"","PROCESSUS ACTUEL",$("#process-current").value,"","PROCESSUS CIBLE",$("#process-target").value,"","INDICATEURS",...kpis.map(k=>k.name+" : "+k.current+" / cible "+k.target+" "+k.unit+" ("+kpiProgress(k)+" %)"),"","ACTIONS : "+done+"/"+steps.length+" terminées",...steps.map((s,i)=>(i+1)+". ["+(s.done?"X":" ")+"] "+s.label+" | "+(s.assignee||"Non attribué")+" | "+(s.due||"Sans échéance")+" | "+(s.priority||"normale")),"","RISQUES ET DÉPENDANCES",$("#process-risks").value,"","Généré le "+new Date().toLocaleString("fr-FR")];$("#process-report-text").value=lines.join("\n");return $("#process-report-text").value;};
$("#process-report").onclick=()=>{makeReport();msg("Rapport généré.");};
$("#process-export").onclick=()=>{const blob=new Blob([makeReport()],{type:"text/plain;charset=utf-8"});const url=URL.createObjectURL(blob),link=document.createElement("a");link.href=url;link.download="alteva-transformation.txt";link.click();URL.revokeObjectURL(url);};
$("#process-save").onclick=()=>saveRecord("process_map",$("#process-title").value||"Processus métier",{owner:$("#process-owner").value,current:$("#process-current").value,target:$("#process-target").value,risks:$("#process-risks").value,steps,kpis});
window.__altevaLoadProcess=(title,payload)=>{$("#process-title").value=title||"Processus métier";$("#process-owner").value=payload.owner||"";$("#process-current").value=payload.current||"";$("#process-target").value=payload.target||"";$("#process-risks").value=payload.risks||"";steps=Array.isArray(payload.steps)?payload.steps.map(s=>typeof s==="string"?{label:s,done:false}:{...s}):[];kpis=Array.isArray(payload.kpis)?payload.kpis:[];draw();};
draw();
}
function renderResearch(root){
root.innerHTML=field("Titre de l’expérience","research-title","","Ex. Évaluer une interface hors ligne")+field("Domaine / mots-clés","research-tags","","Ex. UX, IA, accessibilité, énergie")+field("Question de recherche et hypothèse","research-hypothesis","","Question étudiée et hypothèse à vérifier…",true)+field("Objectifs de l’expérience","research-objectives","","Résultats attendus et critères de réussite…",true)+field("Méthode et protocole","research-method","","Étapes, matériel, conditions, échantillon et variables…",true)+field("Observations et données","research-results","","Observations factuelles, mesures, résultats…",true)+field("Analyse et interprétation","research-analysis","","Interprétation des résultats, limites et biais possibles…",true)+field("Conclusion et prochaine décision","research-conclusion","","Hypothèse validée, rejetée ou à approfondir…",true)+'<div class="tool-card"><h3>Suivi de l’expérience</h3><div class="cols"><label>Statut<select id="research-status"><option value="idee">Idée</option><option value="protocole">Protocole préparé</option><option value="en_cours">En cours</option><option value="terminee">Terminée</option><option value="suspendue">Suspendue</option></select></label><label>Date de début<input id="research-start" type="date"></label><label>Date de fin<input id="research-end" type="date"></label><label>Version du protocole<input id="research-version" value="1.0" maxlength="20"></label></div><label>Références et liens documentaires<textarea id="research-references" rows="3" placeholder="Sources, références, liens ou identifiants de jeux de données…"></textarea></label><label>Notes de reproductibilité<textarea id="research-repro" rows="3" placeholder="Conditions nécessaires pour reproduire l’expérience…"></textarea></label></div><div class="tool-card"><h3>Historique des versions</h3><p class="muted">Crée un instantané des informations de recherche avant une modification importante.</p><button class="btn secondary" id="research-snapshot">Créer un instantané</button><div id="research-history"></div></div><div class="row"><button class="btn secondary" id="research-report">Générer le rapport</button><button class="btn secondary" id="research-export">Télécharger le rapport</button><button class="btn" id="research-save">Enregistrer l’expérience</button></div><textarea id="research-report-text" rows="12" readonly placeholder="Le rapport de recherche apparaîtra ici."></textarea><p class="notice">Carnet de recherche et de traçabilité. Les références et données sont saisies par l’utilisateur ; aucune validation scientifique automatique ni vérification externe des sources n’est effectuée.</p>';
let history=[];
const readPayload=()=>({tags:$("#research-tags").value,hypothesis:$("#research-hypothesis").value,objectives:$("#research-objectives").value,method:$("#research-method").value,results:$("#research-results").value,analysis:$("#research-analysis").value,conclusion:$("#research-conclusion").value,status:$("#research-status").value,start_date:$("#research-start").value,end_date:$("#research-end").value,protocol_version:$("#research-version").value,references:$("#research-references").value,reproducibility:$("#research-repro").value,history});
const fill=(title,p)=>{$("#research-title").value=title||"Expérience";$("#research-tags").value=p.tags||"";$("#research-hypothesis").value=p.hypothesis||"";$("#research-objectives").value=p.objectives||"";$("#research-method").value=p.method||"";$("#research-results").value=p.results||"";$("#research-analysis").value=p.analysis||"";$("#research-conclusion").value=p.conclusion||"";$("#research-status").value=p.status||"idee";$("#research-start").value=p.start_date||"";$("#research-end").value=p.end_date||"";$("#research-version").value=p.protocol_version||"1.0";$("#research-references").value=p.references||"";$("#research-repro").value=p.reproducibility||"";history=Array.isArray(p.history)?p.history:[];drawHistory();};
const drawHistory=()=>{const root=$("#research-history");root.replaceChildren();if(!history.length){root.textContent="Aucun instantané enregistré.";return;}history.forEach((h,i)=>{const card=document.createElement("div");card.className="saved";const title=document.createElement("strong");title.textContent="Version "+(h.version||i+1)+" · "+new Date(h.created_at).toLocaleString("fr-FR");card.append(title);const note=document.createElement("p");note.textContent=h.note||"Instantané du carnet";card.append(note);const actions=document.createElement("div");actions.className="row";actions.append(button("Restaurer cette version",()=>{if(!confirm("Restaurer cet instantané ? Les champs actuels seront remplacés."))return;const snapshot=h.payload||{},savedHistory=history;fill($("#research-title").value,snapshot);history=savedHistory;drawHistory();msg("Instantané restauré. L’historique est conservé ; enregistre pour conserver les champs restaurés.");},"secondary"));actions.append(button("Supprimer",()=>{if(confirm("Supprimer cet instantané ?")){history.splice(i,1);drawHistory();}},"danger"));card.append(actions);root.append(card);});};
const makeReport=()=>{const p=readPayload();const lines=["CARNET DE RECHERCHE & INNOVATION — ALTEVA","Titre : "+($("#research-title").value||"Non renseigné"),"Mots-clés : "+p.tags,"Statut : "+p.status,"Période : "+(p.start_date||"Non définie")+" → "+(p.end_date||"Non définie"),"Version du protocole : "+p.protocol_version,"","QUESTION ET HYPOTHÈSE",p.hypothesis,"","OBJECTIFS",p.objectives,"","MÉTHODE ET PROTOCOLE",p.method,"","OBSERVATIONS ET DONNÉES",p.results,"","ANALYSE",p.analysis,"","CONCLUSION",p.conclusion,"","RÉFÉRENCES",p.references,"","REPRODUCTIBILITÉ",p.reproducibility,"","Instantanés conservés : "+history.length,"Généré le "+new Date().toLocaleString("fr-FR")];$("#research-report-text").value=lines.join("\n");return $("#research-report-text").value;};
$("#research-snapshot").onclick=()=>{const note=prompt("Décris brièvement cette version (ex. protocole initial, après essai pilote) :","Sauvegarde intermédiaire");if(note===null)return;const payload=readPayload();delete payload.history;history.push({version:payload.protocol_version||String(history.length+1),created_at:new Date().toISOString(),note:note.trim(),payload});drawHistory();msg("Instantané ajouté. Enregistre l’expérience pour le conserver dans ton compte.");};
$("#research-report").onclick=()=>{makeReport();msg("Rapport de recherche généré.");};
$("#research-export").onclick=()=>{const blob=new Blob([makeReport()],{type:"text/plain;charset=utf-8"});const url=URL.createObjectURL(blob),link=document.createElement("a");link.href=url;link.download="alteva-recherche.txt";link.click();URL.revokeObjectURL(url);};
$("#research-save").onclick=()=>saveRecord("research_experiment",$("#research-title").value||"Expérience",readPayload());
window.__altevaLoadResearch=(title,payload)=>{fill(title,payload||{});};
drawHistory();
}
const recordTypes={
 developpement_web:"web_project",
 applications_mobiles:"mobile_prototype",
 intelligence_artificielle:"ai_prompt",
 cybersecurite:"security_audit",
 transformation_numerique:"process_map",
 recherche_innovation:"research_experiment"
};
let activeOperation=null;
let loadSequence=0;
async function saveRecord(type,title,payload){
 const domainAtSave=active,ownerAtSave=user?.id,expectedType=recordTypes[domainAtSave];
 if(!ownerAtSave){msg("Connecte-toi pour enregistrer ce travail.",true);return;}
 if(!expectedType||type!==expectedType){msg("Type de travail incompatible avec ce domaine. Aucun enregistrement effectué.",true);return;}
 if(activeOperation){msg("Une opération est déjà en cours. Patiente avant de recommencer.",true);return;}
 const cleanTitle=String(title||"").trim().slice(0,180);
 if(!cleanTitle){msg("Donne un titre à ce travail avant de l'enregistrer.",true);return;}
 let payloadSize;
 try{payloadSize=new Blob([JSON.stringify(payload??{})]).size;}catch{msg("Ces données ne peuvent pas être préparées pour la sauvegarde.",true);return;}
 if(payloadSize>1200000){msg("Ce travail dépasse la limite de sauvegarde de 1,2 Mo. Réduis les données ou les pièces jointes.",true);return;}
 const operationId=Symbol("alteva-save");activeOperation=operationId;
 const buttons=[...$("#tool-area").querySelectorAll("button")],priorStates=buttons.map(b=>b.disabled);
 buttons.forEach(b=>b.disabled=true);
 const recordIdAtSave=editingRecordId;
 try{
  const row={owner_id:ownerAtSave,domain_key:domainAtSave,record_type:type,title:cleanTitle,payload:payload??{},status:"brouillon",updated_at:new Date().toISOString()};
  let result;
  if(recordIdAtSave){
   result=await supabase.from("alteva_tool_records").update(row).eq("id",recordIdAtSave)
    .eq("owner_id",ownerAtSave).eq("domain_key",domainAtSave).select("id").single();
  }else result=await supabase.from("alteva_tool_records").insert(row).select("id").single();
  if(result.error)throw result.error;
  if(!result.data?.id)throw new Error("Aucun enregistrement confirmé par la base de données.");
  if(user?.id===ownerAtSave&&active===domainAtSave){
   editingRecordId=result.data.id;
   msg("Travail enregistré dans le domaine "+domains.find(d=>d.key===domainAtSave).name+".");
   await loadRecords();
  }else diag("Sauvegarde terminée après changement d’espace",domainAtSave);
 }catch(error){
  if(user?.id===ownerAtSave&&active===domainAtSave)msg("Enregistrement impossible : "+(error?.message||"erreur inconnue"),true);
  else console.error("ALTEVA save:",error);
 }finally{
  if(activeOperation===operationId)activeOperation=null;
  buttons.forEach((b,i)=>{if(b.isConnected)b.disabled=priorStates[i];});
 }
}
async function loadRecords(){
 const ownerAtLoad=user?.id,domainAtLoad=active;
 if(!ownerAtLoad)return;
 const sequence=++loadSequence;
 const {data,error}=await supabase.from("alteva_tool_records")
  .select("id,domain_key,record_type,title,payload,status,created_at,updated_at")
  .eq("owner_id",ownerAtLoad).eq("domain_key",domainAtLoad).order("updated_at",{ascending:false});
 if(error)throw error;
 if(sequence!==loadSequence||user?.id!==ownerAtLoad||active!==domainAtLoad)return;
 records=(data||[]).filter(r=>r.domain_key===domainAtLoad&&r.record_type===recordTypes[domainAtLoad]);
 const root=$("#saved-list");root.replaceChildren();
 $("#saved-count").textContent=records.length+" élément(s)";
 if(!records.length){root.textContent="Aucun travail enregistré dans ce laboratoire.";return;}
 records.forEach(r=>{
  const card=document.createElement("div");card.className="saved";
  const title=document.createElement("strong");title.textContent=r.title;
  const meta=document.createElement("small");meta.textContent=r.record_type+" · Modifié le "+new Date(r.updated_at||r.created_at).toLocaleString("fr-FR");
  const actions=document.createElement("div");actions.className="row";
  actions.append(button("Ouvrir / modifier",()=>openSavedRecord(r),"secondary"),
   button("Voir les données",()=>{const pre=document.createElement("pre");pre.textContent=JSON.stringify(r.payload,null,2);card.append(pre);},"secondary"),
   button("Supprimer",()=>deleteRecord(r),"danger"));
  card.append(title,meta,actions);root.append(card);
 });
}
async function deleteRecord(record){
 if(!user||record.domain_key!==active||record.record_type!==recordTypes[active]){
  msg("Ce travail ne correspond pas au compte ou au domaine actif.",true);return;
 }
 if(activeOperation){msg("Une opération est déjà en cours. Patiente avant de recommencer.",true);return;}
 if(!confirm("Supprimer définitivement ce travail ?"))return;
 const operationId=Symbol("alteva-delete");activeOperation=operationId;
 try{
  const {data,error}=await supabase.from("alteva_tool_records").delete()
   .eq("id",record.id).eq("owner_id",user.id).eq("domain_key",active).select("id").maybeSingle();
  if(error)throw error;
  if(!data?.id)throw new Error("Aucun enregistrement supprimé. Vérifie tes droits ou actualise la liste.");
  if(editingRecordId===record.id)editingRecordId=null;
  msg("Travail supprimé.");await loadRecords();
 }catch(error){msg("Suppression impossible : "+(error?.message||"erreur inconnue"),true);}
 finally{if(activeOperation===operationId)activeOperation=null;}
}
function openSavedRecord(r){
 if(!domains.some(d=>d.key===r.domain_key)){msg("Ce travail ne correspond à aucun domaine ALTEVA connu.",true);return;}
 if(r.domain_key!==active)selectDomain(r.domain_key,true);
 editingRecordId=r.id;const p=r.payload||{};
 if(r.record_type==="web_project"&&p.files){window.__altevaWebFiles=p.files;renderTool();$("#web-title").value=r.title;msg("Projet chargé. Modifie les fichiers puis enregistre.");}
 else if(r.record_type==="mobile_prototype"){window.__altevaLoadMobile?.(r.title,p.screens);msg("Prototype chargé.");}
 else if(r.record_type==="ai_prompt"){window.__altevaLoadAI?.(r.title,p);msg("Cas d’usage IA chargé.");}
 else if(r.record_type==="security_audit"){window.__altevaLoadCyber?.(r.title,p);msg("Audit chargé.");}
 else if(r.record_type==="process_map"){window.__altevaLoadProcess?.(r.title,p);msg("Processus chargé avec ses actions et indicateurs.");}
 else if(r.record_type==="research_experiment"){window.__altevaLoadResearch?.(r.title,p);msg("Expérience chargée avec son historique.");}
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
 const selectedDomain=domains.find(d=>d.key===wanted);
 if(selectedDomain){
   document.body.classList.add("single-domain");
   const titles={developpement_web:"Studio Web",applications_mobiles:"Atelier mobile",intelligence_artificielle:"Laboratoire IA",cybersecurite:"Audit cybersécurité",transformation_numerique:"Atelier processus",recherche_innovation:"Carnet de recherche"};
   $("#workspace-heading").textContent=titles[selectedDomain.key];
   $("#workspace-intro").textContent=selectedDomain.desc+" Cet espace est réservé à ce domaine ; tes travaux y sont conservés séparément.";
   diag("Espace indépendant",selectedDomain.key);
   selectDomain(selectedDomain.key);
 }else{
   document.body.classList.remove("single-domain");
   $("#workspace-heading").textContent="Les outils ALTEVA";
   $("#workspace-intro").textContent="Choisis un laboratoire pour travailler dans son espace dédié.";
   selectDomain(domains[0].key);
 }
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

