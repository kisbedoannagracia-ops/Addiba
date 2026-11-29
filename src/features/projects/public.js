import { supabase } from "../../lib/supabase-client.js";
const state=document.querySelector("#projects-state");
const grid=document.querySelector("#projects-grid");
const esc=v=>String(v??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const d=v=>v?new Date(v+"T00:00:00").toLocaleDateString("fr-FR"):"";
// Schéma réel du projet Supabase ADDIBA : projets.est_public.
const {data,error}=await supabase.from("projets").select("nom,description,statut,date_debut,date_fin,marques(nom)").eq("est_public",true).order("created_at",{ascending:false});
if(error){console.error(error);state.textContent="Les projets ne peuvent pas être chargés pour le moment.";}
else if(!data.length){state.textContent="Aucun projet n'a encore été publié. Revenez bientôt.";}
else{state.remove();grid.innerHTML=data.map(p=>'<article class="project"><span class="tag">'+esc(String(p.statut||"").replaceAll("_"," "))+'</span><h2>'+esc(p.nom)+'</h2><p>'+esc(p.description||"Présentation prochainement disponible.")+'</p><div class="meta">'+esc(p.marques?.nom||"Groupe ADDIBA")+(p.date_debut?" · "+d(p.date_debut):"")+(p.date_fin?" – "+d(p.date_fin):"")+'</div></article>').join("");}
