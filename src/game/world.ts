import type {GameWorld} from '../engine/types';
import {CLOTHING_ITEMS, INVENTORY_ITEMS} from './items';
import {DISTRICTS, LOCATIONS} from './locations';
import {NPCS} from './npcs';
import {SCENES} from './scenes';

export const GAME_WORLD: GameWorld = {
  title: 'Velvet Ledger',
  subtitle: 'Life-Sim & Undercover Noir Progression',
  startSceneId: 'scene_apartment_unknown_text',
  initialLocationId: 'apartment',
  initialSubLocationId: 'apt_kitchen',
  initialUnlockedLocations: ['apartment'],
  initialStats: {
    debt: 0,
    cash: 65,
    masc: 40,
    fem: 10,
    attract: 8,
    energy: 85,
    maxEnergy: 100,
    hygiene: 95,
    suspicion: 0,
    skill: 12,
    willpower: 72,
    heat: 5,
    lewd: 0,
    rep: 0,
  },
  initialRank: 'outsider',
  initialEquipped: {
    top: 'worn_trench_shirt',
    bottom: 'charcoal_slacks',
    footwear: 'scuffed_oxford_shoes',
  },
  initialWardrobe: [
    'worn_trench_shirt',
    'charcoal_slacks',
    'scuffed_oxford_shoes',
  ],
  initialInventory: {},
  initialFlags: {
    playerName: '',
    cover_name: 'Valerie Mercer',
    agreed_to_undercover: false,
    early_bad_ending: false,
  },
  initialPinnedNpcs: ['moretti', 'vane', 'clara'],

  ranks: {
    outsider: {
      id: 'outsider',
      title: 'Indebted',
      order: 0,
      shiftPay: 0,
      cashTips: 0,
      minFem: 0,
      minSkill: 0,
      maxSuspicion: 100,
      description: 'Marked on Moretti’s ledger with no salon standing yet.',
      perks: ['Free roam across Lower Harbor & Harborfront'],
    },
    bartender: {
      id: 'bartender',
      title: 'Backbar Apprentice',
      order: 1,
      shiftPay: 650,
      cashTips: 45,
      minFem: 24,
      minSkill: 12,
      maxSuspicion: 65,
      description: 'Tends the polished mahogany backbar during Afternoon–Late Night.',
      perks: ['$650/shift debt reduction', '$45 cash tips per shift'],
    },
    server: {
      id: 'server',
      title: 'Floor Server',
      order: 2,
      shiftPay: 1100,
      cashTips: 80,
      minFem: 40,
      minSkill: 24,
      maxSuspicion: 55,
      description: 'Carries crystal trays across main roulette and blackjack tables.',
      perks: ['$1,100/shift debt reduction', '$80 cash tips + Main Floor shifts'],
    },
    dealer: {
      id: 'dealer',
      title: 'Velvet Table Dealer',
      order: 3,
      shiftPay: 1850,
      cashTips: 135,
      minFem: 60,
      minSkill: 42,
      maxSuspicion: 45,
      description: 'Deals high-limit hands inside curtained upstairs booths.',
      perks: ['$1,850/shift debt reduction', '$135 cash tips + Alcove Vault intel'],
    },
    hostess: {
      id: 'hostess',
      title: 'Private Salon Hostess',
      order: 4,
      shiftPay: 3000,
      cashTips: 210,
      minFem: 78,
      minSkill: 60,
      maxSuspicion: 35,
      description: 'Trusted inner-sanctum attendant to Vane’s high-stakes clientele.',
      perks: ['$3,000/shift debt reduction', '$210 cash tips + Full salon clearance'],
    },
  },

  districts: DISTRICTS,
  locations: LOCATIONS,
  clothing: CLOTHING_ITEMS,
  items: INVENTORY_ITEMS,
  npcs: NPCS,
  scenes: SCENES,

  initialPhone: {
    parent_number: {
      unread: 0,
      messages: [
        {
          id: 'parent_old_1',
          sender: 'npc',
          text: 'Clinic took my card on file. Leaving on the evening ferry—do not come looking for me.',
          timestamp: 'Archive',
        },
      ],
      pendingReplyIds: [],
    },
  },

  contacts: {
    moretti: {
      id: 'moretti',
      name: 'Vincent Moretti',
      role: 'Creditor · Pier 7',
      avatarInitial: 'V',
      accentColor: '#ff6b9d',
    },
    vane: {
      id: 'vane',
      name: 'Helena Vane',
      role: 'Matron · Velvet Ledger',
      avatarInitial: 'H',
      accentColor: '#d4a5ff',
    },
    clara: {
      id: 'clara',
      name: 'Clara Lin',
      role: 'Barista · Harborview Café',
      avatarInitial: 'C',
      accentColor: '#00d4aa',
    },
    parent_number: {
      id: 'parent_number',
      name: 'Unknown (Blocked)',
      role: 'Estranged Parent Line',
      avatarInitial: '?',
      accentColor: '#6b6080',
    },
  },

  phoneMessages: {
    moretti_prep_ping: {
      id: 'moretti_prep_ping',
      contactId: 'moretti',
      text: 'Alley keycard cleared at the rear door. Put on the Valerie Mercer cover kit from your Stash before Helena Vane inspects the lockers.',
      replyIds: ['moretti_prep_compliant', 'moretti_prep_guarded'],
    },
    moretti_after_shift: {
      id: 'moretti_after_shift',
      contactId: 'moretti',
      text: 'First shift logged. Did you pull anything concrete off the main rail tonight?',
      replyIds: ['moretti_report_napkin', 'moretti_report_quiet'],
    },
  },

  phoneReplies: {
    moretti_prep_compliant: {
      id: 'moretti_prep_compliant',
      label: 'Acknowledge & check in',
      text: 'Inside the service corridor now. Dressing in the cover kit before roll call.',
      onSelect: (ctx) => {
        ctx.adjustStat('suspicion', -2);
        ctx.adjustTrust('moretti', 4);
      },
      npcFollowUp: 'Good. Keep your eyes open and your tone soft.',
    },
    moretti_prep_guarded: {
      id: 'moretti_prep_guarded',
      label: 'Warn him off pinging inside the club',
      text: 'Stop texting this burner while I am past Vane’s alley door.',
      onSelect: (ctx) => {
        ctx.adjustStat('willpower', 3);
        ctx.adjustStat('suspicion', 2);
      },
      npcFollowUp: 'Then earn your silence and bring me ledger sheets.',
    },
    moretti_report_napkin: {
      id: 'moretti_report_napkin',
      label: 'Send summary of the bar-tab cipher',
      text: 'Picked up three four-digit payout codes off a regular’s rail napkin.',
      condition: (s) => (s.inventory.vault_ledger_scrap ?? 0) > 0,
      onSelect: (ctx) => {
        ctx.adjustStat('debt', -350);
        ctx.adjustStat('suspicion', -2);
        ctx.setFlag('shared_napkin_phone', true);
      },
      npcFollowUp: 'Worth $350 off your note. Bring the physical scrap to Pier 7 for full credit.',
    },
    moretti_report_quiet: {
      id: 'moretti_report_quiet',
      label: 'Play down your findings for tonight',
      text: 'Quiet night pouring bitters. Still learning the staff cadence.',
      onSelect: (ctx) => {
        ctx.adjustStat('willpower', 2);
        ctx.setFlag('hid_napkin_phone', true);
      },
      npcFollowUp: 'Do not stall on me, Mercer. Tomorrow night I expect results.',
    },
  },

  storyArcs: [
    {
      id: 'arc_debt',
      title: 'The Co-Signed Debt',
      subtitle: 'Unravel the forged clinic brochure and survive Moretti’s books.',
      steps: [
        {
          id: 'step_unknown_text',
          title: 'Answer the Unknown Number',
          description: 'Read the text at Your Apartment and agree to Harborview Café.',
          isCompleted: (s) => s.flags.agreed_to_meet === true,
          isAvailable: () => true,
          triggerLocationId: 'apartment',
        },
        {
          id: 'step_cafe_meeting',
          title: 'Meet at Harborview Café',
          description: 'Travel to Harborfront and hear out your estranged parent.',
          isCompleted: (s) => s.flags.signed_loan === true,
          isAvailable: (s) => s.flags.agreed_to_meet === true,
          triggerLocationId: 'cafe',
        },
        {
          id: 'step_week_later',
          title: 'Return Home & Rest',
          description: 'Return to Your Apartment after the notary signing.',
          isCompleted: (s) => s.flags.parent_vanished === true,
          isAvailable: (s) => s.flags.signed_loan === true,
          triggerLocationId: 'apartment',
        },
        {
          id: 'step_iron_anchor',
          title: 'Meet Vincent Moretti at The Iron Anchor',
          description: 'Travel to Pier 9 in Lower Harbor to face the $500,000 note.',
          isCompleted: (s) => s.flags.agreed_to_undercover === true,
          isAvailable: (s) => s.flags.parent_vanished === true,
          triggerLocationId: 'iron_anchor',
        },
      ],
    },
    {
      id: 'arc_salon',
      title: 'Undercover at The Velvet Ledger',
      subtitle: 'Build Presentation, earn promotions, and crack Helena Vane’s private vault.',
      steps: [
        {
          id: 'step_dress_up',
          title: 'Put on Cover Kit & Pass Inspection',
          description:
            'Equip your Stash cover outfit to hit Presentation 24, then report to the Staff Locker Room.',
          isCompleted: (s) => s.flags.passed_inspection === true,
          isAvailable: (s) => s.flags.agreed_to_undercover === true,
          triggerLocationId: 'velvet_ledger',
        },
        {
          id: 'step_first_shift',
          title: 'Complete Your First Backbar Shift',
          description:
            'Work the Brass Backbar (Afternoon–Late Night) to earn debt pay, Cash tips, and your first lead.',
          isCompleted: (s) => s.shiftsCompleted >= 1,
          isAvailable: (s) => s.flags.passed_inspection === true,
          triggerLocationId: 'velvet_ledger',
        },
        {
          id: 'step_boutique',
          title: 'Visit Maison Céleste for a Silk Fitting',
          description:
            'Claim Madame Céleste’s complimentary headscarf and upgrade your evening attire.',
          isCompleted: (s) => s.flags.celeste_fitting_done === true,
          isAvailable: (s) => s.flags.agreed_to_undercover === true,
          triggerLocationId: 'canal_arcade',
        },
        {
          id: 'step_promote_server',
          title: 'Advance to Floor Server (Pres 40 · Skill 24)',
          description:
            'Practice in the Locker Room or Studio, then request promotion at Matron Vane’s podium.',
          isCompleted: (s) =>
            s.rank === 'server' || s.rank === 'dealer' || s.rank === 'hostess',
          isAvailable: (s) => s.flags.passed_inspection === true,
          triggerLocationId: 'velvet_ledger',
        },
      ],
    },
  ],

  arrivalTriggers: [
    {
      id: 'trig_cafe_waiting',
      locationId: 'cafe',
      sceneId: 'scene_cafe_waiting',
      once: true,
      priority: 30,
      condition: (s) =>
        s.flags.agreed_to_meet === true && s.flags.met_parent !== true,
    },
    {
      id: 'trig_week_later',
      locationId: 'apartment',
      sceneId: 'scene_apartment_week_later',
      once: true,
      priority: 30,
      condition: (s) =>
        s.flags.signed_loan === true && s.flags.parent_vanished !== true,
    },
    {
      id: 'trig_iron_anchor_terms',
      locationId: 'iron_anchor',
      sceneId: 'scene_iron_anchor_terms',
      once: true,
      priority: 30,
      condition: (s) =>
        s.flags.signed_loan === true && s.flags.met_moretti !== true,
    },
  ],

  tips: [
    {
      id: 'tip_presentation',
      title: 'Presentation = Fem + Outfit',
      text: 'Salon suspicion and rank checks read your combined Presentation (base Fem plus equipped Stash clothing bonuses).',
    },
    {
      id: 'tip_energy_hygiene',
      title: 'Energy & Hygiene',
      text: 'Working salon shifts spends Energy and lowers Hygiene. Shower or sleep at Your Apartment—or sip Harborview coffee between shifts.',
    },
    {
      id: 'tip_cash_vs_debt',
      title: 'Pocket Cash vs. Debt',
      text: 'Your base shift wage goes directly toward Vincent Moretti’s debt ledger, while floor tips enter your pocket Cash to buy boutique silk at Maison Céleste.',
    },
    {
      id: 'tip_npc_hours',
      title: 'NPC Hours & Locations',
      text: 'Characters keep schedules: Clara pours Morning–Evening; Helena Vane walks The Velvet Ledger Evening & Late Night; Moretti opens Pier 7 Afternoon–Late Night.',
    },
  ],
};
