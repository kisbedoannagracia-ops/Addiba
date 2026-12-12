import { financeSupabase } from "/Addiba/src/domains/finance/client.js";
const $=id=>document.getElementById(id);
const withTimeout=(promise,message,ms=15000)=>Promise.race([promise,new Promise((_,reject)=>setTimeout(()=>reject(new Error(message)),ms))]);
const fmt=(v,c)=>new Intl.NumberFormat("fr-FR",{maximumFractionDigits:2}).format(v)+" "+c;
const add=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const messages=$("assistantMessages");
let snapshot={accounts:[],entries:[],currency:"XOF",credits:0,debits:0};
function say(role,text){const item=add("article","assistant-message "+role);item.append(add("strong","",role==="user"?"Vous":"ADDIBA IA"),add("p","",text));messages.append(item);messages.scrollTop=messages.scrollHeight;}
function analyze(){
 const rows=snapshot.entries, credits=rows.filter(x=>x.entry_side==="credit").reduce((s,x)=>s+(Number(x.amount)||0),0),debits=rows.filter(x=>x.entry_side==="debit").reduce((s,x)=>s+(Number(x.amount)||0),0);
 snapshot.credits=credits;snapshot.debits=debits;
 $("metricAccounts").textContent=String(snapshot.accounts.length);$("metricEntries").textContent=String(rows.length);
 $("metricCredits").textContent=fmt(credits,snapshot.currency);$("metricDebits").textContent=fmt(debits,snapshot.currency);
 const net=credits-debits;
 $("metricNet").textContent=fmt(net,snapshot.currency);
 const insight=$("assistantInsight");insight.replaceChildren();
 insight.append(add("h2","","Analyse automatique"),add("p","",rows.length?"Sur la période chargée, les entrées comptabilisées totalisent "+fmt(credits,snapshot.currency)+" et les sorties "+fmt(debits,snapshot.currency)+". La variation nette des écritures visibles est de "+fmt(net,snapshot.currency)+".":"Aucune écriture comptabilisée n'est visible pour tes comptes. L'assistant ne fabrique aucun solde ni mouvement."));
 const byDescription=new Map();for(const r of rows){const key=[r.entry_side,r.amount,r.currency_code,String(r.description||"").trim().toLowerCase()].join("|");byDescription.set(key,(byDescription.get(key)||0)+1);}
 const possible=[...byDescription.values()].some(n=>n>1);
 insight.append(add("p","",possible?"Certains libellés et montants se répètent. Vérifie les justificatifs et références avant de conclure à un doublon.":"Aucun doublon évident n'a été détecté dans les écritures chargées. Cela ne remplace pas un contrôle antifraude."));
 insight.append(add("p","assistant-footnote","Analyse informative basée uniquement sur les écritures posted accessibles. Elle ne constitue ni une validation comptable ni un conseil d'investissement."));
}
function answer(question){
 const q=question.toLowerCase(), net=snapshot.credits-snapshot.debits;
 if(/solde|combien|argent|balance/.test(q))return "Les écritures comptabilisées chargées montrent "+fmt(snapshot.credits,snapshot.currency)+" d'entrées et "+fmt(snapshot.debits,snapshot.currency)+" de sorties, soit une variation nette de "+fmt(net,snapshot.currency)+". Ce calcul n'est pas un solde bancaire certifié.";
 if(/dépense|depense|sortie|coût|cout/.test(q))return "Les sorties comptabilisées visibles totalisent "+fmt(snapshot.debits,snapshot.currency)+". Pour analyser une dépense, vérifie son justificatif, sa catégorie, son approbation et son rapprochement.";
 if(/revenu|entrée|entree|encaissement/.test(q))return "Les entrées comptabilisées visibles totalisent "+fmt(snapshot.credits,snapshot.currency)+". Seules les écritures réellement inscrites au registre sont prises en compte.";
 if(/transfert|envoyer|mobile money|banque/.test(q))return "Les transferts ne sont pas exécutés par l'assistant. Un transfert futur devra vérifier le titulaire, l'éligibilité du pays, le bénéficiaire, les frais, les limites et une validation indépendante.";
 if(/facture|taxe|tva/.test(q))return "Tu peux préparer un aperçu de facture dans le module Factures. Le numéro officiel, le taux de taxe et la conformité doivent être validés selon la réglementation du pays avant émission.";
 if(/budget|prévision|prevision|dépasse|depasse/.test(q))return "Pour piloter un budget, compare séparément le prévu, l'engagé et le réel rapproché. N'intègre pas une demande non approuvée ou une dépense non rapprochée dans le réalisé.";
 if(/bénéficiaire|beneficiaire|fraude|sécurité|securite/.test(q))return "Un bénéficiaire doit être vérifié indépendamment. Masque ses coordonnées, contrôle tout changement par un second canal et n'envoie jamais de code de validation à un tiers.";
 if(/rôle|role|propriétaire|administrateur|opérateur|consultation/.test(q))return "Le modèle de droits est : Propriétaire (gouvernance), Administrateur (membres et paramètres autorisés), Opérateur (préparation), Consultation (lecture seule). Les droits effectifs doivent toujours être vérifiés côté serveur.";
 if(/frais|commission|tarif|prix/.test(q))return "Les tarifs définitifs ne sont pas encore publiés comme tarifs actifs. Ils dépendront des pays, devises, partenaires et services effectivement activés.";
 if(/pays|zone|aes|uemoa|cedeao|international|devise/.test(q))return "Le périmètre de conception couvre l'AES, l'UEMOA, la CEDEAO et une extension internationale. Les services ne sont pas encore disponibles partout : l'activation se fera pays par pays selon les partenaires et autorisations.";
 if(/inscription|ouvrir|creation de compte/.test(q))return "Utilise « Créer un compte » et renseigne des informations exactes. Les fonctions financières réelles resteront soumises aux contrôles d'identité et de conformité.";
 if(/mot de passe|connexion|otp|code|securite|fraude/.test(q))return "Protège ton compte avec un mot de passe unique. Ne communique jamais ton mot de passe ni un code OTP, même à une personne se présentant comme un agent ADDIBA.";
 if(/support|aide|contact|reclamation|probleme/.test(q))return "Pour une demande liée à ton compte, consulte le Centre d'aide et les coordonnées officielles. Ne partage ici aucun mot de passe, code OTP ou numéro complet de carte.";
 if(/role|proprietaire|administrateur|operateur|consultation/.test(q))return "Les rôles prévus sont : Propriétaire (gouvernance), Administrateur (membres et paramètres autorisés), Opérateur (préparation) et Consultation (lecture seule). Les droits effectifs doivent être contrôlés côté serveur.";
 if(/ia|intelligence artificielle|assistant/.test(q))return "Cet espace central répond actuellement grâce à une base de connaissances et des analyses automatiques limitées. Il n'est pas encore relié à un modèle d'IA générative et n'envoie aucune donnée financière à un service IA tiers.";
 return "Je peux répondre sur WALLET, PAY, CARDS, BUSINESS, transferts, bénéficiaires, factures, budgets, dépenses, rapports, frais, pays, devises, inscription et sécurité. Reformule ta question ou utilise les questions fréquentes. Ne partage jamais de mot de passe ni de code OTP.";
}
async function start(){
 document.querySelectorAll("[data-question]").forEach(button=>button.addEventListener("click",()=>{const input=$("assistantQuestion");input.value=button.dataset.question;$("assistantForm").requestSubmit();}));
 $("assistantForm").addEventListener("submit",e=>{e.preventDefault();const input=$("assistantQuestion"),q=input.value.trim(),topic=$("assistantCategory")?.value||"Question générale";if(!q)return;say("user",topic+" — "+q);say("assistant",answer(q));input.value="";});
 say("assistant","Bienvenue dans l’espace central ADDIBA FINANCE. Tu peux poser tes questions sur WALLET, PAY, CARDS, BUSINESS, les transferts, bénéficiaires, factures, budgets, dépenses, rapports, comptes, offres, pays et sécurité. Les questions générales sont accessibles sans connexion. Pour consulter des données financières personnelles, connecte-toi : seules les données autorisées de ton compte pourront être chargées. Je ne réalise aucune opération financière.");
 const {data:{user},error}=await withTimeout(financeSupabase.auth.getUser(),"La vérification de session prend trop de temps.");
 if(error||!user){$("assistantAnalysis").hidden=true;return;}
 const {data:accounts,error:ae}=await withTimeout(financeSupabase.from("finance_accounts").select("id,owner_user_id,display_name,currency_code,status").eq("owner_user_id",user.id).eq("status","active").order("created_at",{ascending:false}),"Le chargement des comptes prend trop de temps.");
 if(ae){$("assistantAnalysis").hidden=true;say("assistant","La conversation reste disponible, mais je ne peux pas charger les comptes pour le moment.");return;}
 snapshot.accounts=(accounts||[]).filter(a=>a.owner_user_id===user.id&&a.status==="active");
 const sel=$("assistantAccount"),loadButton=$("assistantLoad");
 if(!snapshot.accounts.length){
  sel.replaceChildren(add("option","","Aucun compte actif autorisé pour le moment"));
  sel.disabled=true;loadButton.disabled=true;
  const insight=$("assistantInsight");insight.replaceChildren(
   add("h2","","Aucun compte à analyser"),
   add("p","","Ton accès client est reconnu, mais aucun compte ADDIBA FINANCE actif n'est encore associé à ton profil. Dépose d'abord une demande d'ouverture et attends sa validation."),
   add("a","assistant-account-link","Ouvrir mon espace et demander un compte")
  );
  insight.querySelector("a").href="/Addiba/pages/finance/espace.html";
  return;
 }
 for(const a of snapshot.accounts){const o=add("option","",a.display_name+" · "+a.currency_code);o.value=a.id;sel.append(o);}
 loadButton.disabled=false;
 loadButton.addEventListener("click",async()=>{const account=snapshot.accounts.find(a=>a.id===sel.value);if(!account){say("assistant","Choisis un compte autorisé.");return;}const {data,error}=await financeSupabase.from("finance_ledger_entries").select("id,entry_side,amount,currency_code,entry_status,description,effective_at").eq("account_id",account.id).eq("entry_status","posted").order("effective_at",{ascending:false}).limit(500);if(error){say("assistant","Je ne peux pas lire ce registre avec les autorisations actuelles.");return;}snapshot.entries=data||[];snapshot.currency=account.currency_code||"XOF";analyze();say("assistant","Analyse terminée à partir de "+snapshot.entries.length+" écritures comptabilisées du compte "+account.display_name+".");});
}
start().catch(err=>{console.error(err);say("assistant","L'assistant ne peut pas charger ton espace. Vérifie ta connexion et tes autorisations.");});
