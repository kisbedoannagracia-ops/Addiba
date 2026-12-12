const eye='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>';
const eyeOff='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m3 3 18 18M10.6 10.6a2 2 0 0 0 2.8 2.8"/><path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c6.4 0 10 7 10 7a15 15 0 0 1-3.1 3.9M6.2 6.2C3.5 8 2 12 2 12s3.6 7 10 7a10 10 0 0 0 4-.8"/></svg>';
document.addEventListener("click",event=>{
 const button=event.target.closest(".password-toggle");
 if(!button)return;
 const field=document.getElementById(button.dataset.passwordTarget);
 if(!field)return;
 const visible=field.type==="password";
 field.type=visible?"text":"password";
 button.innerHTML=visible?eyeOff:eye;
 button.setAttribute("aria-pressed",String(visible));
 button.setAttribute("aria-label",visible?"Masquer le mot de passe":"Afficher le mot de passe");
 button.setAttribute("title",visible?"Masquer le mot de passe":"Afficher le mot de passe");
});
