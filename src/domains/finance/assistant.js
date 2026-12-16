import { financeSupabase } from "/Addiba/src/domains/finance/client.js";
const $=id=>document.getElementById(id);
const fmt=(v,c)=>new Intl.NumberFormat("fr-FR",{maximumFractionDigits:2}).format(v)+" "+c;
const add=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const messages=$("assistantMessages");
let snapshot={accounts:[],entries:[],currency:"XOF",credits:0,debits:0};
function say(role,text){const item=add("article","assistant-message "+role);item.append(add("strong","",role==="user"?"Vous":"ADDIBA IA"),add("p","",text));messages.append(item);messages.scrollTop=messages.scrollHeight;return item;}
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
let authenticated = false;
const chatHistory = [];
function showLoginPrompt(){
 const p=say("assistant","Connecte-toi à ton compte ADDIBA FINANCE pour utiliser l'assistant IA.");
 const link=add("a","assistant-login-link","Ouvrir la connexion ADDIBA FINANCE");
 link.href="/Addiba/pages/finance/index.html";
 p.append(link);
}
async function askAI(question){
 const previous=chatHistory.slice(-6);
 const {data,error}=await financeSupabase.functions.invoke("addiba-finance-ai-assistant",{
  body:{message:question,history:previous}
 });
 if(error||!data||typeof data.answer!=="string"||!data.answer.trim()){
  const message=typeof data?.error==="string"?data.error:"Le service IA est momentanément indisponible. Vérifie la connexion et réessaie.";
  say("assistant",message);
  return;
 }
 say("assistant",data.answer.trim());
 chatHistory.push({role:"user",content:question},{role:"assistant",content:data.answer.trim()});
 if(chatHistory.length>12)chatHistory.splice(0,chatHistory.length-12);
}
async function start(){
 document.querySelectorAll("[data-question]").forEach(button=>button.addEventListener("click",()=>{const input=$("assistantQuestion");input.value=button.dataset.question;$("assistantForm").requestSubmit();}));
 $("assistantForm").addEventListener("submit",async e=>{e.preventDefault();const input=$("assistantQuestion"),button=$("assistantForm").querySelector("button"),q=input.value.trim();if(!q)return;say("user",q);input.value="";if(!authenticated){showLoginPrompt();return;}button.disabled=true;button.textContent="Réponse…";const waiting=say("assistant","…");try{await askAI(q);}catch(err){console.error(err);say("assistant","Impossible de joindre le service IA. Réessaie dans quelques instants.");}finally{waiting.remove();button.disabled=false;button.textContent="Envoyer";}});
 say("assistant","Bienvenue dans l’assistant IA ADDIBA FINANCE. Connecte-toi pour poser tes questions. Les analyses de tes écritures restent séparées : les données financières de ton espace ne sont pas envoyées au modèle IA. Je ne réalise aucune opération financière.");
 const {data:{user},error}=await financeSupabase.auth.getUser();
 if(error||!user){authenticated=false;$("assistantAnalysis").hidden=true;return;}
 authenticated=true;
 const {data:accounts,error:ae}=await financeSupabase.from("finance_accounts").select("id,owner_user_id,display_name,currency_code,status").order("created_at",{ascending:false});
 if(ae){$("assistantAnalysis").hidden=true;say("assistant","La conversation reste disponible, mais je ne peux pas charger les comptes pour le moment.");return;}
 snapshot.accounts=accounts||[];
 const sel=$("assistantAccount");for(const a of snapshot.accounts){const o=add("option","",a.display_name+" · "+a.currency_code+" · "+a.status);o.value=a.id;sel.append(o);}
 $("assistantLoad").addEventListener("click",async()=>{const account=snapshot.accounts.find(a=>a.id===sel.value);if(!account){say("assistant","Choisis un compte autorisé.");return;}const {data,error}=await financeSupabase.from("finance_ledger_entries").select("id,entry_side,amount,currency_code,entry_status,description,effective_at").eq("account_id",account.id).eq("entry_status","posted").order("effective_at",{ascending:false}).limit(500);if(error){say("assistant","Je ne peux pas lire ce registre avec les autorisations actuelles.");return;}snapshot.entries=data||[];snapshot.currency=account.currency_code||"XOF";analyze();say("assistant","Analyse terminée à partir de "+snapshot.entries.length+" écritures comptabilisées du compte "+account.display_name+".");});
}
start().catch(err=>{console.error(err);say("assistant","L'assistant ne peut pas charger ton espace. Vérifie ta connexion et tes autorisations.");});
