/* Moteur de calcul Retraite - MPP 2027
   Traduction fidèle de regles_retraite.py pour le fonctionnement statique
*/

function calculerPension(inputs, c) {
    // 1. CAPITAL BRUT
    // Formule : (Salaire / SMIC_REF) * Points_Par_An * Années
    let ptsParAn = (inputs.salaire / c.SMIC_NET_REF) * c.POINTS_PAR_AN_SMIC;
    let totalBrut = ptsParAn * inputs.annees;

    // 2. RENDEMENT DÉCROISSANT (Paliers)
    let totalNet = 0;

    if (totalBrut <= c.PALIER_1_LIMIT) {
        totalNet = totalBrut;
    } else if (totalBrut <= c.PALIER_2_LIMIT) {
        // Palier 1 plein + partie Palier 2
        let reste = totalBrut - c.PALIER_1_LIMIT;
        totalNet = c.PALIER_1_LIMIT + (reste * c.TAUX_2);
    } else {
        // Palier 1 + Palier 2 pleins + Reste
        // 30000 pts * 0.8 = 24000 (Note: calcul simplifié selon ta logique Python)
        let reste = totalBrut - c.PALIER_2_LIMIT;
        // Attention : vérifie bien ta constante "24000" si tu changes les paliers
        // Ici on reproduit la logique : (50k - 20k) * 0.8 = 24k
        totalNet = c.PALIER_1_LIMIT + 24000 + (reste * c.TAUX_3);
    }

    // 3. DIVISEUR (Espérance de vie restante)
    let evrBase = c.AGE_MORT - inputs.ageDepart;
    let bonusEnfants = inputs.enfants * c.BONUS_ENFANT;

    let diviseur = evrBase - bonusEnfants - inputs.penibilite;
    if (diviseur < 1) diviseur = 1;

    // 4. PENSION DE BASE
    let pensionBase = (totalNet / diviseur) * c.VALEUR_POINT;

    // 5. MINIMUM GARANTI (67 ans)
    let estMinime = false;
    if (inputs.ageDepart >= 67) {
        if (pensionBase < c.MINIMUM_GARANTI_67) {
            pensionBase = c.MINIMUM_GARANTI_67;
            estMinime = true;
        }
    }

    // 6. RDC
    let pensionFinale = pensionBase + c.MONTANT_RDC;

    return {
        capitalBrut: Math.round(totalBrut),
        capitalNet: Math.round(totalNet),
        diviseur: diviseur.toFixed(1),
        pensionBase: Math.round(pensionBase),
        rdc: c.MONTANT_RDC,
        pensionFinale: Math.round(pensionFinale),
        estMinime: estMinime
    };
}

// Fonction principale appelée par le HTML
function lancerSimulation() {
    // 1. Récupération des valeurs du formulaire
    const inputs = {
        salaire: parseFloat(document.getElementById('salaire').value) || 0,
        annees: parseFloat(document.getElementById('annees').value) || 0,
        enfants: parseInt(document.getElementById('enfants').value) || 0,
        penibilite: parseFloat(document.getElementById('penibilite').value) || 0,
        ageDepart: parseInt(document.getElementById('age_depart').value) || 64
    };

    // 2. Récupération des constantes (injectées par Django dans le HTML)
    // On va lire l'objet JSON caché dans la page
    const configData = JSON.parse(document.getElementById('config-data').textContent);

    // 3. Calcul
    const resultats = calculerPension(inputs, configData);

    // 4. Affichage des résultats (Mise à jour du DOM)
    document.getElementById('res-pension-base').textContent = resultats.pensionBase + " €";
    document.getElementById('res-rdc').textContent = "+ " + resultats.rdc + " €";
    document.getElementById('res-total').textContent = resultats.pensionFinale + " €";

    document.getElementById('res-capital').textContent = resultats.capitalNet.toLocaleString() + " pts";
    document.getElementById('res-diviseur').textContent = resultats.diviseur + " ans";

    // Gestion de l'alerte "Minimum Garanti"
    const alertBox = document.getElementById('alert-minima');
    if (resultats.estMinime) {
        alertBox.style.display = 'block';
    } else {
        alertBox.style.display = 'none';
    }
}

// Écouteurs d'événements : on recalcule à chaque changement
document.addEventListener('DOMContentLoaded', function() {
    const champs = ['salaire', 'annees', 'enfants', 'penibilite', 'age_depart'];
    champs.forEach(id => {
        document.getElementById(id).addEventListener('input', lancerSimulation);
    });

    // Premier calcul au chargement
    lancerSimulation();
});