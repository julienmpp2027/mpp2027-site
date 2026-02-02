/* Moteur de calcul Pouvoir d'Achat - MPP 2027
   Fichier externe : static/js/calcul_pa.js
*/

console.log("Chargement du module Pouvoir d'Achat...");

// --- 1. FONCTIONS UTILITAIRES ---

function calculerImpot(revenuImposable, parts, bareme) {
    let quotient = revenuImposable / parts;
    let impotBrut = 0;
    let precedenteLimite = 0;

    for (let i = 0; i < bareme.length; i++) {
        let tranche = bareme[i];
        let limite = tranche[0];
        let taux = tranche[1];

        // CORRECTION IMPORTANTE :
        // Le JSON de Django peut renvoyer "inf" (string) ou null pour l'infini
        if (limite === null || limite === "inf" || limite === Infinity) {
            limite = Infinity;
        }

        if (quotient > precedenteLimite) {
            let base = Math.min(quotient, limite) - precedenteLimite;
            impotBrut += base * taux;
            precedenteLimite = limite;
        } else {
            break;
        }
    }
    return impotBrut * parts;
}

// --- 2. MOTEUR DE CALCUL PRINCIPAL ---

function calculerPA(inputs, c) {
    let revenuAnnuelNet = inputs.revenu * 12;

    // --- SCÉNARIO A : SYSTÈME ACTUEL ---
    let partsActuel = inputs.adultes;
    if (inputs.enfants === 1) partsActuel += 0.5;
    else if (inputs.enfants === 2) partsActuel += 1.0;
    else if (inputs.enfants >= 3) partsActuel += 1.0 + (inputs.enfants - 2);

    if (inputs.isParentIsole) partsActuel += 0.5;

    // Abattement 10%
    let revenuImposableActuel = revenuAnnuelNet * 0.9;
    let impotActuelAn = calculerImpot(revenuImposableActuel, partsActuel, c.BAREME_ACTUEL);
    let impotActuelMois = impotActuelAn / 12;

    let netDisponibleActuel = inputs.revenu - impotActuelMois;

    let consoMensuelleActuelle = netDisponibleActuel * (inputs.conso / 100);
    let coutTvaActuel = consoMensuelleActuelle * (c.TX_TVA_ACTUEL / (1 + c.TX_TVA_ACTUEL));
    let paReelActuel = netDisponibleActuel - coutTvaActuel;

    // --- SCÉNARIO B : SYSTÈME MPP 2027 ---
    let rdcMensuel = 0;

    // Calcul RDC Adultes
    if (inputs.statut === 'etudiant') {
        rdcMensuel += c.RDC_ETUDIANT * inputs.adultes;
    } else if (inputs.statut === 'retraite') {
        rdcMensuel += c.RDC_RETRAITE_BONUS * inputs.adultes;
    } else {
        rdcMensuel += c.RDC_ACTIF * inputs.adultes;
    }

    // RDC Enfants & Bonus
    rdcMensuel += inputs.enfants * c.RDC_ENFANT;
    if (inputs.isParentIsole) rdcMensuel += c.BONUS_PARENT_ISOLE;

    let rdcAnnuel = rdcMensuel * 12;

    // Impôt MPP (Base 100% + RDC)
    let baseImposableMpp = revenuAnnuelNet + rdcAnnuel;
    let partsMpp = inputs.adultes; // Enfants sortis du quotient
    if (partsMpp < 1) partsMpp = 1;

    let impotMppAn = calculerImpot(baseImposableMpp, partsMpp, c.BAREME_MPP);
    let impotMppMois = impotMppAn / 12;

    let netDisponibleMpp = inputs.revenu + rdcMensuel - impotMppMois;

    let consoMensuelleMpp = netDisponibleMpp * (inputs.conso / 100);
    let coutTvaMpp = consoMensuelleMpp * (c.TX_TVA_MPP / (1 + c.TX_TVA_MPP));
    let paReelMpp = netDisponibleMpp - coutTvaMpp;

    let surcoutTva = coutTvaMpp - (consoMensuelleMpp * (c.TX_TVA_ACTUEL / (1 + c.TX_TVA_ACTUEL)));

    return {
        actuel: {
            impot: Math.round(impotActuelMois),
            tva: Math.round(coutTvaActuel),
            final: Math.round(paReelActuel)
        },
        mpp: {
            rdc: Math.round(rdcMensuel),
            impot: Math.round(impotMppMois),
            tva: Math.round(coutTvaMpp),
            surcoutTva: Math.round(surcoutTva),
            final: Math.round(paReelMpp)
        },
        delta: Math.round(paReelMpp - paReelActuel)
    };
}

// --- 3. INTERFACE & ÉVÉNEMENTS ---

function lancerSimulationPA() {
    // Sécurité : si on n'est pas sur la bonne page, on arrête
    if(!document.getElementById('revenu')) return;

    // 1. Inputs
    const inputs = {
        revenu: parseFloat(document.getElementById('revenu').value) || 0,
        adultes: parseInt(document.getElementById('adultes').value) || 1,
        enfants: parseInt(document.getElementById('enfants').value) || 0,
        statut: document.getElementById('statut').value,
        isParentIsole: document.getElementById('parent_isole').checked,
        conso: parseFloat(document.getElementById('conso').value) || 90
    };

    // 2. Config (Récupération du JSON Django)
    const configElem = document.getElementById('config-data-pa');
    if(!configElem) {
        console.error("Erreur : Config 'config-data-pa' introuvable.");
        return;
    }

    let configData;
    try {
        configData = JSON.parse(configElem.textContent);
    } catch(e) {
        console.error("Erreur de parsing JSON", e);
        return;
    }

    // 3. Calcul
    const res = calculerPA(inputs, configData);

    // 4. Affichage DOM
    // Colonne Actuelle
    document.getElementById('actuel-impot').textContent = "-" + res.actuel.impot + " €";
    document.getElementById('actuel-tva').textContent = "-" + res.actuel.tva + " €";
    document.getElementById('actuel-final').textContent = res.actuel.final + " €";

    // Colonne MPP
    document.getElementById('mpp-rdc').textContent = "+" + res.mpp.rdc + " €";
    document.getElementById('mpp-impot').textContent = "-" + res.mpp.impot + " €";
    document.getElementById('mpp-tva').textContent = "-" + res.mpp.tva + " €";
    document.getElementById('mpp-final').textContent = res.mpp.final + " €";

    // Le Delta (Gain/Perte)
    const deltaElem = document.getElementById('delta-valeur');
    const deltaBox = document.getElementById('delta-box');

    if (res.delta >= 0) {
        deltaElem.textContent = "+" + res.delta + " €";
        deltaBox.style.backgroundColor = "#22c55e"; // Vert
    } else {
        deltaElem.textContent = res.delta + " €";
        deltaBox.style.backgroundColor = "#ef4444"; // Rouge
    }
}

// Initialisation au chargement de la page
document.addEventListener('DOMContentLoaded', function() {
    const ids = ['revenu', 'adultes', 'enfants', 'statut', 'parent_isole', 'conso'];
    ids.forEach(id => {
        const el = document.getElementById(id);
        if(el) el.addEventListener('input', lancerSimulationPA);
    });

    // Premier calcul
    lancerSimulationPA();
});