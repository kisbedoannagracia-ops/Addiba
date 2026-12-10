import { supabase } from '/Addiba/src/core/supabase-client.js';

    let currentUser = null;
    let companies = [];
    let brands = [];
    let partnerships = [];
    let offers = [];

    const $ = (id) => document.getElementById(id);

    function escapeHTML(value) {
      return String(value ?? '').replace(/[&<>"']/g, (character) => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
      })[character]);
    }

    function normalize(value) {
      return String(value ?? '')
        .trim()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toUpperCase();
    }

    function showMessage(message, type = 'info', target = 'globalMessage') {
      const element = $(target);
      element.textContent = message;
      element.className = `message ${type}`;
    }

    function clearMessage(target = 'globalMessage') {
      const element = $(target);
      element.textContent = '';
      element.className = 'message';
    }

    function statusLabel(status) {
      const labels = {
        en_attente: 'En attente',
        approuvee: 'Approuvée',
        approuve: 'Approuvé',
        refusee: 'Refusée',
        refuse: 'Refusé',
        en_preparation: 'En préparation',
        active: 'Active',
        inactive: 'Inactive',
        brouillon: 'Brouillon',
        en_revision: 'En révision',
        publiee: 'Publiée',
        suspendue: 'Suspendue',
        archivee: 'Archivée'
      };
      return labels[status] || status || 'Non renseigné';
    }

    function statusClass(status) {
      if (['approuvee', 'approuve', 'active', 'publiee'].includes(status)) return 'approved';
      if (['en_attente', 'en_revision', 'en_preparation'].includes(status)) return 'pending';
      if (['refusee', 'refuse', 'suspendue'].includes(status)) return 'rejected';
      return '';
    }

    function fillSelect(elementId, rows, placeholder, labelFunction) {
      const select = $(elementId);
      const previousValue = select.value;

      select.innerHTML = '';

      const firstOption = document.createElement('option');
      firstOption.value = '';
      firstOption.textContent = placeholder;
      select.appendChild(firstOption);

      rows.forEach((row) => {
        const option = document.createElement('option');
        option.value = String(row.id);
        option.textContent = labelFunction ? labelFunction(row) : row.nom;
        select.appendChild(option);
      });

      if (rows.some((row) => String(row.id) === previousValue)) {
        select.value = previousValue;
      }
    }

    function isOwnBrand(company, brand) {
      if (!company || !brand) return false;

      if (
        brand.entreprise_id &&
        String(brand.entreprise_id) === String(company.id)
      ) {
        return true;
      }

      return normalize(company.nom) === normalize(brand.nom);
    }

    function setLoggedIn(isLoggedIn) {
      $('loginSection').classList.toggle('hidden', isLoggedIn);
      $('appSection').classList.toggle('hidden', !isLoggedIn);
      $('accountArea').classList.toggle('hidden', !isLoggedIn);

      if (isLoggedIn && currentUser) {
        $('accountEmail').textContent = currentUser.email || '';
      }
    }

    async function loadCompanies() {
      const { data: memberships, error: membershipError } = await supabase
        .from('membres_entreprises')
        .select('entreprise_id')
        .eq('utilisateur_id', currentUser.id)
        .eq('statut', 'actif')
        .is('archived_at', null);

      if (membershipError) throw membershipError;

      const companyIds = [...new Set((memberships || []).map((item) => item.entreprise_id).filter(Boolean))];

      if (companyIds.length === 0) {
        companies = [];
        return;
      }

      const { data, error } = await supabase
        .from('entreprises')
        .select('id, nom, pays, secteur, email, statut')
        .in('id', companyIds)
        .eq('statut', 'approuvee')
        .order('nom', { ascending: true });

      if (error) throw error;
      companies = data || [];
    }

    async function loadBrands() {
      const { data, error } = await supabase
        .from('marques')
        .select('id, nom, description, statut, entreprise_id')
        .is('entreprise_id', null)
        .order('nom', { ascending: true });

      if (error) throw error;
      brands = data || [];
    }

    async function loadPartnerships() {
      if (companies.length === 0) {
        partnerships = [];
        return;
      }

      const companyIds = companies.map((company) => company.id);

      const { data, error } = await supabase
        .from('demandes_partenariat_marques')
        .select(`
          id,
          marque_id,
          entreprise_id,
          statut,
          message,
          created_at,
          marques ( id, nom ),
          entreprises ( id, nom )
        `)
        .in('entreprise_id', companyIds)
        .order('created_at', { ascending: false });

      if (error) throw error;
      partnerships = data || [];
    }

    async function loadOffers() {
      if (companies.length === 0) {
        offers = [];
        return;
      }

      const companyIds = companies.map((company) => company.id);

      const { data, error } = await supabase
        .from('offres_marques')
        .select(`
          id,
          marque_id,
          entreprise_vendeuse_id,
          type_offre,
          titre,
          description,
          prix,
          devise,
          statut,
          stock,
          image_url,
          created_at,
          marques ( id, nom ),
          entreprises ( id, nom )
        `)
        .in('entreprise_vendeuse_id', companyIds)
        .order('created_at', { ascending: false });

      if (error) throw error;
      offers = data || [];
    }

    function renderCompanies() {
      const container = $('companiesList');

      if (companies.length === 0) {
        container.innerHTML = '<div class="empty">Aucune entreprise approuvée n’est associée à votre compte pour le moment.</div>';
      } else {
        container.innerHTML = companies.map((company) => `
          <article class="item">
            <div class="item-head">
              <h3>${escapeHTML(company.nom)}</h3>
              <span class="status approved">Approuvée</span>
            </div>
            <p>Pays : ${escapeHTML(company.pays || 'Non renseigné')}</p>
            <p>Secteur : ${escapeHTML(company.secteur || 'Non renseigné')}</p>
          </article>
        `).join('');
      }

      fillSelect('requestCompany', companies, 'Choisir une entreprise');
      fillSelect('offerCompany', companies, 'Choisir une entreprise');
    }

    function renderRequestBrands() {
      const company = companies.find(
        (item) => String(item.id) === $('requestCompany').value
      );

      const availableBrands = company
        ? brands.filter((brand) => !isOwnBrand(company, brand))
        : [];

      fillSelect(
        'requestBrand',
        availableBrands,
        company ? 'Choisir une marque partenaire' : 'Sélectionnez d’abord une entreprise',
        (brand) => brand.nom
      );

      if (company && availableBrands.length === 0) {
        showMessage(
          'Aucune marque partenaire disponible pour cette entreprise actuellement.',
          'info',
          'welcomeMessage'
        );
      }
    }

    function renderOfferBrands() {
      fillSelect(
        'offerBrand',
        brands,
        'Choisir une marque',
        (brand) => brand.nom
      );
    }

    function renderPartnerships() {
      const container = $('partnershipsList');

      if (partnerships.length === 0) {
        container.innerHTML = '<div class="empty">Aucune demande de partenariat pour le moment.</div>';
        return;
      }

      container.innerHTML = partnerships.map((item) => {
        const brandName = item.marques?.nom || 'Marque';
        const companyName = item.entreprises?.nom || 'Entreprise';

        return `
          <article class="item">
            <div class="item-head">
              <h3>${escapeHTML(brandName)}</h3>
              <span class="status ${statusClass(item.statut)}">${escapeHTML(statusLabel(item.statut))}</span>
            </div>
            <p>Entreprise : ${escapeHTML(companyName)}</p>
            <p>Message : ${escapeHTML(item.message || 'Aucun message')}</p>
            <p>Date : ${item.created_at ? new Date(item.created_at).toLocaleDateString('fr-FR') : 'Non renseignée'}</p>
          </article>
        `;
      }).join('');
    }

    function renderOffers() {
      const container = $('offersList');

      if (offers.length === 0) {
        container.innerHTML = '<div class="empty">Aucune offre déposée pour le moment.</div>';
        return;
      }

      container.innerHTML = offers.map((offer) => `
        <article class="item">
          <div class="item-head">
            <h3>${escapeHTML(offer.titre)}</h3>
            <span class="status ${statusClass(offer.statut)}">${escapeHTML(statusLabel(offer.statut))}</span>
          </div>
          <p>Marque : ${escapeHTML(offer.marques?.nom || 'Non renseignée')}</p>
          <p>Entreprise vendeuse : ${escapeHTML(offer.entreprises?.nom || 'Non renseignée')}</p>
          <p>Type : ${escapeHTML(offer.type_offre || 'Non renseigné')}</p>
          <p>Description : ${escapeHTML(offer.description || '')}</p>
          <p>Prix : ${offer.prix === null ? 'Non renseigné' : escapeHTML(offer.prix)} ${escapeHTML(offer.devise || '')}</p>
          <p>Stock : ${offer.stock === null ? 'Non renseigné' : escapeHTML(offer.stock)}</p>
        </article>
      `).join('');
    }

    function updateOfferAccess() {
      const companyId = $('offerCompany').value;
      const brandId = $('offerBrand').value;

      const approved = partnerships.some((item) =>
        String(item.entreprise_id) === String(companyId) &&
        String(item.marque_id) === String(brandId) &&
        item.statut === 'approuvee'
      );

      const details = $('offerDetails');
      const message = $('offerAccessMessage');

      details.classList.toggle('hidden', !approved);

      if (approved) {
        message.textContent = 'Votre partenariat est approuvé. Vous pouvez soumettre une offre pour cette marque.';
        message.className = 'message success';
      } else if (!companyId || !brandId) {
        message.textContent = 'Sélectionnez une entreprise et une marque pour vérifier les droits de dépôt.';
        message.className = 'message info';
      } else {
        message.textContent = 'Aucun partenariat approuvé entre cette entreprise et cette marque. Vous devez attendre l’approbation avant de déposer une offre.';
        message.className = 'message info';
      }
    }

    async function refreshDashboard() {
      clearMessage();

      try {
        showMessage('Actualisation des informations...', 'info');

        await loadCompanies();
        await loadBrands();
        await loadPartnerships();
        await loadOffers();

        renderCompanies();
        renderRequestBrands();
        renderOfferBrands();
        renderPartnerships();
        renderOffers();
        updateOfferAccess();

        clearMessage();
      } catch (error) {
        console.error('Erreur de chargement ADDIBA :', error);
        showMessage(
          'Impossible de charger certaines informations. Vérifiez votre connexion et les autorisations de votre compte.',
          'error'
        );
      }
    }

    async function handleLogin(event) {
      event.preventDefault();
      clearMessage();

      const email = $('loginEmail').value.trim();
      const password = $('loginPassword').value;

      $('loginButton').disabled = true;
      $('loginButton').textContent = 'Connexion...';

      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password
        });

        if (error) throw error;

        currentUser = data.user;
        setLoggedIn(true);
        await refreshDashboard();

      } catch (error) {
        console.error(error);
        showMessage(
          'Connexion impossible. Vérifiez votre adresse e-mail et votre mot de passe.',
          'error'
        );
      } finally {
        $('loginButton').disabled = false;
        $('loginButton').textContent = 'Se connecter';
      }
    }

    async function handleLogout() {
      const { error } = await supabase.auth.signOut();

      if (error) {
        showMessage('La déconnexion a échoué. Réessayez.', 'error');
        return;
      }

      currentUser = null;
      companies = [];
      brands = [];
      partnerships = [];
      offers = [];
      setLoggedIn(false);
      clearMessage();
      $('loginPassword').value = '';
    }

    async function handleRequest(event) {
      event.preventDefault();
      clearMessage();

      const companyId = $('requestCompany').value;
      const brandId = $('requestBrand').value;
      const message = $('requestMessage').value.trim();

      const company = companies.find((item) => String(item.id) === String(companyId));
      const brand = brands.find((item) => String(item.id) === String(brandId));

      if (!company || !brand) {
        showMessage('Sélectionnez une entreprise et une marque valides.', 'error');
        return;
      }

      if (isOwnBrand(company, brand)) {
        showMessage('Votre entreprise ne peut pas demander un partenariat avec sa propre marque.', 'error');
        return;
      }

      const alreadyExists = partnerships.some((item) =>
        String(item.entreprise_id) === String(companyId) &&
        String(item.marque_id) === String(brandId)
      );

      if (alreadyExists) {
        showMessage('Une demande existe déjà pour cette entreprise et cette marque. Consultez la liste de vos demandes.', 'error');
        return;
      }

      $('requestButton').disabled = true;
      $('requestButton').textContent = 'Envoi...';

      try {
        const { error } = await supabase
          .from('demandes_partenariat_marques')
          .insert({
            marque_id: brandId,
            entreprise_id: companyId,
            demandeur_id: currentUser.id,
            statut: 'en_attente',
            message: message || null
          });

        if (error) throw error;

        $('requestMessage').value = '';
        showMessage('Votre demande de partenariat a été envoyée. Elle est en attente de validation.', 'success');
        await refreshDashboard();

      } catch (error) {
        console.error(error);
        showMessage(
          'La demande n’a pas pu être envoyée. Vérifiez vos droits sur cette entreprise ou si une demande existe déjà.',
          'error'
        );
      } finally {
        $('requestButton').disabled = false;
        $('requestButton').textContent = 'Envoyer la demande';
      }
    }

    async function handleOffer(event) {
      event.preventDefault();
      clearMessage();

      const companyId = $('offerCompany').value;
      const brandId = $('offerBrand').value;

      const hasApproval = partnerships.some((item) =>
        String(item.entreprise_id) === String(companyId) &&
        String(item.marque_id) === String(brandId) &&
        item.statut === 'approuvee'
      );

      if (!hasApproval) {
        showMessage('Vous devez avoir un partenariat approuvé avant de déposer une offre.', 'error');
        return;
      }

      const title = $('offerTitle').value.trim();
      const description = $('offerDescription').value.trim();
      const priceValue = $('offerPrice').value.trim();
      const stockValue = $('offerStock').value.trim();
      const imageUrl = $('offerImage').value.trim();

      if (!title || !description) {
        showMessage('Le titre et la description sont obligatoires.', 'error');
        return;
      }

      if (priceValue !== '' && (!Number.isFinite(Number(priceValue)) || Number(priceValue) < 0)) {
        showMessage('Le prix doit être un nombre positif ou nul.', 'error');
        return;
      }

      if (stockValue !== '' && (!Number.isInteger(Number(stockValue)) || Number(stockValue) < 0)) {
        showMessage('Le stock doit être un nombre entier positif ou nul.', 'error');
        return;
      }

      if (imageUrl && !/^https?:\/\/.+/i.test(imageUrl)) {
        showMessage('Le lien de l’image doit commencer par http:// ou https://.', 'error');
        return;
      }

      $('offerButton').disabled = true;
      $('offerButton').textContent = 'Envoi...';

      try {
        const payload = {
          marque_id: brandId,
          entreprise_vendeuse_id: companyId,
          createur_id: currentUser.id,
          type_offre: $('offerType').value,
          titre: title,
          description,
          prix: priceValue === '' ? null : Number(priceValue),
          devise: $('offerCurrency').value,
          statut: 'en_revision',
          stock: stockValue === '' ? null : Number(stockValue),
          image_url: imageUrl || null
        };

        const { error } = await supabase
          .from('offres_marques')
          .insert(payload);

        if (error) throw error;

        $('offerForm').reset();
        showMessage('Votre offre a été envoyée et placée en révision.', 'success');
        await refreshDashboard();

      } catch (error) {
        console.error(error);
        showMessage(
          'Impossible de soumettre cette offre. Vérifiez que votre partenariat est toujours approuvé et que les informations sont valides.',
          'error'
        );
      } finally {
        $('offerButton').disabled = false;
        $('offerButton').textContent = 'Soumettre l’offre';
      }
    }

    $('loginForm').addEventListener('submit', handleLogin);
    $('logoutButton').addEventListener('click', handleLogout);
    $('refreshButton').addEventListener('click', refreshDashboard);
    $('requestForm').addEventListener('submit', handleRequest);
    $('offerForm').addEventListener('submit', handleOffer);

    $('requestCompany').addEventListener('change', renderRequestBrands);
    $('offerCompany').addEventListener('change', updateOfferAccess);
    $('offerBrand').addEventListener('change', updateOfferAccess);

    async function initialize() {
      try {
        const { data, error } = await supabase.auth.getUser();

        if (error) throw error;

        if (data.user) {
          currentUser = data.user;
          setLoggedIn(true);
          await refreshDashboard();
        } else {
          setLoggedIn(false);
        }
      } catch (error) {
        console.error('Initialisation ADDIBA :', error);
        setLoggedIn(false);
        showMessage('Impossible de vérifier votre session. Connectez-vous à nouveau.', 'error');
      }
    }

    initialize();
