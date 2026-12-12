import {financeSupabase} from "/Addiba/src/domains/finance/client.js";
const form=document.getElementById("resetForm"),msg=document.getElementById("message"),save=document.getElementById("save");
function show(text){msg.textContent=text;msg.hidden=false;}
let ready=false;
function enable(){if(ready)return;ready=true;form.hidden=false;msg.textContent="Lien de récupération confirmé. Choisis un nouveau mot de passe d'au moins 10 caractères.";}
// Une session déjà ouverte ne suffit pas : seule la redirection de récupération
// déclenche l'affichage du formulaire de changement de mot de passe.
financeSupabase.auth.onAuthStateChange((event,session)=>{if(event==="PASSWORD_RECOVERY"&&session)enable();});
const {error}=await financeSupabase.auth.getSession();
if(error)show("Vérification impossible : "+error.message);
else if(!ready)show("Lien de récupération absent, invalide ou expiré. Depuis la connexion, demande un nouveau lien par e-mail.");
form.addEventListener("submit",async e=>{e.preventDefault();if(!ready)return;const password=document.getElementById("password").value,confirm=document.getElementById("confirm").value;if(password.length<10){show("Le mot de passe doit contenir au moins 10 caractères.");return;}if(password!==confirm){show("Les deux mots de passe ne correspondent pas.");return;}save.disabled=true;save.textContent="Enregistrement…";try{const {error}=await financeSupabase.auth.updateUser({password});if(error)throw error;form.hidden=true;show("Mot de passe mis à jour. Tu peux maintenant accéder à ADDIBA FINANCE.");}catch(err){show("Mise à jour impossible : "+(err.message||"le lien peut avoir expiré."));}finally{save.disabled=false;save.textContent="Enregistrer le nouveau mot de passe";}});
