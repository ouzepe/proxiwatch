import type { MissingReport } from '@proxiwatch/shared';

import { atTime } from './time';

export const mockMissingReports: MissingReport[] = [
  {
    id: 'm-thomas',
    firstName: 'Thomas',
    lastName: null,
    age: 16,
    summary: 'Vu pour la dernière fois près de la gare Part-Dieu',
    physicalDescription: 'Cheveux bruns · 1,75 m · veste noire',
    description: 'Thomas porte une veste noire, un jean et des baskets blanches. Il a quitté le lycée en fin d’après-midi sans rentrer chez lui.',
    extraInfo: null,
    photoUrl: null,
    lastSeenAt: atTime(18, 40, 1),
    lastSeenLabel: 'Gare Part-Dieu, Lyon 3e',
    lastSeenPosition: { lat: 45.7606, lng: 4.8594 },
    searchRadiusKm: 2,
    distanceM: 1200,
    status: 'searching',
  },
  {
    id: 'm-rose',
    firstName: 'Rose',
    lastName: null,
    age: 82,
    summary: 'Partie à pied de la rue Garibaldi, manteau bleu',
    physicalDescription: 'Cheveux blancs · 1,60 m · manteau bleu',
    description: 'Rose peut paraître désorientée. Elle porte un manteau bleu marine, un pantalon beige et un sac en toile. Elle est partie à pied de son domicile en direction du parc.',
    extraInfo: null,
    photoUrl: null,
    lastSeenAt: atTime(9, 15),
    lastSeenLabel: 'Rue Garibaldi, Lyon 3e',
    lastSeenPosition: { lat: 45.7579, lng: 4.8519 },
    searchRadiusKm: 2,
    distanceM: 600,
    status: 'searching',
  },
  {
    id: 'm-noah',
    firstName: 'Noah',
    lastName: null,
    age: 9,
    summary: 'Parc Bazin, sweat rouge et casquette grise',
    physicalDescription: 'Cheveux châtains · 1,30 m · sweat rouge',
    description: 'Noah porte un sweat rouge, une casquette grise et un pantalon de jogging noir. Il jouait au parc Bazin avant de disparaître.',
    extraInfo: null,
    photoUrl: null,
    lastSeenAt: atTime(13, 5),
    lastSeenLabel: 'Parc Bazin, Lyon 3e',
    lastSeenPosition: { lat: 45.7538, lng: 4.8641 },
    searchRadiusKm: 2,
    distanceM: 1800,
    status: 'searching',
  },
];

/** Annonces affichées sur la carte (Rose, près de chez l'utilisatrice). */
export const mockMissingOnMap = mockMissingReports.filter((m) => m.id === 'm-rose');
