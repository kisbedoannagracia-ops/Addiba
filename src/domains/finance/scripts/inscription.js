import {financeSupabase} from "/Addiba/src/domains/finance/client.js";
const form=document.getElementById("signup"),msg=document.getElementById("message"),btn=document.getElementById("submit");
const value=id=>document.getElementById(id).value.trim();
form.addEventListener("submit",async e=>{
 e.preventDefault();msg.hidden=true;if(document.getElementById("password").value.length<10){msg.textContent="Le mot de passe doit contenir au moins 10 caractères.";msg.hidden=false;return;}if(document.getElementById("password").value!==document.getElementById("confirmPassword").value){msg.textContent="Les deux mots de passe ne correspondent pas.";msg.hidden=false;return;}btn.disabled=true;btn.textContent="Création…";
 const request={account_type:value("kind"),legal_name:value("name"),country_code:value("country").toUpperCase(),currency_code:value("currency").toUpperCase(),contact_phone:value("phone")||null};
 try{
  if(!/^[A-Z]{2}$/.test(request.country_code)||!/^[A-Z]{3}$/.test(request.currency_code))throw new Error("Vérifie le code pays et le code devise.");
  localStorage.setItem("finance_pending_request",JSON.stringify(request));
  const {data,error}=await financeSupabase.auth.signUp({email:value("email"),password:document.getElementById("password").value,options:{data:{full_name:request.legal_name,finance_account_type:request.account_type,country_code:request.country_code,currency_code:request.currency_code,contact_phone:request.contact_phone}}});
  if(error)throw error;
  if(data.session){location.href="/Addiba/pages/finance/espace.html";return;}
  msg.textContent="Accès créé. Vérifie ton e-mail pour confirmer ton adresse. Tes informations de demande sont aussi associées à ton accès : après confirmation de ton e-mail, connecte-toi pour reprendre ta demande.";msg.hidden=false;
  btn.textContent="Accès créé";
 }catch(err){localStorage.removeItem("finance_pending_request");msg.textContent=err.message||"Inscription impossible. Vérifie les informations.";msg.hidden=false;btn.disabled=false;btn.textContent="Créer mon accès";}
});
