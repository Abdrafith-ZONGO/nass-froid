import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { ENTREPRISE } from "../data/entreprise";
import { LOGO_BASE64 } from "../data/logoBase64";
import { sousTotalEtape, totalDevis, totalLigneFacture, totalFacture, formaterMontant } from "./calculations";

// Palette PDF alignée sur le thème de l'application (bleu froid).
const BLEU_FONCE = [10, 61, 107];
const BLEU = [15, 95, 166];
const GIVRE = [220, 237, 246];
const GRIS_TEXTE = [91, 114, 133];
const NOIR = [20, 35, 46];

function formaterDate(dateISO) {
  if (!dateISO) return "";
  const d = new Date(dateISO);
  return d.toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" });
}

/** Dessine l'en-tête commun (logo, entreprise, titre document, numéro, date). */
function dessinerEntete(doc, { titre, numero, date }) {
  const largeurPage = doc.internal.pageSize.getWidth();

  // Bandeau bleu foncé
  doc.setFillColor(...BLEU_FONCE);
  doc.rect(0, 0, largeurPage, 34, "F");

  // Affichage du logo réel de l'entreprise dans un encadré blanc propre
  let logoX = 14;
  let textX = 14;

  try {
    if (LOGO_BASE64) {
      // Fond blanc arrondi pour le logo dans le bandeau
      doc.setFillColor(255, 255, 255);
      doc.roundedRect(12, 4, 26, 26, 3, 3, "F");
      doc.addImage(LOGO_BASE64, "JPEG", 13, 5, 24, 24);
      textX = 42;
    }
  } catch (err) {
    console.warn("Erreur lors de l'insertion du logo dans le PDF:", err);
  }

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text(ENTREPRISE.nom, textX, 13);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.text(ENTREPRISE.activite, textX, 19);
  doc.text(`${ENTREPRISE.adresse}`, textX, 24.5);
  doc.text(`${ENTREPRISE.telephone} - ${ENTREPRISE.email}`, textX, 29.5);

  // Bloc titre / numéro / date, aligné à droite
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text(titre.toUpperCase(), largeurPage - 14, 14, { align: "right" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.text(`N° ${numero}`, largeurPage - 14, 21, { align: "right" });
  doc.text(formaterDate(date), largeurPage - 14, 26.5, { align: "right" });

  doc.setTextColor(...NOIR);
}

/** Dessine le bloc "Client" sous l'en-tête. */
function dessinerClient(doc, y, { client, adresseClient }) {
  const largeurPage = doc.internal.pageSize.getWidth();
  const x = 14;
  const largeur = 85;

  doc.setFillColor(...GIVRE);
  doc.roundedRect(x, y, largeur, adresseClient ? 22 : 16, 2, 2, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(...GRIS_TEXTE);
  doc.text("CLIENT", x + 5, y + 6);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.setTextColor(...NOIR);
  doc.text(client || "-", x + 5, y + 12);

  if (adresseClient) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(...GRIS_TEXTE);
    doc.text(adresseClient, x + 5, y + 18, { maxWidth: largeur - 10 });
  }

  return y + (adresseClient ? 22 : 16) + 8;
}

/** Pied de page identique sur chaque page du document. */
function dessinerPiedDePage(doc) {
  const nbPages = doc.internal.getNumberOfPages();
  const largeurPage = doc.internal.pageSize.getWidth();
  const hauteurPage = doc.internal.pageSize.getHeight();

  for (let i = 1; i <= nbPages; i += 1) {
    doc.setPage(i);
    doc.setDrawColor(220, 232, 240);
    doc.setLineWidth(0.3);
    doc.line(14, hauteurPage - 16, largeurPage - 14, hauteurPage - 16);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(...GRIS_TEXTE);
    const mentionSiret = ENTREPRISE.siret && ENTREPRISE.siret !== "00000000000000" ? ` - SIRET ${ENTREPRISE.siret}` : "";
    doc.text(
      `${ENTREPRISE.nom}${mentionSiret} - ${ENTREPRISE.adresse}`,
      largeurPage / 2,
      hauteurPage - 11,
      { align: "center" }
    );
    doc.text(`${ENTREPRISE.telephone} - ${ENTREPRISE.email}`, largeurPage / 2, hauteurPage - 7, {
      align: "center",
    });
    doc.text(`Page ${i}/${nbPages}`, largeurPage - 14, hauteurPage - 7, { align: "right" });
  }
}

const optionsTableCommunes = {
  theme: "plain",
  styles: {
    font: "helvetica",
    fontSize: 9,
    textColor: NOIR,
    cellPadding: { top: 2.5, bottom: 2.5, left: 3, right: 3 },
    lineColor: [220, 232, 240],
    lineWidth: 0.2,
  },
  headStyles: {
    fillColor: BLEU_FONCE,
    textColor: 255,
    fontStyle: "bold",
    fontSize: 8.5,
  },
  alternateRowStyles: {
    fillColor: [244, 248, 251],
  },
};

/** Génère et télécharge le PDF d'un devis. */
/** Dessine les 2 blocs de signature (Client et Entreprise / Prestataire). */
function dessinerSignatures(doc, yInitial) {
  const hauteurPage = doc.internal.pageSize.getHeight();
  const largeurPage = doc.internal.pageSize.getWidth();

  let y = yInitial;
  if (y > hauteurPage - 55) {
    doc.addPage();
    y = 25;
  } else {
    y += 8;
  }

  const largeurBox = 85;
  const hauteurBox = 26;

  // Signature 1 : Client (À gauche)
  const xClient = 14;
  doc.setDrawColor(220, 232, 240);
  doc.setFillColor(250, 252, 255);
  doc.roundedRect(xClient, y, largeurBox, hauteurBox, 2, 2, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(...NOIR);
  doc.text("SIGNATURE DU CLIENT", xClient + 5, y + 6);

  doc.setFont("helvetica", "italic");
  doc.setFontSize(7.5);
  doc.setTextColor(...GRIS_TEXTE);
  doc.text("(Mention « Lu et approuvé » + Signature)", xClient + 5, y + 11);

  // Signature 2 : Entreprise (À droite)
  const xEntreprise = largeurPage - 14 - largeurBox;
  doc.setDrawColor(220, 232, 240);
  doc.setFillColor(250, 252, 255);
  doc.roundedRect(xEntreprise, y, largeurBox, hauteurBox, 2, 2, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(...NOIR);
  doc.text(`POUR ${ENTREPRISE.nom.toUpperCase()}`, xEntreprise + 5, y + 6);

  doc.setFont("helvetica", "italic");
  doc.setFontSize(7.5);
  doc.setTextColor(...GRIS_TEXTE);
  doc.text("(Cachet et Signature de l'entreprise)", xEntreprise + 5, y + 11);

  return y + hauteurBox;
}

/** Génère et télécharge le PDF d'un devis. */
export function genererPDFDevis(devis) {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  dessinerEntete(doc, { titre: "Devis", numero: devis.numero, date: devis.date });
  let y = dessinerClient(doc, 40, devis);

  const total = totalDevis(devis);

  (devis.etapes || []).forEach((etape, index) => {
    if (index > 0) y += 4;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(10.5);
    doc.setTextColor(...BLEU);
    doc.text(etape.nom || `Étape ${index + 1}`, 14, y + 4);

    autoTable(doc, {
      ...optionsTableCommunes,
      startY: y + 7,
      margin: { left: 14, right: 14, bottom: 22 },
      head: [["N°", "Description", "Prix", "Avance", "Solde"]],
      columnStyles: {
        0: { cellWidth: 10, halign: "center" },
        1: { cellWidth: "auto" },
        2: { cellWidth: 34, halign: "right" },
        3: { cellWidth: 34, halign: "right" },
        4: { cellWidth: 34, halign: "right" },
      },
      body: (etape.lignes || []).map((l, i) => [
        i + 1,
        l.description || "",
        formaterMontant(l.prix),
        formaterMontant(l.avance),
        formaterMontant(l.solde),
      ]),
      foot: [
        [
          { content: "Sous-total étape", colSpan: 2, styles: { halign: "right", fontStyle: "bold" } },
          {
            content: `${formaterMontant(sousTotalEtape(etape))} ${ENTREPRISE.devise}`,
            colSpan: 3,
            styles: { halign: "right", fontStyle: "bold" },
          },
        ],
      ],
      footStyles: { fillColor: GIVRE, textColor: NOIR, fontSize: 9 },
      didDrawPage: dessinerPiedDePage.bind(null, doc),
    });

    y = doc.lastAutoTable.finalY + 2;
  });

  // Bloc total général
  if (y > doc.internal.pageSize.getHeight() - 65) {
    doc.addPage();
    y = 20;
  }
  const largeurPage = doc.internal.pageSize.getWidth();
  const largeurBox = 85;
  const xBox = largeurPage - 14 - largeurBox;

  doc.setFillColor(...BLEU_FONCE);
  doc.roundedRect(xBox, y + 4, largeurBox, 16, 2, 2, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.text("TOTAL GÉNÉRAL", xBox + 5, y + 10);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text(`${formaterMontant(total)} ${ENTREPRISE.devise}`, largeurPage - 19, y + 15, {
    align: "right",
  });

  // Bloc des 2 signatures
  dessinerSignatures(doc, y + 20);

  dessinerPiedDePage(doc);
  doc.save(`${devis.numero}.pdf`);
}

/** Génère et télécharge le PDF d'une facture. */
export function genererPDFFacture(facture) {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  dessinerEntete(doc, { titre: "Facture", numero: facture.numero, date: facture.date });
  const y = dessinerClient(doc, 40, { client: facture.client });

  const total = totalFacture(facture);

  autoTable(doc, {
    ...optionsTableCommunes,
    startY: y,
    margin: { left: 14, right: 14, bottom: 30 },
    head: [["Désignation", "Qté", "P.U.", "Total"]],
    columnStyles: {
      0: { cellWidth: "auto" },
      1: { cellWidth: 18, halign: "center" },
      2: { cellWidth: 38, halign: "right" },
      3: { cellWidth: 42, halign: "right" },
    },
    body: (facture.lignes || []).map((l) => [
      l.designation || "",
      l.qte ?? "",
      formaterMontant(l.pu),
      formaterMontant(totalLigneFacture(l)),
    ]),
    foot: [
      [
        { content: "TOTAL GÉNÉRAL", colSpan: 3, styles: { halign: "right", fontStyle: "bold", fontSize: 9.5 } },
        {
          content: `${formaterMontant(total)} ${ENTREPRISE.devise}`,
          styles: { halign: "right", fontStyle: "bold", fontSize: 10.5 },
        },
      ],
    ],
    footStyles: { fillColor: BLEU_FONCE, textColor: 255 },
    didDrawPage: dessinerPiedDePage.bind(null, doc),
  });

  let yFin = doc.lastAutoTable.finalY + 8;
  if (yFin > doc.internal.pageSize.getHeight() - 65) {
    doc.addPage();
    yFin = 20;
  }

  doc.setFillColor(...GIVRE);
  doc.roundedRect(14, yFin, doc.internal.pageSize.getWidth() - 28, 16, 2, 2, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(...GRIS_TEXTE);
  doc.text("MONTANT EN LETTRES", 19, yFin + 6);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(...NOIR);
  doc.text(facture.montantLettres || "-", 19, yFin + 12, {
    maxWidth: doc.internal.pageSize.getWidth() - 38,
  });

  // Bloc des 2 signatures
  dessinerSignatures(doc, yFin + 16);

  dessinerPiedDePage(doc);
  doc.save(`${facture.numero}.pdf`);
}


