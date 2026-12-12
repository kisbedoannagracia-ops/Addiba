document.addEventListener("click",event=>{
 const button=event.target.closest(".password-toggle");
 if(!button)return;
 const field=document.getElementById(button.dataset.passwordTarget);
 if(!field)return;
 const visible=field.type==="password";
 field.type=visible?"text":"password";
 button.textContent=visible?"Masquer":"Afficher";
 button.setAttribute("aria-pressed",String(visible));
 button.setAttribute("aria-label",visible?"Masquer le mot de passe":"Afficher le mot de passe");
});
