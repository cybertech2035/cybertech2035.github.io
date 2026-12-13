// 1. Copier les commandes Windows
function copierCmd(texte, btn) {
    navigator.clipboard.writeText(texte);
    const original = btn.textContent;
    btn.textContent = 'Copié !';
    btn.style.background = '#4ade80';
    btn.style.color = '#0f172a';
    setTimeout(() => {
        btn.textContent = original;
        btn.style.background = '';
        btn.style.color = '';
    }, 1200);
}

// 2. Gestion du Bloc-notes (LocalStorage)
const notesArea = document.getElementById('notes');
const saveStatus = document.getElementById('saveStatus');

notesArea.value = localStorage.getItem('bts_notes') || '';
notesArea.addEventListener('input', () => {
    localStorage.setItem('bts_notes', notesArea.value);
    saveStatus.textContent = 'Sauvegardé automatiquement ✓';
    setTimeout(() => saveStatus.textContent = 'Prêt', 1500);
});

// 3. Calculateur Sous-Réseau IPv4
function calculerIP() {
    const ip = document.getElementById('ipInput').value.trim();
    const cidr = parseInt(document.getElementById('cidrInput').value);
    const resBox = document.getElementById('ipResult');

    const parts = ip.split('.').map(Number);
    if (parts.length !== 4 || parts.some(p => isNaN(p) || p < 0 || p > 255) || isNaN(cidr) || cidr < 1 || cidr > 32) {
        resBox.innerHTML = '<span style="color:#f87171;">Adresse IP ou masque CIDR invalide.</span>';
        return;
    }

    const ipNum = (parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3];
    const maskNum = cidr === 0 ? 0 : (~0 << (32 - cidr));
    const netNum = ipNum & maskNum;
    const bcastNum = netNum | (~maskNum);

    const numToIp = (num) => [
        (num >>> 24) & 255,
        (num >>> 16) & 255,
        (num >>> 8) & 255,
        num & 255
    ].join('.');

    const hosts = cidr >= 31 ? 0 : Math.pow(2, 32 - cidr) - 2;
    const firstHost = cidr >= 31 ? 'N/A' : numToIp(netNum + 1);
    const lastHost = cidr >= 31 ? 'N/A' : numToIp(bcastNum - 1);

    resBox.innerHTML = 
        '<strong>Masque :</strong> ' + numToIp(maskNum) + '<br>' +
        '<strong>Adresse Réseau :</strong> ' + numToIp(netNum) + '/' + cidr + '<br>' +
        '<strong>Broadcast :</strong> ' + numToIp(bcastNum) + '<br>' +
        '<strong>Plage Hôtes :</strong> ' + firstHost + ' - ' + lastHost + '<br>' +
        '<strong>Machines dispo :</strong> ' + hosts.toLocaleString('fr-FR');
}

// 4. Convertisseur Décimal / Binaire / Hexa
function convertirBase() {
    const val = parseInt(document.getElementById('decInput').value);
    const convBox = document.getElementById('convResult');

    if (isNaN(val) || val < 0) {
        convBox.innerHTML = '<span style="color:#f87171;">Entrez un nombre entier positif.</span>';
        return;
    }

    const bin = val.toString(2).padStart(8, '0');
    const hex = val.toString(16).toUpperCase();

    convBox.innerHTML = 
        '<strong>Décimal :</strong> ' + val + '<br>' +
        '<strong>Binaire (8 bits min) :</strong> <span style="color:#38bdf8;">' + bin + '</span><br>' +
        '<strong>Hexadécimal :</strong> <span style="color:#fbbf24;">0x' + hex + '</span>';
}

// 5. Calculateur Électronique (LED & Loi d'Ohm)
function calculerLed() {
    const uAlim = parseFloat(document.getElementById('uAlim').value);
    const uLed = parseFloat(document.getElementById('uLed').value);
    const iMa = parseFloat(document.getElementById('iLed').value);
    const resBox = document.getElementById('ledResult');

    if (isNaN(uAlim) || isNaN(uLed) || isNaN(iMa) || iMa <= 0 || uAlim <= uLed) {
        resBox.innerHTML = '<span style="color:#f87171;">Vérifiez les valeurs (U alim doit être > U LED).</span>';
        return;
    }

    const r = (uAlim - uLed) / (iMa / 1000);
    const p = (uAlim - uLed) * (iMa / 1000);

    resBox.innerHTML = 
        '<strong>Résistance nécessaire :</strong> <span style="color:#4ade80;">' + Math.round(r) + ' Ω</span><br>' +
        '<strong>Puissance dissipée :</strong> ' + p.toFixed(3) + ' W';
}

// 6. Lecteur d'Actualités RSS en direct
async function chargerActus() {
    const choix = document.getElementById('feedSelect').value;
    const newsBox = document.getElementById('newsFeed');
    newsBox.innerHTML = '<span style="color: var(--muted);">Récupération du flux RSS en cours...</span>';

    const flux = {
        cert: 'https://www.cert.' + 'ssi.gouv.fr' + '/feed/',
        korben: 'https://korben.info' + '/feed',
        hackaday: 'https://hackaday.com' + '/feed/'
    };

    const apiBase = 'https://rss2json.com' + '/v1/api.json?rss_url=';

    try {
        const response = await fetch(apiBase + encodeURIComponent(flux[choix]));
        const data = await response.json();

        if (data.status === 'ok') {
            const articles = data.items.slice(0, 5);
            newsBox.innerHTML = articles.map(item => 
                '<div style="margin-bottom: 8px; padding-bottom: 6px; border-bottom: 1px solid #1e293b;">' +
                    '<a href="' + item.link + '" target="_blank" style="color: #38bdf8; text-decoration: none; font-weight: 500; display: block;">' +
                        '▸ ' + item.title +
                    '</a>' +
                '</div>'
            ).join('');
        } else {
            newsBox.innerHTML = '<span style="color: #f87171;">Impossible de charger ce flux pour le moment.</span>';
        }
    } catch (error) {
        newsBox.innerHTML = '<span style="color: #f87171;">Erreur réseau (vérifiez le bouclier Brave ou votre connexion).</span>';
    }
}


// Lancement automatique au chargement de la page
calculerIP();
convertirBase();
calculerLed();
chargerActus();
