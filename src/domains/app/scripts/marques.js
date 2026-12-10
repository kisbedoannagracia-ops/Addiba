import { supabase } from "/Addiba/src/core/supabase-client.js";

  const form = document.getElementById("brand-form");
  const message = document.getElementById("message");
  const list = document.getElementById("brand-list");
  const saveButton = document.getElementById("save-button");
  const cancelButton = document.getElementById("cancel-button");

  let editingId = null;

  function showMessage(text, success = false) {
    message.textContent = text;
    message.style.color = success ? "#16875d" : "#c0392b";
  }

  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[char]);
  }

  async function checkFounder() {
    const { data, error } = await supabase.auth.getUser();

    if (error || !data.user) {
      window.location.href = "/Addiba/pages/auth/connexion.html";
      return false;
    }

    const { data: profile, error: profileError } = await supabase
      .from("profils")
      .select("role")
      .eq("id", data.user.id)
      .single();

    if (profileError || profile?.role !== "fondateur") {
      await supabase.auth.signOut();
      window.location.href = "/Addiba/pages/auth/connexion.html";
      return false;
    }

    return true;
  }

  async function loadBrands() {
    list.textContent = "Chargement...";

    const { data, error } = await supabase
      .from("marques")
      .select("*")
      .order("id");

    if (error) {
      list.textContent = "Erreur : impossible de charger les marques.";
      return;
    }

    if (!data || data.length === 0) {
      list.textContent = "Aucune marque enregistrée.";
      return;
    }

    list.innerHTML = data.map(brand => `
      <article class="brand">
        <h3>${escapeHTML(brand.nom)}</h3>
        <p>${escapeHTML(brand.description || "Aucune description")}</p>
        <p>
          Statut :
          <span class="status">${escapeHTML(brand.statut)}</span>
        </p>
        <div class="actions">
          <button type="button" data-edit="${brand.id}">Modifier</button>
          <button type="button" class="delete" data-delete="${brand.id}">
            Supprimer
          </button>
        </div>
      </article>
    `).join("");
  }

  function resetForm() {
    form.reset();
    editingId = null;
    document.getElementById("form-title").textContent = "Ajouter une marque";
    saveButton.textContent = "Enregistrer la marque";
    cancelButton.hidden = true;
  }

  form.addEventListener("submit", async event => {
    event.preventDefault();

    saveButton.disabled = true;

    const brand = {
      nom: document.getElementById("name").value.trim().toUpperCase(),
      description: document.getElementById("description").value.trim(),
      statut: document.getElementById("status").value
    };

    try {
      let result;

      if (editingId !== null) {
        result = await supabase
          .from("marques")
          .update(brand)
          .eq("id", editingId);
      } else {
        result = await supabase
          .from("marques")
          .insert(brand);
      }

      if (result.error) throw result.error;

      showMessage("Marque enregistrée avec succès.", true);
      resetForm();
      await loadBrands();

    } catch (error) {
      showMessage("Erreur : " + error.message);
    } finally {
      saveButton.disabled = false;
    }
  });

  list.addEventListener("click", async event => {

    const editId = event.target.dataset.edit;
    const deleteId = event.target.dataset.delete;

    if (editId) {
      const { data, error } = await supabase
        .from("marques")
        .select("*")
        .eq("id", editId)
        .single();

      if (error || !data) {
        showMessage("Impossible de récupérer cette marque.");
        return;
      }

      editingId = data.id;
      document.getElementById("name").value = data.nom;
      document.getElementById("description").value = data.description || "";
      document.getElementById("status").value = data.statut;

      document.getElementById("form-title").textContent = "Modifier une marque";
      saveButton.textContent = "Enregistrer les modifications";
      cancelButton.hidden = false;

      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    if (deleteId) {
      const confirmed = confirm(
        "Attention : veux-tu vraiment supprimer cette marque ?"
      );

      if (!confirmed) return;

      const { error } = await supabase
        .from("marques")
        .delete()
        .eq("id", deleteId);

      if (error) {
        showMessage("Suppression impossible : " + error.message);
        return;
      }

      showMessage("Marque supprimée.", true);
      await loadBrands();
    }

  });

  cancelButton.addEventListener("click", resetForm);

  if (await checkFounder()) {
    await loadBrands();
  }
