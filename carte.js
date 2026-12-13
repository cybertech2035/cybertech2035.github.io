// 1. Initialisation de la carte sombre avec Leaflet
const map = L.map('map').setView([14.7167, -17.4677], 3);

// Fond de carte officiel OpenStreetMap (100% gratuit sans clé API)
const tileUrl = 'https://tile.' + 'openstreetmap.org' + '/{z}/{x}/{y}.png';
L.tileLayer(tileUrl, {
    attribution: '&copy; OpenStreetMap contributors',
    maxZoom: 18
}).addTo(map);

// Marqueur personnalisé pour l'ISS
const issIcon = L.divIcon({
    html: '<div style="font-size: 26px; text-shadow: 0 0 10px #38bdf8;">🛰️</div>',
    className: 'iss-marker',
    iconSize: [30, 30],
    iconAnchor: [15, 15]
});

const issMarker = L.marker([0, 0], { icon: issIcon }).addTo(map);
let dernierePos = [0, 0];
let premierChargement = true;

// 2. Récupération de la position de l'ISS (API WhereTheISS)
async function majISS() {
    const apiIss = 'https://api.' + 'wheretheiss.at' + '/v1/satellites/25544';
    const box = document.getElementById('issData');

    try {
        const res = await fetch(apiIss);
        const data = await res.json();

        const lat = data.latitude.toFixed(4);
        const lon = data.longitude.toFixed(4);
        const alt = Math.round(data.altitude);
        const vit = Math.round(data.velocity).toLocaleString('fr-FR');
        const vis = data.visibility === 'daylight' ? '☀️ En plein jour' : '🌑 Dans l\'ombre de la Terre';

        dernierePos = [data.latitude, data.longitude];
        issMarker.setLatLng(dernierePos);

        if (premierChargement) {
            map.setView(dernierePos, 3);
            premierChargement = false;
        }

        box.innerHTML = 
            '<strong>Latitude / Longitude :</strong> <span style="color:#38bdf8;">' + lat + '°, ' + lon + '°</span><br>' +
            '<strong>Altitude :</strong> ' + alt + ' km<br>' +
            '<strong>Vitesse orbitale :</strong> <span style="color:#fbbf24;">' + vit + ' km/h</span><br>' +
            '<strong>Éclairage :</strong> ' + vis;

    } catch (err) {
        box.innerHTML = '<span style="color:#f87171;">Erreur de liaison télémétrique avec l\'API ISS.</span>';
    }
}

function centrerSurISS() {
    map.flyTo(dernierePos, 4);
}

// 3. Météo en direct via Géocodage + API Open-Meteo
async function chercherMeteo() {
    const ville = document.getElementById('villeInput').value.trim();
    const resBox = document.getElementById('meteoResult');

    if (!ville) return;
    resBox.innerHTML = '<span style="color:var(--muted);">Recherche de la ville...</span>';

    try {
        // Étape A : Trouver les coordonnées GPS de la ville
        const geoApi = 'https://geocoding-api.' + 'open-meteo.com' + '/v1/search?name=' + encodeURIComponent(ville) + '&count=1&language=fr';
        const geoRes = await fetch(geoApi);
        const geoData = await geoRes.json();

        if (!geoData.results || geoData.results.length === 0) {
            resBox.innerHTML = '<span style="color:#f87171;">Ville introuvable.</span>';
            return;
        }

        const lieu = geoData.results[0];

        // Étape B : Récupérer la météo actuelle pour ces coordonnées
        const meteoApi = 'https://api.' + 'open-meteo.com' + '/v1/forecast?latitude=' + lieu.latitude + '&longitude=' + lieu.longitude + '&current=temperature_2m,relative_humidity_2m,wind_speed_10m';
        const meteoRes = await fetch(meteoApi);
        const meteoData = await meteoRes.json();
        const actuel = meteoData.current;

        resBox.innerHTML = 
            '<strong>Lieu :</strong> ' + lieu.name + ' (' + lieu.country + ')<br>' +
            '<strong>Température :</strong> <span style="color:#4ade80; font-size:1.1rem;">' + actuel.temperature_2m + ' °C</span><br>' +
            '<strong>Humidité :</strong> ' + actuel.relative_humidity_2m + ' %<br>' +
            '<strong>Vent :</strong> ' + actuel.wind_speed_10m + ' km/h';

    } catch (err) {
        resBox.innerHTML = '<span style="color:#f87171;">Impossible de récupérer la météo.</span>';
    }
}

// Lancement initial et actualisation automatique toutes les 5 secondes
majISS();
setInterval(majISS, 5000);
chercherMeteo();
