(() => {
const U="https://anvbmvrsvulcikkewzrz.supabase.co",K="sb_publishable_jMVDUGXVl_9m5F0wHTyTmw_oQxNRq9-",S="sb-anvbmvrsvulcikkewzrz-auth-token";
const f=document.getElementById("loginForm"),e=document.getElementById("email"),p=document.getElementById("password"),b=document.getElementById("submit"),m=document.getElementById("message");
const show=t=>{m.textContent=t;m.hidden=false;};
if(!f||!e||!p||!b||!m){console.error("Formulaire FINANCE incomplet");return;}
f.addEventListener("submit",async ev=>{ev.preventDefault();b.disabled=true;b.textContent="Connexion…";m.hidden=true;
try{const r=await fetch(U+"/auth/v1/token?grant_type=password",{method:"POST",headers:{"apikey":K,"Content-Type":"application/json"},body:JSON.stringify({email:e.value.trim(),password:p.value})});const d=await r.json();if(!r.ok)throw new Error(d.msg||d.message||d.error_description||"Adresse e-mail ou mot de passe incorrect.");if(!d.access_token||!d.refresh_token)throw new Error("Session invalide retournée par le serveur.");const session={...d,expires_at:Math.floor(Date.now()/1000)+(d.expires_in||3600),token_type:d.token_type||"bearer"};localStorage.setItem(S,JSON.stringify(session));location.replace("/Addiba/pages/finance/espace.html");}
catch(x){show(x.message||"Connexion impossible. Vérifie ta connexion Internet.");}finally{b.disabled=false;b.textContent="Se connecter";}});
})();