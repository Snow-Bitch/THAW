import {computeDerivedMetrics} from '../engine/gameEngine';
import type {SceneDefinition} from '../engine/types';

export const SCENES: Record<string, SceneDefinition> = {
  scene_apartment_unknown_text: {
    id: 'scene_apartment_unknown_text',
    title: 'Unknown Number',
    arcId: 'arc_debt',
    locationId: 'apartment',
    summary: 'A sudden message from a stranger claiming to be your parent.',
    skippable: true,
    entryBeatId: 'buzz',
    beats: {
      buzz: {
        id: 'buzz',
        speakerName: 'Narration',
        locationLabel: 'Your Apartment · Lower Harbor',
        paragraphs: [
          'Rain ticks against the single fourth-floor window. Last night’s takeout box sits cold beside the scuffed kitchenette counter.',
          'Your phone buzzes against the laminate wood. An unknown local number—one message, then another before you even lift the glass.',
        ],
        onEnter: (ctx) => {
          ctx.setFlag('read_parent_text', true);
        },
        nextBeatId: 'messages',
      },
      messages: {
        id: 'messages',
        speakerName: 'Unknown Number',
        speakerRole: 'SMS Thread',
        locationLabel: 'Studio 4B · Desk Phone',
        paragraphs: [
          '“I know it’s been years. I don’t have the right to ask for anything.”',
          '“The doctors gave me a number. It isn’t a good one. Please—just coffee. Harborview Café, this afternoon. Corner table by the window.”',
          'The phrasing is careful, almost practiced—like someone rehearsing how to sound human again.',
        ],
        choices: [
          {
            id: 'reply_yes',
            label: 'Reply that you will meet at Harborview Café',
            hint: 'Unlocks Harborview Café on your Harborfront map',
            nextBeatId: 'agreed',
          },
          {
            id: 'reply_who',
            label: 'Ask who is texting before deciding',
            nextBeatId: 'asked_who',
          },
          {
            id: 'ignore_for_now',
            label: 'Set the phone down and stay inside for now',
            onChoose: (ctx) => {
              ctx.setFlag('saw_parent_invite', true);
            },
          },
        ],
      },
      asked_who: {
        id: 'asked_who',
        speakerName: 'Unknown Number',
        speakerRole: 'Instant Reply',
        locationLabel: 'Studio 4B · Desk Phone',
        paragraphs: [
          'You type two words: “Who is this?”',
          'Three dots jump immediately. “It’s me. Your parent. I don’t expect you to believe that over text. Just come. If you look at my face and want to walk out, walk out.”',
        ],
        choices: [
          {
            id: 'agree_after_who',
            label: 'Send a short confirmation',
            hint: 'Unlocks Harborview Café',
            nextBeatId: 'agreed',
          },
          {
            id: 'decline_now',
            label: 'Put the phone face-down',
            onChoose: (ctx) => {
              ctx.setFlag('saw_parent_invite', true);
            },
          },
        ],
      },
      agreed: {
        id: 'agreed',
        speakerName: 'Narration',
        locationLabel: 'Your Apartment · Lower Harbor',
        onEnter: (ctx) => {
          ctx.setFlag('agreed_to_meet', true);
          ctx.unlockLocation('cafe');
        },
        paragraphs: [
          'You tap out a brief “I’ll be there” and hit send.',
          'Harborview Café is now unlocked in the Harborfront district—fifteen minutes on foot via Map when you are ready to head out.',
        ],
        continueLabel: 'Return to Apartment',
      },
    },
  },

  scene_cafe_waiting: {
    id: 'scene_cafe_waiting',
    title: 'Corner Table by the Window',
    arcId: 'arc_debt',
    locationId: 'cafe',
    summary: 'Waiting at Harborview Café before the signing.',
    skippable: false,
    entryBeatId: 'wait',
    beats: {
      wait: {
        id: 'wait',
        speakerName: 'Narration',
        locationLabel: 'Harborview Café · Harborfront',
        onEnter: (ctx) => {
          ctx.setFlag('arrived_cafe', true);
        },
        paragraphs: [
          'You take the scratched oak booth by the rain-fogged glass. Twenty minutes pass, then thirty.',
          'The brass shop bell rings. Someone steps inside shaking water from an old wool coat, scans the room, and freezes when their eyes lock on yours.',
          'They take a tentative step toward the booth and speak your name across the quiet café.',
        ],
        inputPrompt: {
          flagKey: 'playerName',
          label: 'What do they call you?',
          placeholder: 'Enter your given name',
          buttonLabel: 'Answer',
          defaultValue: 'Alex',
          nextBeatId: 'reunion',
        },
      },
      reunion: {
        id: 'reunion',
        speakerName: 'Estranged Parent',
        speakerRole: 'Corner Booth',
        locationLabel: 'Harborview Café · Harborfront',
        onEnter: (ctx) => {
          ctx.setFlag('met_parent', true);
        },
        paragraphs: [
          '“{{playerName}}.”',
          'Up close they look thinner than memory, tired around the eyes, hands tucked tight around nothing on the table. For ten minutes the conversation skirts around rented flats and winter heat.',
          'Then the polite armor runs dry.',
        ],
        choices: [
          {
            id: 'let_silence',
            label: 'Let the silence draw out',
            nextBeatId: 'the_ask',
          },
          {
            id: 'why_now',
            label: 'Ask why they waited years to call',
            nextBeatId: 'why_now_beat',
          },
        ],
      },
      why_now_beat: {
        id: 'why_now_beat',
        speakerName: 'Estranged Parent',
        speakerRole: 'Corner Booth',
        locationLabel: 'Harborview Café · Harborfront',
        paragraphs: [
          'They stare at the drizzle beading down the glass. “Pride. Shame. I told myself I’d return once I had something better to offer than an empty apology. Then the diagnosis came back.”',
        ],
        nextBeatId: 'the_ask',
      },
      the_ask: {
        id: 'the_ask',
        speakerName: 'Estranged Parent',
        speakerRole: 'Corner Booth',
        locationLabel: 'Harborview Café · Harborfront',
        onEnter: (ctx) => {
          ctx.setFlag('heard_cancer', true);
        },
        paragraphs: [
          'A glossy clinical brochure slides across the wood. Experimental oncology wing. Soft lighting. Serious numbers.',
          '“Five hundred thousand covers the full protocol up front,” they say softly. “The private lender won’t touch another signature under my name. They only need a clean co-signer—someone with years ahead of them. We can sign over the dry cleaner two streets down today.”',
        ],
        choices: [
          {
            id: 'go_sign',
            label: 'Walk with them to the notary office',
            hint: 'Co-signs $500,000 note',
            nextBeatId: 'notary',
          },
          {
            id: 'sleep_on_it',
            label: 'Ask for one night to think before signing',
            nextBeatId: 'hesitate_beat',
          },
        ],
      },
      hesitate_beat: {
        id: 'hesitate_beat',
        speakerName: 'Narration',
        locationLabel: 'Harborview Café · Harborfront',
        paragraphs: [
          '“Of course,” they reply too quickly, leaving the slick brochure beside your empty mug. Yet by eight the next morning guilt wins out—and you meet them under the notary stairwell anyway.',
        ],
        nextBeatId: 'notary',
      },
      notary: {
        id: 'notary',
        speakerName: 'Narration',
        locationLabel: 'Notary Stairwell · Harborfront',
        onEnter: (ctx) => {
          ctx.setFlag('signed_loan', true);
          ctx.setStat('debt', 500000);
          ctx.addItem('promissory_note', 1);
        },
        paragraphs: [
          'The lender’s courier wears gray wool and never raises his eyes above your collar. Pages turn quickly; default clauses blur under fluorescent hum.',
          'You sign at the bottom line. Outside, your parent hugs you once—hard and fast—and walks toward the Pier 4 ferry slip before the drizzle hides their coat.',
          'Head back to Your Apartment to rest—though seven quiet days are about to pass.',
        ],
        continueLabel: 'Return to Café',
      },
    },
  },

  scene_apartment_week_later: {
    id: 'scene_apartment_week_later',
    title: 'One Week of Silence',
    arcId: 'arc_debt',
    locationId: 'apartment',
    summary: 'Seven days later, the clinic turns out to be fake and Vincent Moretti texts.',
    skippable: true,
    entryBeatId: 'silence',
    beats: {
      silence: {
        id: 'silence',
        speakerName: 'Narration',
        locationLabel: 'Your Apartment · One Week Later',
        onEnter: (ctx) => {
          ctx.setFlag('parent_vanished', true);
          ctx.state.day += 7;
          ctx.state.timeSlotIndex = 2; // Evening
          ctx.unlockLocation('iron_anchor');
        },
        paragraphs: [
          'Seven days without a call. The clinic address on the brochure belongs to a shuttered print shop; coastal ferry manifests list nobody under their name.',
          'Your phone buzzes sharply across the table.',
        ],
        nextBeatId: 'moretti_sms',
      },
      moretti_sms: {
        id: 'moretti_sms',
        speakerName: 'V. Moretti',
        speakerRole: 'New Number',
        locationLabel: 'Your Apartment · Evening',
        onEnter: (ctx) => {
          ctx.receiveMessage(
            'moretti',
            'We need to talk about the half-million on my books. Iron Anchor, Pier 9. Tonight. Come alone.',
          );
        },
        paragraphs: [
          '“We need to talk about the half-million on my books. Iron Anchor, Pier 9. Tonight. Come alone.”',
          'You open the old parent thread and try texting them once—twice. Both bounce back as blocked.',
          'The Iron Anchor (Lower Harbor) is now marked on your city Map.',
        ],
        continueLabel: 'Put Phone Down',
      },
    },
  },

  scene_iron_anchor_terms: {
    id: 'scene_iron_anchor_terms',
    title: 'Collection Terms',
    arcId: 'arc_debt',
    locationId: 'iron_anchor',
    summary: 'Vincent Moretti lays out your debt and undercover assignment.',
    skippable: false,
    entryBeatId: 'booth',
    beats: {
      booth: {
        id: 'booth',
        speakerName: 'Vincent Moretti',
        speakerRole: 'Back Booth · Pier 9',
        locationLabel: 'The Iron Anchor · Lower Harbor',
        onEnter: (ctx) => {
          ctx.setFlag('met_moretti', true);
        },
        paragraphs: [
          'Moretti doesn’t rise when you slide across the leather bench. A beige folder rests beside an untouched rocks glass—your signature gleaming on the top sheet.',
          '“Your parent took five hundred thousand in cashier’s checks onto an unmanifested ferry,” he says mildly. “The oncology wing is a mail drop. I don’t chase ghosts. I collect from the live signature: {{debt | currency}}.”',
        ],
        nextBeatId: 'proposal',
      },
      proposal: {
        id: 'proposal',
        speakerName: 'Vincent Moretti',
        speakerRole: 'Creditor',
        locationLabel: 'The Iron Anchor · Pier 9',
        paragraphs: [
          'He slides over a Canal Street sketch stamped with an embossed crest: The Velvet Ledger.',
          '“Helena Vane runs a closed-door women’s salon across the canal. Serious payouts. None of my enforcers can walk past those brass doors. You can—under a cover identity, working your way up the floor from backbar to private booths.”',
          '“Bring me every payout cipher, VIP name, and weakness you uncover. Or I settle the principal off-book in quieter markets. You have good baseline metrics.”',
        ],
        choices: [
          {
            id: 'accept_deal',
            label: 'Agree to work undercover at The Velvet Ledger',
            hint: 'Unlocks Salon, Moretti’s Backroom, Maison Céleste & Cover Kit',
            nextBeatId: 'accepted',
          },
          {
            id: 'refuse_deal',
            label: 'Refuse him outright and stand up to leave',
            hint: 'Dangerous — Moretti does not bluff',
            nextBeatId: 'refused',
          },
        ],
      },
      accepted: {
        id: 'accepted',
        speakerName: 'Vincent Moretti',
        speakerRole: 'Creditor',
        locationLabel: 'The Iron Anchor · Pier 9',
        onEnter: (ctx) => {
          ctx.setFlag('agreed_to_undercover', true);
          ctx.unlockLocation('velvet_ledger');
          ctx.unlockLocation('harbor_office');
          ctx.unlockLocation('canal_arcade');
          ctx.addItem('fake_id_valerie', 1);
          ctx.addItem('service_keycard', 1);
          ctx.unlockCloth('ivory_silk_blouse');
          ctx.unlockCloth('obsidian_pencil_skirt');
          ctx.unlockCloth('kitten_heel_pumps');
          ctx.unlockCloth('pearl_studs');
          ctx.unlockCloth('lace_camisole');
          ctx.setRank('bartender');
          ctx.adjustStat('cash', 85);
          ctx.triggerMessage('moretti_prep_ping');
        },
        paragraphs: [
          'Moretti nods once as if ticking an ink column. A heavy cedar garment box slides across the wood alongside a laminated municipal ID.',
          '“As of tonight you’re Valerie Mercer—quiet hotel bartender looking for late hours. Put on the kit in your Stash before Helena Vane inspects the alley lockers. And don’t miss a drop-in at Pier 7.”',
          'Unlocked in your Stash: Tailored Ivory Silk Blouse, High-Waist Skirt, Kitten Heels, Pearl Studs & Underlayer, plus $85 starter expense cash.',
        ],
        continueLabel: 'Take the Cedar Box & Leave',
      },
      refused: {
        id: 'refused',
        speakerName: 'Narration',
        locationLabel: 'Pier 9 Service Alley',
        onEnter: (ctx) => {
          ctx.setFlag('early_bad_ending', true);
          ctx.markGameOver('Principal Recovered — Refused Moretti’s Terms');
        },
        paragraphs: [
          'Moretti closes the folder without raising his voice. “I gave you the civilized route. Remember that.”',
          'Two quiet men detach from the bar rail before you reach the wet alley outside. The debt is cleared by morning. You are not.',
        ],
      },
    },
  },

  scene_floor_inspection: {
    id: 'scene_floor_inspection',
    title: "Matron Vane's Inspection",
    arcId: 'arc_salon',
    locationId: 'velvet_ledger',
    summary: 'Passing Helena Vane’s eye before your first backbar shift.',
    skippable: false,
    entryBeatId: 'inspection',
    beats: {
      inspection: {
        id: 'inspection',
        speakerName: 'Helena Vane',
        speakerRole: 'Matron · The Velvet Ledger',
        locationLabel: 'Velvet Salon Floor · Pre-Opening',
        image: '/src/assets/images/velvet_salon_interior_1796929151763.jpg',
        paragraphs: (s, w) => {
          const d = computeDerivedMetrics(s, w);
          const note =
            d.presentation >= 38
              ? 'Her slate-gray gaze travels smoothly from your silk collar to your pumps without a flicker of doubt.'
              : 'Her eyes linger half a second longer than comfortable across your shoulders before returning to the silver clipboard.';
          return [
            'Emerald decanters catch warm brass light along the curved walnut rail. Matron Helena Vane checks your name against her clipboard.',
            `“Valerie Mercer. Your lounge references check out—barely. Current presentation is ${d.presentation}/100. Tell me why a quiet hotel pourer wants midnight hours behind brass curtains.”`,
            note,
          ];
        },
        choices: [
          {
            id: 'poised_smile',
            label: 'Offer a poised smile and cite quiet private-cellar hours',
            onChoose: (ctx) => {
              ctx.setFlag('passed_inspection', true);
              ctx.adjustStat('skill', 4);
              ctx.adjustStat('suspicion', -4);
              ctx.adjustStat('heat', 4);
              ctx.adjustTrust('vane', 6);
            },
            nextBeatId: 'approved',
          },
          {
            id: 'lower_eyes',
            label: 'Keep your gaze low and say you need reliable evening pay',
            onChoose: (ctx) => {
              ctx.setFlag('passed_inspection', true);
              ctx.adjustStat('willpower', 3);
              ctx.adjustStat('suspicion', 1);
            },
            nextBeatId: 'approved',
          },
        ],
      },
      approved: {
        id: 'approved',
        speakerName: 'Helena Vane',
        speakerRole: 'Matron',
        locationLabel: 'Velvet Salon Floor',
        paragraphs: [
          '“Don’t spill bitters on my brass rail, Valerie, and don’t linger near private booths before you earn the ribbon. Backbar opens immediately.”',
          'You are now cleared to work shifts at the Brass Backbar in The Velvet Ledger.',
        ],
        continueLabel: 'Step Behind the Rail',
      },
    },
  },

  scene_work_shift: {
    id: 'scene_work_shift',
    title: 'Behind the Brass Rail',
    arcId: 'arc_salon',
    locationId: 'velvet_ledger',
    summary: 'Pouring crystal coupes under floor scrutiny while gathering quiet leads.',
    skippable: true,
    entryBeatId: 'pour',
    beats: {
      pour: {
        id: 'pour',
        speakerName: 'Narration',
        locationLabel: 'Brass Backbar · The Velvet Ledger',
        image: '/src/assets/images/velvet_salon_interior_1796929151763.jpg',
        onEnter: (ctx) => {
          ctx.payShiftWage();
          ctx.setFlag('completed_first_shift', true);
          ctx.adjustStat('skill', 4);
          ctx.adjustStat('fem', 3);
          ctx.adjustStat('rep', 3);
          ctx.adjustStat('heat', 4);
          if (ctx.state.shiftsCompleted === 1) {
            ctx.addItem('vault_ledger_scrap', 1);
            ctx.triggerMessage('moretti_after_shift');
          }
        },
        paragraphs: (s, w) => {
          const d = computeDerivedMetrics(s, w);
          return [
            'Heavy velvet curtains part on the hour. Crystal clinks against dry roulette whirs while every motion behind the rail stays measured and graceful.',
            d.effectiveSuspicion >= 30
              ? `Twice during the rush a pit steward leans near your elbow—at ${d.effectiveSuspicion}% suspicion, you cannot afford sloppy posture.`
              : `Under warm sconces, your poised pour draws zero second glances (Suspicion: ${d.effectiveSuspicion}%).`,
            'When closing chimes ring, a sealed pay slip cuts your debt ledger—and you pocket a damp cocktail napkin scribbled with table payout ciphers.',
          ];
        },
        continueLabel: 'Clock Out to Locker Room',
      },
    },
  },

  scene_cafe_whispers: {
    id: 'scene_cafe_whispers',
    title: 'Harbor Stevedore Rumors',
    arcId: 'arc_salon',
    locationId: 'cafe',
    summary: 'Overhearing Canal Street supply crates near the espresso counter.',
    skippable: true,
    entryBeatId: 'stoveside',
    beats: {
      stoveside: {
        id: 'stoveside',
        speakerName: 'Narration',
        locationLabel: 'Harborview Café · Stove Booth',
        onEnter: (ctx) => {
          ctx.setFlag('clara_whispers_heard', true);
          ctx.adjustStat('skill', 3);
          ctx.addItem('calming_tonic', 1);
        },
        paragraphs: [
          'Two off-shift stevedores nursing black coffees mutter about numbered liquor crates marked for Canal Street’s rear alley—and an unmarked car that leaves before dawn.',
          'Before slipping back into the rain, Clara discreetly drops an apothecary vial beside your sleeve. “You look stretched thin. Keep your hands steady.”',
        ],
        continueLabel: 'Pocket the Vial',
      },
    },
  },

  scene_harbor_audit: {
    id: 'scene_harbor_audit',
    title: 'First Shift Accounting',
    arcId: 'arc_debt',
    locationId: 'harbor_office',
    summary: 'Moretti audits your first week inside Helena Vane’s doors.',
    skippable: true,
    entryBeatId: 'audit',
    beats: {
      audit: {
        id: 'audit',
        speakerName: 'Vincent Moretti',
        speakerRole: 'Creditor · Pier 7',
        locationLabel: "Moretti's Backroom",
        onEnter: (ctx) => {
          ctx.setFlag('first_audit_done', true);
          ctx.adjustStat('debt', -450);
          ctx.adjustStat('rep', 4);
        },
        paragraphs: [
          'Moretti taps the velvet ink column next to your cover alias. “You walked past Vane’s curtain without blowing the cover. That puts $450 credit directly against your interest.”',
          '“Keep leveling up behind that bar. The vault paperwork lives upstairs with her dealers and private hostesses—not beside the wash sink.”',
        ],
        continueLabel: 'Finish Report',
      },
    },
  },

  scene_salon_afterhours: {
    id: 'scene_salon_afterhours',
    title: 'Late-Night Service Alley',
    arcId: 'arc_salon',
    locationId: 'velvet_ledger',
    summary: 'A stray parcel behind the rear door after midnight.',
    skippable: true,
    entryBeatId: 'alley',
    beats: {
      alley: {
        id: 'alley',
        speakerName: 'Narration',
        locationLabel: 'Service Alley · Velvet Ledger',
        onEnter: (ctx) => {
          ctx.setFlag('afterhours_seen', true);
          ctx.addItem('parent_ferry_stub', 1);
          ctx.adjustStat('willpower', 4);
        },
        paragraphs: [
          'Beside the brass-bound trash bin, a waterlogged envelope catches your heel. Inside sits a torn Pier 4 coastal ferry ticket—punched two hours after you signed the promissory note.',
          'The ferry didn’t leave without records. Somebody around the docks helped forge that paper trail.',
        ],
        continueLabel: 'Slip Inside the Corridor',
      },
    },
  },

  scene_arcade_fitting: {
    id: 'scene_arcade_fitting',
    title: 'Private Silk Fitting',
    arcId: 'arc_salon',
    locationId: 'canal_arcade',
    summary: 'Madame Céleste adjusts your undercover silhouette.',
    skippable: true,
    entryBeatId: 'fitting',
    beats: {
      fitting: {
        id: 'fitting',
        speakerName: 'Madame Céleste',
        speakerRole: 'Clothier · Maison Céleste',
        locationLabel: 'Velvet Fitting Booth',
        onEnter: (ctx) => {
          ctx.setFlag('celeste_fitting_done', true);
          ctx.unlockCloth('silk_headscarf');
          ctx.equipCloth('silk_headscarf');
          ctx.adjustStat('fem', 5);
          ctx.adjustStat('attract', 4);
          ctx.adjustTrust('celeste', 8);
        },
        paragraphs: [
          'Bronze pins glint between Madame Céleste’s fingers as she drapes champagne mulberry silk smoothly along your hairline.',
          '“Posture wins half the room, darling—silk wins the rest. Consider this headscarf a house gift for a friend of Pier 7. Come back with shift cash whenever you are ready to dress like a dealer.”',
        ],
        continueLabel: 'Accept the Silk Headscarf',
      },
    },
  },

  // NPC CONVERSATIONS
  scene_talk_clara: {
    id: 'scene_talk_clara',
    title: 'Talking with Clara Lin',
    locationId: 'cafe',
    summary: 'Catch up with Harborview Café’s sharpest regular.',
    skippable: true,
    entryBeatId: 'talk',
    beats: {
      talk: {
        id: 'talk',
        speakerId: 'clara',
        speakerName: 'Clara Lin',
        speakerRole: 'Barista · Harborview Café',
        locationLabel: 'Espresso Counter · Harborview Café',
        paragraphs: [
          'Clara leans her elbows across the polished zinc counter, lowering her voice beneath the hiss of the steam wand.',
          '“Half the dock regulars saw your parent head straight down to Pier 4 after leaving that notary staircase. If you’re burning nights on Canal Street to climb out of a hole, eat something real when you pass through here.”',
        ],
        choices: [
          {
            id: 'clara_ask_ferry',
            label: 'Ask what boat left Pier 4 that afternoon',
            condition: (s) => s.flags.clara_ferry_tip !== true,
            onChoose: (ctx) => {
              ctx.setFlag('clara_ferry_tip', true);
              ctx.adjustTrust('clara', 8);
              ctx.adjustStat('skill', 3);
            },
            nextBeatId: 'ferry_reply',
          },
          {
            id: 'clara_chat_normal',
            label: 'Share a quiet coffee break (+12 Energy, +Willpower)',
            onChoose: (ctx) => {
              ctx.adjustTrust('clara', 4);
              ctx.adjustStat('energy', 12);
              ctx.adjustStat('willpower', 4);
            },
          },
        ],
      },
      ferry_reply: {
        id: 'ferry_reply',
        speakerId: 'clara',
        speakerName: 'Clara Lin',
        speakerRole: 'Barista',
        locationLabel: 'Harborview Café',
        paragraphs: [
          '“Unlisted freight shuttle bound for Port Mercer—not a passenger boat at all. Somebody with dock clearance waved them straight past customs. Keep an eye on Canal Street’s private shipping manifests.”',
        ],
        continueLabel: 'Thank Clara',
      },
    },
  },

  scene_talk_moretti: {
    id: 'scene_talk_moretti',
    title: 'Speaking with Vincent Moretti',
    locationId: 'harbor_office',
    summary: 'Update your creditor on your balance and undercover standing.',
    skippable: true,
    entryBeatId: 'talk',
    beats: {
      talk: {
        id: 'talk',
        speakerId: 'moretti',
        speakerName: 'Vincent Moretti',
        speakerRole: 'Creditor · Harbor Office',
        locationLabel: "Moretti's Backroom · Pier 7",
        paragraphs: (s, w) => {
          const d = computeDerivedMetrics(s, w);
          return [
            `Moretti folds his fountain pen cleanly. “Remaining principal sits at $${s.stats.debt.toLocaleString('en-US')}. Your presentation is tracking at ${d.presentation}/100 and floor suspicion at ${d.effectiveSuspicion}%.”`,
            '“Helena Vane promotes polish, discretion, and competence behind her velvet tables. Keep climbing her ranks so when the vault doors crack, you’re standing right beside them.”',
          ];
        },
        continueLabel: 'Step Out',
      },
    },
  },

  scene_talk_vane: {
    id: 'scene_talk_vane',
    title: 'Speaking with Matron Helena Vane',
    locationId: 'velvet_ledger',
    summary: 'Gauge your standing with the proprietor of The Velvet Ledger.',
    skippable: true,
    entryBeatId: 'talk',
    beats: {
      talk: {
        id: 'talk',
        speakerId: 'vane',
        speakerName: 'Helena Vane',
        speakerRole: 'Matron · The Velvet Ledger',
        locationLabel: "Matron's Podium · The Velvet Ledger",
        paragraphs: (s, w) => {
          const d = computeDerivedMetrics(s, w);
          return [
            'Helena Vane keeps one manicured finger along the ledger margin without inviting small talk.',
            d.effectiveSuspicion >= 35
              ? '“You’re carrying tension in your shoulders tonight, Valerie. Leave outside problems at the alley door—or visit Maison Céleste before coming near my tables again.”'
              : '“Composure suits you, Valerie. Keep sharpening your bar craft and presentation; reliable girls rarely stay behind the sink long in my house.”',
          ];
        },
        continueLabel: 'Excused',
      },
    },
  },

  scene_talk_nadia: {
    id: 'scene_talk_nadia',
    title: 'Chatting with Nadia Novak',
    locationId: 'velvet_ledger',
    summary: 'Trade tips with the Velvet Ledger’s senior table dealer.',
    skippable: true,
    entryBeatId: 'talk',
    beats: {
      talk: {
        id: 'talk',
        speakerId: 'nadia',
        speakerName: 'Nadia Novak',
        speakerRole: 'Senior Dealer',
        locationLabel: 'Staff Locker Room',
        paragraphs: [
          'Nadia checks her manicure in the gilt vanity glass, sparing you a wry sideways glance.',
          '“Rule one in Helena’s salon: nobody watches you closely once you move like silk belongs on your skin. Practice stride drills when you’re off-shift, drop your shoulders, and always keep Bergamot Mist in your bag.”',
        ],
        choices: [
          {
            id: 'nadia_ask_tips',
            label: 'Ask how she reads pit-boss patrols (+Skill, -Suspicion)',
            onChoose: (ctx) => {
              ctx.adjustStat('skill', 3);
              ctx.adjustStat('suspicion', -2);
              ctx.adjustTrust('nadia', 5);
            },
            nextBeatId: 'nadia_advice',
          },
          {
            id: 'nadia_leave',
            label: 'Thank her and check your locker',
          },
        ],
      },
      nadia_advice: {
        id: 'nadia_advice',
        speakerId: 'nadia',
        speakerName: 'Nadia Novak',
        speakerRole: 'Senior Dealer',
        locationLabel: 'Staff Locker Room',
        paragraphs: [
          '“Stewards count empty trays at the half-hour chime. Never pause near the velvet alcove curtains unless you’re wearing server or dealer silk.”',
        ],
        continueLabel: 'Got It',
      },
    },
  },

  scene_talk_celeste: {
    id: 'scene_talk_celeste',
    title: 'Speaking with Madame Céleste',
    locationId: 'canal_arcade',
    summary: 'Discuss tailoring, presentation, and evening wardrobe.',
    skippable: true,
    entryBeatId: 'talk',
    beats: {
      talk: {
        id: 'talk',
        speakerId: 'celeste',
        speakerName: 'Madame Céleste',
        speakerRole: 'Clothier · Maison Céleste',
        locationLabel: 'Canal Arcade Boutique',
        paragraphs: [
          'Madame Céleste smooths an ivory silk lapel over a dress form with unhurried grace.',
          '“Every garment changes how people remember your silhouette, cherie. Browse the Showroom cards whenever pocket tips build up behind the bar—even small pearl drops and underlayers cut suspicion dramatically.”',
        ],
        continueLabel: 'Browse Showroom',
      },
    },
  },
};
