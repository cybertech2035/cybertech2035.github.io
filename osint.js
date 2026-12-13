// 1. Analyse d'une adresse IP publique via ipapi.co (compatible navigateur)
async function inspecterIP() {
    const ip = document.getElementById('targetIp').value.trim();
    const resBox = document.getElementById('ipInfoResult');

    if (!ip) {
        resBox.innerHTML = '<span style="color:#f87171;">Veuillez saisir une adresse IP.</span>';
        return;
    }

    resBox.innerHTML = '<span style="color:var(--muted);">Interrogation des bases WHOIS / GeoIP...</span>';

    try {
        const apiUrl = 'https://ipapi.' + 'co/' + encodeURIComponent(ip) + '/json/';
        const response = await fetch(apiUrl);
        const data = await response.json();

        if (data.error) {
            resBox.innerHTML = '<span style="color:#f87171;">' + (data.reason || 'IP invalide ou réservée.') + '</span>';
            return;
        }

        resBox.innerHTML = 
            '<strong>Adresse IP :</strong> <span style="color:#38bdf8;">' + data.ip + '</span> (' + (data.version || 'IPv4') + ')<br>' +
            '<strong>Opérateur / FAI :</strong> <span style="color:#fbbf24;">' + (data.org || 'Inconnu') + '</span><br>' +
            '<strong>Système Autonome :</strong> ' + (data.asn || 'N/A') + '<br>' +
            '<strong>Localisation :</strong> ' + (data.city || 'N/A') + ', ' + (data.region || '') + ' (' + (data.country_name || '') + ')<br>' +
            '<strong>Fuseau horaire :</strong> ' + (data.timezone || 'N/A');

    } catch (error) {
        resBox.innerHTML = '<span style="color:#f87171;">Erreur réseau (vérifiez le bouclier Brave).</span>';
    }
}

// 2. Audit DNS + Liens OSINT externes pour une adresse e-mail
async function inspecterMail() {
    const email = document.getElementById('targetEmail').value.trim();
    const resBox = document.getElementById('mailInfoResult');

    if (!email.includes('@') || email.split('@')[1].length < 3) {
        resBox.innerHTML = '<span style="color:#f87171;">Format d\'adresse e-mail invalide.</span>';
        return;
    }

    const partieLocale = email.split('@')[0];
    const domaine = email.split('@')[1].toLowerCase();

    resBox.innerHTML = '<span style="color:var(--muted);">Analyse DNS pour ' + domaine + '...</span>';

    try {
        const dnsBase = 'https://dns.' + 'google/resolve?name=' + encodeURIComponent(domaine);
        
        const [mxRes, txtRes] = await Promise.all([
            fetch(dnsBase + '&type=MX'),
            fetch(dnsBase + '&type=TXT')
        ]);

        const mxData = await mxRes.json();
        const txtData = await txtRes.json();

        let mxHtml = '<span style="color:#f87171;">Aucun serveur mail (MX) trouvé</span>';
        if (mxData.Answer && mxData.Answer.length > 0) {
            const serveurs = mxData.Answer.map(r => r.data.split(' ')[1] || r.data).slice(0, 2);
            mxHtml = '<span style="color:#4ade80;">Actif</span> (' + serveurs.join(', ') + ')';
        }

        let spfTrouve = false;
        if (txtData.Answer) {
            spfTrouve = txtData.Answer.some(r => r.data.toLowerCase().includes('v=spf1'));
        }

        const spfHtml = spfTrouve 
            ? '<span style="color:#4ade80;">Protégé (v=spf1) ✓</span>' 
            : '<span style="color:#fbbf24;">Non détecté</span>';

        // Liens vers des outils OSINT spécialisés
        const hibpUrl = 'https://haveibeenpwned.' + 'com/';
        const epieosUrl = 'https://epieos.' + 'com/';
        const googleDork = 'https://www.google.' + 'com/search?q=' + encodeURIComponent('"' + email + '"');

        resBox.innerHTML = 
            '<strong>Domaine :</strong> <span style="color:#38bdf8;">' + domaine + '</span><br>' +
            '<strong>Serveurs Mail (MX) :</strong> ' + mxHtml + '<br>' +
            '<strong>Sécurité Anti-Spam (SPF) :</strong> ' + spfHtml + '<br>' +
            '<div style="margin-top: 10px; padding-top: 8px; border-top: 1px solid #334155; display: flex; flex-wrap: wrap; gap: 6px;">' +
                '<a href="' + googleDork + '" target="_blank" style="background:#334155; color:#f8fafc; padding:4px 8px; border-radius:4px; text-decoration:none; font-size:0.78rem;">🔎 Google Dork</a>' +
                '<a href="' + hibpUrl + '" target="_blank" style="background:#334155; color:#f8fafc; padding:4px 8px; border-radius:4px; text-decoration:none; font-size:0.78rem;">🛡️ Fuites (HIBP)</a>' +
                '<a href="' + epieosUrl + '" target="_blank" style="background:#334155; color:#f8fafc; padding:4px 8px; border-radius:4px; text-decoration:none; font-size:0.78rem;">🕵️ Epieos OSINT</a>' +
            '</div>';

    } catch (error) {
        resBox.innerHTML = '<span style="color:#f87171;">Impossible d\'interroger les serveurs DNS publics.</span>';
    }
}
// Récupérer automatiquement l'IP publique de votre connexion
async function chargerMonIP() {
    const input = document.getElementById('targetIp');
    const resBox = document.getElementById('ipInfoResult');
    resBox.innerHTML = '<span style="color:var(--muted);">Détection de votre IP publique...</span>';

    try {
        const res = await fetch('https://api.' + 'ipify.org?format=json');
        const data = await res.json();
        input.value = data.ip;
        inspecterIP();
    } catch (err) {
        resBox.innerHTML = '<span style="color:#f87171;">Impossible de détecter votre IP publique.</span>';
    }
}


// Exécution initiale
inspecterIP();
inspecterMail();
