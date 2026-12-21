import { supabase } from "/Addiba/src/core/supabase-client.js";
const $ = (id) => document.getElementById(id);
const notice = $("profile-notice");
let currentUser = null;
let currentProfile = null;
const showNotice = (message, type = "error") => { notice.textContent = message; notice.className = "profile-notice show " + type; };
const roleNames = {fondateur:"Fondatrice / Fondateur",administrateur:"Administrateur",proprietaire:"Propriétaire",operateur:"Opérateur",consultation:"Consultation",membre:"Membre ADDIBA"};
const initials = (name) => (String(name || "ADDIBA").trim().split(/\s+/).slice(0,2).map(x=>x[0]||"").join("").toUpperCase() || "A");
function renderAvatar(name, url) {
  const avatar = $("avatar-initials"); avatar.textContent = initials(name);
  avatar.style.backgroundImage = url ? 'url("' + String(url).replace(/["\\]/g,"") + '")' : "";
}
async function loadProfile() {
  const {data:{user},error:userError}=await supabase.auth.getUser();
  if(userError) throw userError;
  if(!user){ showNotice("Session ADDIBA non détectée dans ce navigateur. La page reste accessible ; vérifiez la connexion si vous souhaitez modifier vos informations."); $("display-name").textContent="Espace personnel ADDIBA"; $("account-status").textContent="Session à vérifier"; return; }
  currentUser=user;
  const {data:profile,error:profileError}=await supabase.from("profils").select("id,nom_complet,role").eq("id",user.id).maybeSingle();
  if(profileError) throw profileError;
  if(!profile) throw new Error("Votre profil ADDIBA n'est pas encore initialisé. Contactez l'administration.");
  currentProfile=profile;
  const meta=user.user_metadata||{};
  const name=profile.nom_complet||meta.nomResponsable||user.email||"Membre ADDIBA";
  $("display-name").textContent=name; $("display-email").textContent=user.email||"";
  $("role-chip").textContent=roleNames[profile.role]||"Membre ADDIBA";
  $("account-status").textContent=user.email_confirmed_at?"Compte confirmé":"E-mail à confirmer";
  $("full-name").value=profile.nom_complet||"";
  $("email").value=user.email||"";
  $("phone").value=meta.telephone||"";
  $("country").value=meta.pays||"";
  $("sector").value=meta.secteur||"";
  $("bio").value=meta.presentation||"";
  $("avatar-url").value=meta.avatar_url||"";
  renderAvatar(name,meta.avatar_url);
  await loadMemberships(user.id);
}
async function loadMemberships(userId){
  const target=$("membership-summary");
  try{
    const {data:rows,error}=await supabase.from("membres_entreprises").select("entreprise_id,role,statut").eq("utilisateur_id",userId).limit(50);
    if(error) throw error;
    const active=(rows||[]).filter(x=>x.statut==="actif");
    if(!active.length){target.textContent="Aucune affiliation professionnelle active n’est associée à ce compte pour le moment.";return;}
    const ids=[...new Set(active.map(x=>x.entreprise_id))];
    const {data:companies,error:companyError}=await supabase.from("entreprises").select("id,nom,statut").in("id",ids);
    if(companyError) throw companyError;
    const names=(companies||[]).map(x=>x.nom+(x.statut==="approuvee"?" · approuvée":" · "+x.statut));
    target.textContent=names.join(" — ")||"Aucune entreprise active trouvée.";
  }catch(error){console.warn("Affiliations indisponibles",error);target.textContent="Les affiliations ne peuvent pas être chargées pour le moment.";}
}
$("profile-form").addEventListener("submit",async(event)=>{
  event.preventDefault();const button=event.currentTarget.querySelector("button[type=submit]");button.disabled=true;button.textContent="Enregistrement…";
  try{
    const fullName=$("full-name").value.trim();if(!fullName)throw new Error("Veuillez indiquer votre nom complet.");
    const meta={...(currentUser.user_metadata||{}),telephone:$("phone").value.trim(),pays:$("country").value.trim(),secteur:$("sector").value.trim(),presentation:$("bio").value.trim(),avatar_url:$("avatar-url").value.trim()};
    const {error:authError}=await supabase.auth.updateUser({data:meta});if(authError)throw authError;
    const {error:profileError}=await supabase.from("profils").update({nom_complet:fullName}).eq("id",currentUser.id);
    if(profileError)throw new Error("Les informations complémentaires ont été enregistrées, mais le nom officiel n’a pas pu être mis à jour. Vérifiez les autorisations du profil.");
    currentUser={...currentUser,user_metadata:meta};currentProfile={...currentProfile,nom_complet:fullName};
    $("display-name").textContent=fullName;renderAvatar(fullName,meta.avatar_url);showNotice("Votre profil a été mis à jour.", "success");
  }catch(error){console.error(error);showNotice(error.message||"Impossible d’enregistrer le profil. Réessayez.");}
  finally{button.disabled=false;button.textContent="Enregistrer les modifications";}
});
$("password-form").addEventListener("submit",async(event)=>{
  event.preventDefault();const button=event.currentTarget.querySelector("button[type=submit]");const password=$("new-password").value;const confirm=$("confirm-password").value;
  if(password.length<8){showNotice("Le nouveau mot de passe doit contenir au moins 8 caractères.");return;}
  if(password!==confirm){showNotice("Les deux mots de passe ne correspondent pas.");return;}
  button.disabled=true;button.textContent="Mise à jour…";
  try{const {error}=await supabase.auth.updateUser({password});if(error)throw error;$("password-form").reset();showNotice("Votre mot de passe a été mis à jour.", "success");}
  catch(error){console.error(error);showNotice(error.message||"La mise à jour du mot de passe a échoué.");}
  finally{button.disabled=false;button.textContent="Mettre à jour le mot de passe";}
});
$("logout-button").addEventListener("click",async()=>{const button=$("logout-button");button.disabled=true;button.textContent="Déconnexion…";try{const {error}=await supabase.auth.signOut();if(error)throw error;location.href="./connexion.html";}catch(error){showNotice("La déconnexion a échoué. Réessayez.");button.disabled=false;button.textContent="Se déconnecter";}});
try{await loadProfile();}catch(error){console.error("Chargement du profil ADDIBA impossible",error);showNotice(error.message||"Impossible de charger votre profil. Reconnectez-vous.");}

// Afficher ou masquer les champs de mot de passe, sans modifier leur valeur.
document.querySelectorAll("[data-password-target]").forEach((toggle)=>{
  toggle.addEventListener("click",()=>{
    const field=document.getElementById(toggle.dataset.passwordTarget);
    if(!field) return;
    const visible=field.type==="password";
    field.type=visible?"text":"password";
    toggle.textContent=visible?"Masquer":"Afficher";
    toggle.setAttribute("aria-label",visible?"Masquer le mot de passe":"Afficher le mot de passe");
    toggle.setAttribute("aria-pressed",String(visible));
  });
});
