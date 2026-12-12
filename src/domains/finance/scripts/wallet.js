import {financeSupabase} from "/Addiba/src/domains/finance/client.js";
const $=id=>document.getElementById(id);
const statusLabel={pending:"En attente de validation",active:"Actif",restricted:"Restreint",suspended:"Suspendu",closed:"Fermé"};
let selected=null;
const money=(value,currency)=>new Intl.NumberFormat("fr-FR",{minimumFractionDigits:0,maximumFractionDigits:2}).format(Number(value||0))+" "+(currency||"");
function show(s){$("message").textContent=s;$("message").hidden=false;}
function node(tag,cls,text){const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el;}
async function loadHistory(account){
 const root=$("history");root.replaceChildren();
 const {data,error}=await financeSupabase.from("finance_ledger_entries").select("id,entry_side,amount,currency_code,entry_status,description,effective_at,created_at").eq("account_id",account.id).order("created_at",{ascending:false}).limit(30);
 if(error){root.className="empty";root.textContent="Historique indisponible : "+error.message;return;}
 if(!data?.length){root.className="empty";root.textContent="Aucune écriture comptabilisée pour ce compte.";return;}
 const wrap=node("div");wrap.style.overflowX="auto";const table=node("table","ledger");const thead=node("thead"),hr=node("tr");
 ["Date","Libellé","Type","Montant","Statut"].forEach(x=>hr.append(node("th","",x)));thead.append(hr);table.append(thead);
 const body=node("tbody");for(const item of data){const tr=node("tr");const date=new Date(item.effective_at||item.created_at);const amount=(item.entry_side==="debit"?"−":"+")+money(item.amount,item.currency_code);[date.toLocaleDateString("fr-FR"),item.description||"Mouvement financier",item.entry_side==="credit"?"Crédit":"Débit",amount,item.entry_status==="posted"?"Comptabilisé":"En attente"].forEach(x=>tr.append(node("td","",x)));body.append(tr);}table.append(body);wrap.append(table);root.append(wrap);
}
async function choose(account,entries){
 selected=account;
 const posted=(entries||[]).filter(x=>x.account_id===account.id&&x.entry_status==="posted"&&x.currency_code===account.currency_code);
 const balance=posted.reduce((total,x)=>total+(x.entry_side==="credit"?1:-1)*Number(x.amount||0),0);
 $("balance").textContent=money(balance,account.currency_code);
 $("currency").textContent=account.currency_code;
 $("postedCount").textContent=String(posted.length);
 $("balanceNote").textContent=(statusLabel[account.status]||account.status)+" · calculé à partir des écritures comptabilisées dans la devise du compte";
 document.querySelectorAll(".account button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.id===account.id?"true":"false"));
 await loadHistory(account);
}
async function start(){
 const {data:{user},error:authError}=await financeSupabase.auth.getUser();
 if(authError||!user){location.href="/Addiba/pages/finance/connexion.html";return;}
 $("welcome").textContent="Connecté : "+(user.email||"compte ADDIBA FINANCE");
 const {data:accounts,error}=await financeSupabase.from("finance_accounts").select("id,display_name,account_type,country_code,currency_code,status,created_at").order("created_at",{ascending:false});
 if(error){show("Impossible de charger tes comptes : "+error.message);return;}
 $("countAccounts").textContent=String(accounts?.length||0);
 const root=$("accounts");root.replaceChildren();
 if(!accounts?.length){root.append(node("div","empty","Aucun compte financier approuvé n'est encore associé à ton profil. Tu peux suivre ta demande dans Mon espace."));$("balance").textContent="Non disponible";$("balanceNote").textContent="Aucun compte financier actif.";return;}
 const {data:entries,error:entriesError}=await financeSupabase.from("finance_ledger_entries").select("account_id,entry_side,amount,currency_code,entry_status").in("account_id",accounts.map(a=>a.id));
 if(entriesError){show("Les comptes sont chargés, mais le registre financier n'est pas disponible : "+entriesError.message);return;}
 for(const a of accounts){const card=node("article","account");card.append(node("h3", "",a.display_name));card.append(node("p","",a.account_type.replaceAll("_"," ")+" · "+a.country_code+" · "+a.currency_code));card.append(node("p","",statusLabel[a.status]||a.status));const b=node("button","", "Consulter ce compte");b.type="button";b.dataset.id=a.id;b.addEventListener("click",()=>choose(a,entries||[]));card.append(b);root.append(card);}
 await choose(accounts[0],entries||[]);
}
start().catch(e=>show(e.message||"Une erreur est survenue."));
