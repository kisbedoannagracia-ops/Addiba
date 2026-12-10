import { supabase } from "/Addiba/src/core/supabase-client.js";

const list = document.getElementById("list");
const info = document.getElementById("info");
const refresh = document.getElementById("refresh");

function showError(text){
  info.textContent = text;
  info.className = "info error";
}

function dateFr(value){
  if(!value) return "Date inconnue";

  return new Date(value).toLocaleString("fr-FR",{
    dateStyle:"long",
    timeStyle:"short"
  });
}

function escapeHtml(value){
  return String(value ?? "").replace(/[&<>"']/g, function(c){
    return {
      "&":"&amp;",
      "<":"&lt;",
      ">":"&gt;",
      '"':"&quot;",
      "'":"&#039;"
    }[c];
  });
}

async function loadMessages(){

  refresh.disabled = true;
  refresh.textContent = "Chargement...";
  info.className = "info";

  list.innerHTML =
    '<div class="empty">Chargement des messages...</div>';

  try{

    const {
      data:{session},
      error:sessionError
    } = await supabase.auth.getSession();

    if(sessionError) throw sessionError;

    if(!session){
      window.location.href = "/Addiba/pages/auth/connexion.html";
      return;
    }

    const {
      data:profile,
      error:profileError
    } = await supabase
      .from("profils")
      .select("role")
      .eq("id",session.user.id)
      .maybeSingle();

    if(profileError) throw profileError;

    if(!profile || profile.role !== "fondateur"){
      await supabase.auth.signOut();
      window.location.href = "/Addiba/pages/auth/connexion.html";
      return;
    }

    const {
      data:messages,
      error
    } = await supabase
      .from("contact_messages")
      .select("id, nom, email, sujet, message, statut, created_at")
      .order("created_at",{ascending:false});

    if(error) throw error;

    const rows = messages || [];

    document.getElementById("total").textContent =
      rows.length;

    document.getElementById("newCount").textContent =
      rows.filter(function(item){
        return item.statut === "nouveau";
      }).length;

    if(rows.length === 0){
      list.innerHTML =
        '<div class="empty">Aucun message reçu pour le moment.</div>';
      return;
    }

    list.innerHTML = rows.map(function(item){

      const email = String(item.email || "");

      const mailto =
        "mailto:" + encodeURIComponent(email) +
        "?subject=" +
        encodeURIComponent("Réponse à votre message - ADDIBA");

      return `
        <article class="card">

          <div class="cardhead">
            <div>
              <h2>${escapeHtml(item.nom)}</h2>

              <div class="meta">
                Reçu le ${escapeHtml(dateFr(item.created_at))}
              </div>

              <div class="email">
                ${escapeHtml(email)}
              </div>
            </div>

            <span class="subject">
              ${escapeHtml(item.sujet)}
            </span>
          </div>

          <div class="message">
            ${escapeHtml(item.message)}
          </div>

          <a class="reply" href="${mailto}">
            Répondre par e-mail
          </a>

        </article>
      `;

    }).join("");

  }catch(error){

    console.error(error);

    showError(
      "Impossible de charger les messages. Vérifie ta connexion et les autorisations Supabase. Détail : " +
      (error.message || "Erreur inconnue")
    );

    list.innerHTML = "";

  }finally{

    refresh.disabled = false;
    refresh.textContent = "Actualiser";

  }
}

refresh.addEventListener("click",loadMessages);

loadMessages();
