import {
  canPromoteRank,
  computeDerivedMetrics,
  formatCurrency,
  getNextRank,
  getTimeSlot,
} from '../engine/gameEngine';
import type {DistrictDefinition, LocationDefinition} from '../engine/types';

export const DISTRICTS: Record<string, DistrictDefinition> = {
  lower_harbor: {
    id: 'lower_harbor',
    name: 'Lower Harbor',
    tagline: 'Wet cobblestones, tenements, and Moretti’s dockside holdings.',
    order: 0,
  },
  harborfront: {
    id: 'harborfront',
    name: 'Harborfront',
    tagline: 'Ferry slips, late-shift diners, and steam rising off the bay.',
    order: 1,
  },
  canal_district: {
    id: 'canal_district',
    name: 'Canal District',
    tagline: 'Private gaming parlors and shuttered midnight boutiques.',
    order: 2,
  },
};

export const LOCATIONS: Record<string, LocationDefinition> = {
  apartment: {
    id: 'apartment',
    districtId: 'lower_harbor',
    name: 'Your Apartment',
    subtitle: 'Studio 4B · Walk-Up',
    description:
      'A narrow fourth-floor walk-up above damp slate roofs. The only place in town where nobody is watching.',
    travelTime: 0,
    isHome: true,
    subLocations: [
      {
        id: 'apt_room',
        locationId: 'apartment',
        name: 'Your Room',
        subtitle: 'Sleep until morning, practice posture, or sort leads.',
        actions: [
          {
            id: 'apt_sleep',
            label: 'Sleep Until Morning',
            subtitle: 'Restore full energy and let the night turn over.',
            onPerform: (ctx) => {
              ctx.state.day += 1;
              ctx.state.timeSlotIndex = 0;
              ctx.setStat('energy', ctx.state.stats.maxEnergy);
              ctx.adjustStat('willpower', 5);
              ctx.adjustStat('suspicion', -2);
              return `Woke rested on Day ${ctx.state.day}.`;
            },
          },
          {
            id: 'apt_mirror_practice',
            label: 'Drill Voice & Stride in Private',
            subtitle: 'Practice heels, vocal softness, and salon composure.',
            energyCost: 15,
            timeAdvance: 1,
            condition: (s) => s.flags.agreed_to_undercover === true,
            onPerform: (ctx) => {
              ctx.adjustStat('fem', 4);
              ctx.adjustStat('skill', 3);
              ctx.adjustStat('masc', -2);
              ctx.adjustStat('heat', 2);
              return 'Ten quiet minutes in front of the mirror leave your cadence noticeably smoother.';
            },
          },
          {
            id: 'apt_case_notes',
            label: 'Review Ledger & Promissory Note',
            subtitle: 'Study numbers and practice undercover responses.',
            energyCost: 12,
            timeAdvance: 1,
            onPerform: (ctx) => {
              ctx.adjustStat('skill', 3);
              ctx.adjustStat('willpower', 3);
              return 'You cross-check ferry times and memorize every line of your Valerie Mercer backstory.';
            },
          },
        ],
      },
      {
        id: 'apt_bathroom',
        locationId: 'apartment',
        name: 'Bathroom',
        subtitle: 'Freshen up, shave closely, and restore hygiene.',
        actions: [
          {
            id: 'apt_shower',
            label: 'Take a Hot Shower',
            subtitle: 'Wash off harbor drizzle and reset hygiene to 100.',
            timeAdvance: 1,
            onPerform: (ctx) => {
              ctx.setStat('hygiene', 100);
              ctx.adjustStat('willpower', 4);
              return 'Steam fills the tiny tile bathroom. You feel sharper afterward.';
            },
          },
          {
            id: 'apt_groom',
            label: 'Close Shave & Skincare Routine',
            subtitle: 'Keep stubble off your cheeks for close floor scrutiny.',
            energyCost: 8,
            timeAdvance: 1,
            onPerform: (ctx) => {
              ctx.adjustStat('hygiene', 20);
              ctx.adjustStat('fem', 3);
              ctx.adjustStat('attract', 3);
              ctx.adjustStat('suspicion', -2);
              return 'Warm razor passes and moisturizer leave your jawline clean and smooth.';
            },
          },
        ],
      },
      {
        id: 'apt_kitchen',
        locationId: 'apartment',
        name: 'Kitchenette & Desk',
        subtitle: 'Brew coffee, check messages, and eat a quick meal.',
        hasEventBadge: (s) =>
          (s.flags.signed_loan === true && s.flags.parent_vanished !== true) ||
          s.flags.agreed_to_meet !== true,
        actions: [
          {
            id: 'apt_coffee',
            label: 'Brew Stovetop Coffee & Toast',
            subtitle: 'Refuel before heading across the district.',
            cashCost: 5,
            timeAdvance: 1,
            condition: () => true,
            onPerform: (ctx) => {
              ctx.adjustStat('energy', 35);
              return 'Strong bitter coffee clears the fog behind your eyes.';
            },
          },
          {
            id: 'apt_check_parent_text',
            label: 'Inspect Unknown Text on Desk Phone',
            subtitle: 'Re-read the summons to Harborview Café.',
            condition: (s) =>
              s.flags.agreed_to_meet !== true && s.flags.signed_loan !== true,
            sceneId: 'scene_apartment_unknown_text',
          },
        ],
      },
    ],
  },

  cafe: {
    id: 'cafe',
    districtId: 'harborfront',
    name: 'Harborview Café',
    subtitle: 'Ferry Row · Window Tables',
    description:
      'Chipped mugs, rain-streaked glass, and dockworkers trading rumors before the evening boats depart.',
    travelTime: 1,
    unlockHint: 'Agree to meet your parent via the desk phone at Your Apartment.',
    subLocations: [
      {
        id: 'cafe_corner',
        locationId: 'cafe',
        name: 'Corner Window Table',
        subtitle: 'Rain beads along the front glass looking over the ferry slip.',
        hasEventBadge: (s) =>
          (s.flags.agreed_to_meet === true && s.flags.met_parent !== true) ||
          (s.flags.completed_first_shift === true &&
            s.flags.clara_whispers_heard !== true),
        actions: [
          {
            id: 'cafe_wait_parent',
            label: 'Wait at the Corner Table',
            subtitle: 'Watch the entrance for your parent.',
            condition: (s) =>
              s.flags.agreed_to_meet === true && s.flags.met_parent !== true,
            sceneId: 'scene_cafe_waiting',
          },
          {
            id: 'cafe_eavesdrop',
            label: 'Listen to the Canal Stevedores',
            subtitle: 'Pick up quiet dockside rumors near the potbelly stove.',
            energyCost: 12,
            timeAdvance: 1,
            condition: (s) =>
              s.flags.completed_first_shift === true &&
              s.flags.clara_whispers_heard !== true,
            sceneId: 'scene_cafe_whispers',
          },
          {
            id: 'cafe_read_paper',
            label: 'Order Drip Coffee & Watch the Slips',
            subtitle: 'Rest between errands and restore a bit of stamina.',
            cashCost: 8,
            timeAdvance: 1,
            onPerform: (ctx) => {
              ctx.adjustStat('energy', 28);
              ctx.adjustStat('willpower', 2);
              return 'A warm ceramic mug and an hour by the window steady your nerves.';
            },
          },
        ],
      },
      {
        id: 'cafe_counter',
        locationId: 'cafe',
        name: 'Espresso Counter',
        subtitle: 'Steam hisses behind chipped porcelain and glass pastry domes.',
        hasEventBadge: (s) => {
          const slot = getTimeSlot(s);
          return (
            slot !== 'Late Night' &&
            s.flags.agreed_to_undercover === true &&
            s.flags.clara_ferry_tip !== true
          );
        },
        actions: [
          {
            id: 'cafe_buy_espresso',
            label: 'Buy Iced Harbor Espresso ($14)',
            subtitle: 'Portable roast bottle (+25 Energy from Stash anytime).',
            cashCost: 14,
            onPerform: (ctx) => {
              ctx.addItem('espresso_flask', 1);
              return 'Clara slides a capped dark-glass flask across the bar.';
            },
          },
          {
            id: 'cafe_buy_tonic',
            label: 'Buy Mint & Bitters Vial ($22)',
            subtitle: 'Herbal drops (+10 Willpower, -4 Suspicion from Stash).',
            cashCost: 22,
            onPerform: (ctx) => {
              ctx.addItem('calming_tonic', 1);
              return 'Tucked safely into your coat pocket.';
            },
          },
        ],
      },
    ],
  },

  iron_anchor: {
    id: 'iron_anchor',
    districtId: 'lower_harbor',
    name: 'The Iron Anchor',
    subtitle: 'Pier 9 · Backroom Bar',
    description:
      'A low-ceilinged dock bar that does not cater to tourists. Neon buzzes over dark wood.',
    travelTime: 1,
    unlockHint: 'Summoned by Vincent Moretti after the loan defaults.',
    subLocations: [
      {
        id: 'anchor_booth',
        locationId: 'iron_anchor',
        name: 'Rear Leather Booth',
        subtitle: 'Shadowed table beneath a flickering brass lamp.',
        hasEventBadge: (s) =>
          s.flags.signed_loan === true && s.flags.met_moretti !== true,
        actions: [
          {
            id: 'anchor_meet_moretti',
            label: 'Sit Down with Vincent Moretti',
            subtitle: 'Hear the terms on your $500,000 co-signed debt.',
            condition: (s) =>
              s.flags.signed_loan === true && s.flags.met_moretti !== true,
            sceneId: 'scene_iron_anchor_terms',
          },
          {
            id: 'anchor_quiet_drink',
            label: 'Sit Over Soda & Observe the Room',
            subtitle: 'Pick up how Moretti’s collectors talk.',
            energyCost: 10,
            cashCost: 6,
            timeAdvance: 1,
            condition: (s) => s.flags.agreed_to_undercover === true,
            onPerform: (ctx) => {
              ctx.adjustStat('skill', 2);
              ctx.adjustStat('rep', 2);
              return 'Watching dockside debt brokers makes Velvet Ledger clientele easier to read.';
            },
          },
        ],
      },
    ],
  },

  harbor_office: {
    id: 'harbor_office',
    districtId: 'lower_harbor',
    name: "Moretti's Backroom",
    subtitle: 'Pier 7 · Freight Office',
    description:
      'A smoke-stale import office behind shuttered steel doors where Vincent Moretti tracks every dollar.',
    travelTime: 1,
    unlockHint: 'Agree to Vincent Moretti’s undercover arrangement.',
    subLocations: [
      {
        id: 'office_desk',
        locationId: 'harbor_office',
        name: 'Mahogany Ledger Desk',
        subtitle: 'Turn in salon intelligence to reduce your debt balance.',
        hasEventBadge: (s) =>
          (s.inventory.vault_ledger_scrap ?? 0) > 0 ||
          (s.inventory.parent_ferry_stub ?? 0) > 0 ||
          (s.inventory.vault_payout_ledger ?? 0) > 0,
        actions: [
          {
            id: 'turn_in_cipher',
            label: 'Deliver Torn Bar-Tab Cipher',
            subtitle: 'Hand over table payout codes for $2,500 debt credit + $60 cash.',
            condition: (s) => (s.inventory.vault_ledger_scrap ?? 0) > 0,
            onPerform: (ctx) => {
              ctx.removeItem('vault_ledger_scrap', 1);
              ctx.adjustStat('debt', -2500);
              ctx.adjustStat('cash', 60);
              ctx.adjustTrust('moretti', 10);
              return 'Moretti crosses a red line through your note. "Useful numbers, Mercer."';
            },
          },
          {
            id: 'turn_in_ferry_stub',
            label: 'Show Torn Coastal Ferry Ticket',
            subtitle: 'Compare coastal transit records ($1,200 debt credit).',
            condition: (s) => (s.inventory.parent_ferry_stub ?? 0) > 0,
            onPerform: (ctx) => {
              ctx.removeItem('parent_ferry_stub', 1);
              ctx.adjustStat('debt', -1200);
              ctx.adjustStat('willpower', 6);
              return 'At least now you have a pier and a departure hour for who burned you.';
            },
          },
          {
            id: 'turn_in_vault_sheet',
            label: 'Deliver Coded Salon Payout Sheet',
            subtitle: 'High-value vault evidence ($5,000 debt credit + $150 cash).',
            condition: (s) => (s.inventory.vault_payout_ledger ?? 0) > 0,
            onPerform: (ctx) => {
              ctx.removeItem('vault_payout_ledger', 1);
              ctx.adjustStat('debt', -5000);
              ctx.adjustStat('cash', 150);
              ctx.adjustTrust('moretti', 16);
              return 'Moretti studies the carbon sheet twice before locking it in his safe.';
            },
          },
          {
            id: 'office_audit_scene',
            label: 'Formal Post-Shift Briefing',
            subtitle: 'Give Moretti an official accounting of your Velvet Ledger cover.',
            condition: (s) =>
              s.shiftsCompleted >= 1 && s.flags.first_audit_done !== true,
            sceneId: 'scene_harbor_audit',
          },
        ],
      },
      {
        id: 'office_manifests',
        locationId: 'harbor_office',
        name: 'Freight File Cabinets',
        subtitle: 'Cross-reference shipping slips and learn bookmaking shorthand.',
        actions: [
          {
            id: 'study_manifests',
            label: 'Study Salon Freight Invoices',
            subtitle: 'Sharpen your eye for coded payouts.',
            energyCost: 15,
            timeAdvance: 1,
            onPerform: (ctx) => {
              ctx.adjustStat('skill', 4);
              ctx.adjustStat('rep', 2);
              return 'Liquor invoice serials tell their own story once you know what Vane signs off.';
            },
          },
        ],
      },
    ],
  },

  velvet_ledger: {
    id: 'velvet_ledger',
    districtId: 'canal_district',
    name: 'The Velvet Ledger',
    subtitle: 'Canal Street · Private Salon',
    description:
      'Helena Vane’s closed-door women-only salon. Brass sconces, roulette rails, and watchful pit stewards.',
    travelTime: 1,
    unlockHint: 'Receive the Brass Alley Keycard from Vincent Moretti.',
    subLocations: [
      {
        id: 'salon_lockers',
        locationId: 'velvet_ledger',
        name: 'Staff Locker Room',
        subtitle: 'Locker 12 bears your cover tag: VALERIE MERCER.',
        hasEventBadge: (s) => s.flags.passed_inspection !== true,
        actions: [
          {
            id: 'salon_inspection',
            label: 'Present Yourself for Matron Vane’s Inspection',
            subtitle: 'Requires Presentation 24+ (equip cover kit in Stash).',
            isLocked: (s, w) => {
              const d = computeDerivedMetrics(s, w);
              return d.presentation < 24
                ? `Presentation ${d.presentation}/24 — equip cover kit in Stash`
                : null;
            },
            condition: (s) => s.flags.passed_inspection !== true,
            sceneId: 'scene_floor_inspection',
          },
          {
            id: 'locker_practice',
            label: 'Vanity Mirror Posture & Pour Drill',
            subtitle: 'Refine balance in heels and lower floor suspicion.',
            energyCost: 14,
            timeAdvance: 1,
            onPerform: (ctx) => {
              ctx.adjustStat('fem', 5);
              ctx.adjustStat('skill', 4);
              ctx.adjustStat('suspicion', -3);
              ctx.adjustStat('heat', 2);
              return 'Every repetition makes the skirt and pumps feel less like a disguise.';
            },
          },
        ],
      },
      {
        id: 'salon_backbar',
        locationId: 'velvet_ledger',
        name: 'Brass Backbar',
        subtitle: 'Walnut shelves stacked with emerald bitters and crystal coupes.',
        hasEventBadge: (s) =>
          s.flags.passed_inspection === true && s.shiftsCompleted === 0,
        isAvailable: (s) => s.flags.agreed_to_undercover === true,
        actions: [
          {
            id: 'work_bar_shift',
            label: 'Work a Backbar Shift (Valerie Mercer)',
            subtitle:
              'Earn shift pay toward Debt + Cash tips. Open Afternoon–Late Night.',
            energyCost: 30,
            timeAdvance: 1,
            hygieneDelta: -10,
            isLocked: (s, w) => {
              const slot = getTimeSlot(s);
              if (slot === 'Morning') return 'Salon floor closed during Morning hours';
              if (s.flags.passed_inspection !== true) {
                return 'Pass Matron Vane’s Locker Room inspection first';
              }
              const d = computeDerivedMetrics(s, w);
              if (d.presentation < 24) return 'Needs Presentation 24+ to work the bar';
              return null;
            },
            sceneId: 'scene_work_shift',
          },
        ],
      },
      {
        id: 'salon_floor',
        locationId: 'velvet_ledger',
        name: 'Main Salon Floor',
        subtitle: 'Velvet roulette rails and murmured high-limit tables.',
        lockedSubtitle: 'Pass inspection & climb to Floor Server to work floor tables.',
        hasEventBadge: (s) =>
          s.shiftsCompleted >= 1 && getTimeSlot(s) === 'Late Night' && s.flags.afterhours_seen !== true,
        actions: [
          {
            id: 'work_floor_tables',
            label: 'Serve High-Roller Roulette Tables',
            subtitle: 'Higher pay & tips, chance to pocket coded bar-tab intel.',
            energyCost: 34,
            timeAdvance: 1,
            hygieneDelta: -12,
            isLocked: (s, w) => {
              const slot = getTimeSlot(s);
              if (slot === 'Morning' || slot === 'Afternoon') {
                return 'Main tables open Evening & Late Night only';
              }
              if ((w.ranks[s.rank]?.order ?? 0) < w.ranks.server.order) {
                return 'Requires Floor Server rank';
              }
              return null;
            },
            onPerform: (ctx) => {
              ctx.payShiftWage();
              ctx.adjustStat('skill', 5);
              ctx.adjustStat('fem', 3);
              ctx.adjustStat('rep', 4);
              ctx.adjustStat('heat', 5);
              if ((ctx.state.inventory.vault_ledger_scrap ?? 0) < 2) {
                ctx.addItem('vault_ledger_scrap', 1);
                return 'Slipping between tables, you pocket a discarded cipher napkin beside the roulette rail.';
              }
              return 'Smooth tray work keeps pit stewards looking elsewhere all evening.';
            },
          },
          {
            id: 'afterhours_alley_event',
            label: 'Investigate Midnight Service Door',
            subtitle: 'A hooded courier waits outside after closing.',
            condition: (s) =>
              s.shiftsCompleted >= 1 &&
              getTimeSlot(s) === 'Late Night' &&
              s.flags.afterhours_seen !== true,
            sceneId: 'scene_salon_afterhours',
          },
        ],
      },
      {
        id: 'salon_alcoves',
        locationId: 'velvet_ledger',
        name: 'Curtained Alcoves',
        subtitle: 'Upstairs velvet booths reserved for trusted dealers and hostesses.',
        lockedSubtitle: 'Requires Velvet Table Dealer rank or higher.',
        actions: [
          {
            id: 'deal_alcove_session',
            label: 'Attend a Private Booth Session',
            subtitle: 'Substantial payout + coded salon ledger intel.',
            energyCost: 38,
            timeAdvance: 1,
            hygieneDelta: -14,
            isLocked: (s, w) => {
              const slot = getTimeSlot(s);
              if (slot !== 'Evening' && slot !== 'Late Night') {
                return 'Private alcoves open Evening & Late Night only';
              }
              if ((w.ranks[s.rank]?.order ?? 0) < w.ranks.dealer.order) {
                return 'Requires Velvet Table Dealer rank';
              }
              return null;
            },
            onPerform: (ctx) => {
              ctx.payShiftWage();
              ctx.adjustStat('fem', 4);
              ctx.adjustStat('skill', 5);
              ctx.adjustStat('heat', 8);
              ctx.adjustStat('lewd', 4);
              ctx.addItem('vault_payout_ledger', 1);
              return 'Behind heavy velvet drapes, you memorize and palm a carbon payout sheet.';
            },
          },
        ],
      },
      {
        id: 'salon_office',
        locationId: 'velvet_ledger',
        name: "Matron Vane's Podium",
        subtitle: 'Check house promotion eligibility and roster standing.',
        actions: [
          {
            id: 'request_promotion',
            label: 'Request House Promotion',
            subtitle: 'Move up Matron Vane’s payroll ladder.',
            isLocked: (s, w) => {
              const next = getNextRank(s, w);
              if (!next) return 'Highest salon rank already reached';
              if (!canPromoteRank(s, w)) {
                const d = computeDerivedMetrics(s, w);
                return `Needs Fem/Pres ${next.minFem} (now ${d.presentation}), Skill ${next.minSkill} (now ${s.stats.skill}), Susp <= ${next.maxSuspicion}%`;
              }
              return null;
            },
            onPerform: (ctx) => {
              const next = getNextRank(ctx.state, ctx.world);
              if (!next) return;
              ctx.setRank(next.id);
              ctx.adjustTrust('vane', 8);
              ctx.adjustStat('rep', 6);
              return `Matron Vane notes your new title in red ink: ${next.title} (${formatCurrency(next.shiftPay)}/shift).`;
            },
          },
        ],
      },
    ],
  },

  canal_arcade: {
    id: 'canal_arcade',
    districtId: 'canal_district',
    name: 'Maison Céleste',
    subtitle: 'Canal Arcade · Tailor & Boutique',
    description:
      'A dimly lit boutique along the covered arcade specializing in silk tailoring and discreet eveningwear.',
    travelTime: 1,
    unlockHint: 'Unlocks alongside your Velvet Ledger placement.',
    subLocations: [
      {
        id: 'arcade_fitting',
        locationId: 'canal_arcade',
        name: 'Velvet Fitting Booth',
        subtitle: 'Full-length bronze mirrors and silk pins.',
        hasEventBadge: (s) => s.flags.celeste_fitting_done !== true,
        actions: [
          {
            id: 'arcade_free_fitting',
            label: 'Claim Complimentary Silk Fitting',
            subtitle: 'Madame Céleste has set aside a champagne silk headscarf.',
            condition: (s) => s.flags.celeste_fitting_done !== true,
            sceneId: 'scene_arcade_fitting',
          },
          {
            id: 'arcade_tailor_poise',
            label: 'Private Fitting & Gait Lesson ($35)',
            subtitle: 'Pin seams cleanly and trim floor suspicion.',
            cashCost: 35,
            energyCost: 12,
            timeAdvance: 1,
            onPerform: (ctx) => {
              ctx.adjustStat('fem', 5);
              ctx.adjustStat('attract', 4);
              ctx.adjustStat('suspicion', -4);
              ctx.adjustTrust('celeste', 6);
              return 'Céleste adjusts your hem by half an inch—enough to drop suspicion behind the bar.';
            },
          },
        ],
      },
      {
        id: 'arcade_showroom',
        locationId: 'canal_arcade',
        name: 'Silk & Jewelry Showroom',
        subtitle: 'Spend earned pocket Cash on salon attire & spritzes.',
        actions: [
          {
            id: 'buy_rosewater',
            label: 'Buy Bergamot Mist Atomizer ($28)',
            subtitle: 'Consumable: +20 Hygiene, +5 Attract.',
            cashCost: 28,
            onPerform: (ctx) => {
              ctx.addItem('rosewater_atomizer', 1);
              return 'Céleste wraps the slender amber vial in tissue paper.';
            },
          },
          {
            id: 'buy_wrap_top',
            label: 'Buy Mulberry Satin Wrap Top ($165)',
            subtitle: 'Top · +14 Fem, +9 Attract, -5 Suspicion.',
            cashCost: 165,
            condition: (s) => !s.wardrobe.includes('crimson_wrap_blouse'),
            onPerform: (ctx) => {
              ctx.unlockCloth('crimson_wrap_blouse');
              ctx.equipCloth('crimson_wrap_blouse');
              return 'Fitted immediately—your Stash has been updated.';
            },
          },
          {
            id: 'buy_crystal_drops',
            label: 'Buy Cut-Crystal Drop Earrings ($130)',
            subtitle: 'Accessory · +9 Fem, +8 Attract, -4 Suspicion.',
            cashCost: 130,
            condition: (s) => !s.wardrobe.includes('crystal_drops'),
            onPerform: (ctx) => {
              ctx.unlockCloth('crystal_drops');
              ctx.equipCloth('crystal_drops');
              return 'The crystal drops catch the lamplight every time you turn your head.';
            },
          },
          {
            id: 'buy_gartered_slip',
            label: 'Buy Silk Chiffon Slip ($110)',
            subtitle: 'Lingerie · +10 Fem, +7 Attract, -3 Suspicion.',
            cashCost: 110,
            condition: (s) => !s.wardrobe.includes('gartered_slip'),
            onPerform: (ctx) => {
              ctx.unlockCloth('gartered_slip');
              ctx.equipCloth('gartered_slip');
              return 'Added to your Stash under Lingerie.';
            },
          },
          {
            id: 'buy_patent_pumps',
            label: 'Buy Patent Evening Pumps ($140)',
            subtitle: 'Footwear (Bartender+) · +11 Fem, +7 Attract, -4 Suspicion.',
            cashCost: 140,
            condition: (s) => !s.wardrobe.includes('stilettos_patent'),
            onPerform: (ctx) => {
              ctx.unlockCloth('stilettos_patent');
              return 'Boxed and placed into your Wardrobe Stash.';
            },
          },
          {
            id: 'buy_midi_skirt',
            label: 'Buy Slit Velvet Midi Skirt ($185)',
            subtitle: 'Bottom (Server+) · +13 Fem, +8 Attract, -5 Suspicion.',
            cashCost: 185,
            condition: (s) => !s.wardrobe.includes('pleated_midi_skirt'),
            onPerform: (ctx) => {
              ctx.unlockCloth('pleated_midi_skirt');
              return 'Locked into your Wardrobe Stash for Floor Server promotion.';
            },
          },
        ],
      },
    ],
  },
};
