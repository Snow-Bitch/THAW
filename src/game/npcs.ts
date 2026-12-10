import type {NpcDefinition} from '../engine/types';

export const NPCS: Record<string, NpcDefinition> = {
  moretti: {
    id: 'moretti',
    name: 'Vincent Moretti',
    role: 'Creditor · Harbor Office',
    initial: 'V',
    accentColor: '#ff6b9d',
    bio: 'Patient, impeccably tailored lender who buys bad paper and turns debtors into assets.',
    scheduleSummary: ['Afternoon – Late Night', 'Pier 7 Backroom / Iron Anchor'],
    talkSceneId: 'scene_talk_moretti',
    presence: [
      {
        locationId: 'iron_anchor',
        subLocationId: 'anchor_booth',
        condition: (s) =>
          s.flags.signed_loan === true && s.flags.agreed_to_undercover !== true,
        statusText: 'Waiting in the back booth with your co-signed file open',
      },
      {
        locationId: 'harbor_office',
        subLocationId: 'office_desk',
        timeSlots: ['Afternoon', 'Evening', 'Late Night'],
        condition: (s) => s.flags.agreed_to_undercover === true,
        statusText: 'Auditing harbor manifests behind shuttered steel blinds',
      },
    ],
    getQuestHint: (s) => {
      if (s.flags.agreed_to_undercover !== true) {
        if (s.flags.signed_loan === true && s.flags.parent_vanished === true) {
          return 'Meet Moretti at The Iron Anchor (Pier 9) to settle terms.';
        }
        return null;
      }
      if ((s.inventory.vault_ledger_scrap ?? 0) > 0 || (s.inventory.vault_payout_ledger ?? 0) > 0) {
        return 'Bring recovered Salon intel to Pier 7 Backroom for debt credit.';
      }
      if (s.shiftsCompleted === 0) {
        return 'Work your first shift at The Velvet Ledger under "Valerie Mercer".';
      }
      return 'Feed salon payout intel to Moretti to cut down the $500k principal.';
    },
  },

  vane: {
    id: 'vane',
    name: 'Helena Vane',
    role: 'Matron · The Velvet Ledger',
    initial: 'H',
    accentColor: '#d4a5ff',
    bio: 'Ice-calm proprietor of Canal Street’s private women-only salon. Tolerates zero clumsiness.',
    scheduleSummary: ['Evening & Late Night', 'The Velvet Ledger'],
    talkSceneId: 'scene_talk_vane',
    presence: [
      {
        locationId: 'velvet_ledger',
        subLocationId: 'salon_office',
        timeSlots: ['Evening', 'Late Night'],
        condition: (s) => s.flags.agreed_to_undercover === true,
        statusText: 'Inspecting evening shift ledgers near the velvet curtain',
      },
    ],
    getQuestHint: (s) => {
      if (s.flags.agreed_to_undercover !== true) return null;
      if (s.flags.passed_inspection !== true) {
        return 'Reach Presentation 24 (wear cover kit) and report to the Locker Room.';
      }
      return 'Maintain low suspicion and advance through Matron Vane’s house ranks.';
    },
  },

  clara: {
    id: 'clara',
    name: 'Clara Lin',
    role: 'Barista · Harborview Café',
    initial: 'C',
    accentColor: '#00d4aa',
    bio: 'Sharp-eyed café regular who notices every ferry passenger and Canal Street rumor.',
    scheduleSummary: ['Morning – Evening', 'Harborview Café'],
    talkSceneId: 'scene_talk_clara',
    presence: [
      {
        locationId: 'cafe',
        subLocationId: 'cafe_counter',
        timeSlots: ['Morning', 'Afternoon', 'Evening'],
        statusText: 'Pulling espresso shots beside the rain-streaked glass',
      },
    ],
    getQuestHint: (s) => {
      if (s.flags.signed_loan === true && s.flags.parent_vanished !== true) {
        return 'Head back to Your Apartment to rest after the signing.';
      }
      if (s.flags.agreed_to_undercover === true && !s.flags.clara_ferry_tip) {
        return 'Talk to Clara during Morning–Evening about Canal Street ferries.';
      }
      return null;
    },
  },

  nadia: {
    id: 'nadia',
    name: 'Nadia Novak',
    role: 'Senior Dealer · Velvet Ledger',
    initial: 'N',
    accentColor: '#ffb347',
    bio: 'Veteran card dealer who knows every blind spot of the salon floor—for the right price.',
    scheduleSummary: ['Afternoon – Late Night', 'Salon Locker Room / Floor'],
    talkSceneId: 'scene_talk_nadia',
    presence: [
      {
        locationId: 'velvet_ledger',
        subLocationId: 'salon_lockers',
        timeSlots: ['Afternoon', 'Evening'],
        condition: (s) => s.flags.agreed_to_undercover === true,
        statusText: 'Fixing her French cuffs in front of the gilt corridor mirror',
      },
      {
        locationId: 'velvet_ledger',
        subLocationId: 'salon_floor',
        timeSlots: ['Late Night'],
        condition: (s) => s.flags.passed_inspection === true,
        statusText: 'Dealing quiet high-limit hands by the corner roulette rail',
      },
    ],
    getQuestHint: (s) => {
      if (s.flags.passed_inspection !== true) return null;
      return 'Talk with Nadia in the Locker Room to learn how to slip past pit stewards.';
    },
  },

  celeste: {
    id: 'celeste',
    name: 'Madame Céleste',
    role: 'Clothier · Maison Céleste',
    initial: 'M',
    accentColor: '#e598ff',
    bio: 'Discreet Canal Arcade tailor dressing actors, socialites, and people changing lives.',
    scheduleSummary: ['Morning – Evening', 'Canal Arcade'],
    talkSceneId: 'scene_talk_celeste',
    presence: [
      {
        locationId: 'canal_arcade',
        subLocationId: 'arcade_fitting',
        timeSlots: ['Morning', 'Afternoon', 'Evening'],
        condition: (s) => s.flags.agreed_to_undercover === true,
        statusText: 'Steaming silk lapels beside the velvet fitting curtain',
      },
    ],
    getQuestHint: (s) => {
      if (s.flags.agreed_to_undercover !== true) return null;
      if (s.flags.celeste_fitting_done !== true) {
        return 'Visit Maison Céleste Fitting Booth for a complimentary silk fitting.';
      }
      return 'Spend Cash tips at Maison Céleste to boost Fem & lower Suspicion.';
    },
  },
};
