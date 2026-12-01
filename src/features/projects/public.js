import { supabase } from "../../lib/supabase-client.js";
const state=document.querySelector("#projects-state");
const grid=document.querySelector("#projects-grid");
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const date=v=>v?new Date(v+"T00:00:00").toLocaleDateString("fr-FR"):"";
const statusLabel=v=>({"en_preparation":"En préparation","en_cours":"En cours","termine":"Terminé","terminé":"Terminé","suspendu":"Suspendu"}[String(v||"").toLowerCase()]||String(v||"Statut à préciser").replaceAll("_"," "));
try{
 const {data,error}=await supabase.from("projets").select("nom,description,statut,date_debut,date_fin,progression,marques(nom)").eq("est_public",true).order("created_at",{ascending:false});
 if(error)throw error;
 if(!data?.length){state.textContent="Aucun projet n'a encore été publié. Revenez bientôt pour découvrir les prochaines initiatives."; }
 else{
  state.remove();
  grid.innerHTML=data.map(p=>{
   const progress=Number.isFinite(Number(p.progression))?Math.max(0,Math.min(100,Number(p.progression))):null;
   const dates=[date(p.date_debut),date(p.date_fin)].filter(Boolean).join(" – ");
   return '<article class="project"><div class="project-top"><span class="tag">'+esc(statusLabel(p.statut))+'</span><span class="brand-name">'+esc(p.marques?.nom||"Groupe ADDIBA")+'</span></div><h3>'+esc(p.nom)+'</h3><p>'+esc(p.description||"Présentation prochainement disponible.")+'</p>'+(progress===null?"":'<div class="progress-label"><span>Progression communiquée</span><strong>'+progress+' %</strong></div><div class="progress-track" role="progressbar" aria-label="Progression du projet" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+progress+'"><span style="width:'+progress+'%"></span></div>')+(dates?'<div class="meta">'+esc(dates)+'</div>':"")+'</article>';
  }).join("");
 }
}catch(error){console.error("ADDIBA projects:",error);state.textContent="Les projets ne peuvent pas être chargés pour le moment. Merci de réessayer ultérieurement.";}
