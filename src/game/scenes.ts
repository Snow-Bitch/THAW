import type {SceneDefinition} from '../engine/types';

export const SCENES: Record<string, SceneDefinition> = {
  scene_monday_wake: {
    id: 'scene_monday_wake',
    title: 'Monday Morning',
    arcId: 'arc_prologue',
    locationId: 'apartment',
    summary: 'Andrew wakes up. The morning routine is on you.',
    skippable: false,
    entryBeatId: 'wake',
    beats: {
      wake: {
        id: 'wake',
        speakerName: 'Narration',
        locationLabel: 'Studio 4B · Lower Harbor',
        paragraphs: [
          'The radiator starts its argument with the pipes before the alarm does. Monday light leaks through the blinds in a thin gray strip.',
          'Andrew sits up on the edge of the mattress in a thin sleep tee and shorts. The laundry chair has not organized itself overnight.',
          'Harbor Slice expects him on the counter soon—but first he has to become someone who can leave the apartment.',
        ],
        onEnter: (ctx) => {
          ctx.setFlag('prologue_started', true);
        },
        choices: [
          {
            id: 'get_up',
            label: 'Get out of bed',
            nextBeatId: 'up',
          },
        ],
      },
      up: {
        id: 'up',
        speakerName: 'Narration',
        locationLabel: 'Studio 4B · Your Room',
        paragraphs: [
          'Feet on cold laminate. The day is real now.',
          'Bathroom first—brush your teeth, get a shower if the pipes allow. Then come back here and pull on the Harbor Slice uniform from your wardrobe (Stash).',
          'Derek will notice if you show up in sleep clothes. The city will too.',
        ],
        onEnter: (ctx) => {
          ctx.setFlag('tut_out_of_bed', true);
          ctx.setFlag('monday_wake_done', true);
          ctx.setLocation('apartment', 'apt_bathroom');
        },
        choices: [
          {
            id: 'to_bathroom',
            label: 'Step into the bathroom',
          },
        ],
      },
    },
  },

  scene_midshift_sms: {
    id: 'scene_midshift_sms',
    title: 'Phone in the Apron',
    arcId: 'arc_prologue',
    locationId: 'pizza_job',
    summary: 'An unknown number texts Andrew mid-shift.',
    skippable: false,
    entryBeatId: 'buzz',
    beats: {
      buzz: {
        id: 'buzz',
        speakerName: 'Narration',
        locationLabel: 'Harbor Slice · Counter',
        paragraphs: [
          'The lunch ticket rail finally thins. Derek is arguing with the oven timer. Grease ticks on the tiles.',
          'In the pocket of the apron, Andrew’s phone vibrates hard enough to feel through the fabric—unknown number, local prefix.',
          'Whatever this is, it is not a spam robocall rhythm.',
        ],
        onEnter: (ctx) => {
          ctx.setFlag('mom_text_started', true);
          ctx.triggerMessage('mom_text_1');
        },
        choices: [
          {
            id: 'open_phone',
            label: 'Check your phone',
            onChoose: (ctx) => {
              ctx.setFlag('pending_phone_open', true);
              ctx.setFlag('pending_phone_contact', 'mom');
            },
          },
        ],
      },
    },
  },

  scene_cafe_meeting: {
    id: 'scene_cafe_meeting',
    title: 'Corner Table',
    arcId: 'arc_prologue',
    locationId: 'cafe',
    summary: 'Andrew meets his mom for the first time in years.',
    skippable: false,
    entryBeatId: 'arrive',
    beats: {
      arrive: {
        id: 'arrive',
        speakerName: 'Narration',
        locationLabel: 'Harborview Café · Corner Table',
        paragraphs: [
          'She is already there when Andrew pushes the door open—hands wrapped around a mug she has not drunk from, eyes flicking up like she has been practicing this moment in a dozen empty kitchens.',
          'For a second neither of them trusts the air enough to speak.',
        ],
        onEnter: (ctx) => {
          ctx.setFlag('met_mom', true);
        },
        nextBeatId: 'hello',
      },
      hello: {
        id: 'hello',
        speakerName: 'Mom',
        speakerRole: 'Corner Table',
        locationLabel: 'Harborview Café',
        paragraphs: [
          '“Andrew.” Her voice catches on the name, then steadies. “You came.”',
          'She stands too fast, sits too fast, laughs once at herself. “I told myself I wouldn’t cry in the first five minutes. Look at me.”',
        ],
        choices: [
          {
            id: 'hug',
            label: 'Hug her',
            nextBeatId: 'catchup',
            onChoose: (ctx) => {
              ctx.adjustStat('willpower', 3);
            },
          },
          {
            id: 'sit',
            label: 'Sit across from her',
            nextBeatId: 'catchup',
          },
        ],
      },
      catchup: {
        id: 'catchup',
        speakerName: 'Narration',
        locationLabel: 'Harborview Café',
        paragraphs: [
          'The talk comes carefully at first—work, the apartment, whether he is eating. She listens like every answer is a gift she did not earn.',
          'There is no speech about the years. There is only the soft, stubborn fact of two people trying to fit a missing decade into a café hour.',
          'Clara refills water they did not ask for and leaves them alone.',
        ],
        nextBeatId: 'cancer',
      },
      cancer: {
        id: 'cancer',
        speakerName: 'Mom',
        speakerRole: 'Corner Table',
        locationLabel: 'Harborview Café',
        paragraphs: [
          '“I should just say it,” she murmurs, eyes on the sugar packets. “The doctors found it late. There is a treatment track—private clinic, better odds—but insurance will not touch the protocol.”',
          'Her hands are shaking now. “I have borrowed everything I can under my own name. There is a lender who will cover the rest if I can put a second signature on the paper. Someone with clean credit. Someone young.”',
          'She finally looks at him. “I am not asking because I deserve it. I am asking because I am scared, and you are the only person I could still bear to scare.”',
        ],
        choices: [
          {
            id: 'ask_amount',
            label: 'Ask how much',
            nextBeatId: 'amount',
          },
          {
            id: 'agree_now',
            label: 'Tell her you will co-sign',
            nextBeatId: 'sign',
          },
        ],
      },
      amount: {
        id: 'amount',
        speakerName: 'Mom',
        speakerRole: 'Corner Table',
        locationLabel: 'Harborview Café',
        paragraphs: [
          '“Five hundred thousand,” she says, barely above the espresso machine. “It sounds unreal when I say it out loud. The clinic packet is in my bag if you want to see the line items.”',
          'It does sound unreal. The brochure she slides over looks glossy enough to be true.',
        ],
        choices: [
          {
            id: 'agree_after_amount',
            label: 'Agree to co-sign',
            nextBeatId: 'sign',
          },
        ],
      },
      sign: {
        id: 'sign',
        speakerName: 'Narration',
        locationLabel: 'Notary · Two Streets Over',
        paragraphs: [
          'The notary office smells like toner and rain-damp carpet. The lender’s man in the gray suit never quite meets Andrew’s eyes.',
          'Mom signs first. When the pen turns toward Andrew, she holds her breath like the room might take it back.',
          'He signs.',
          'Outside, she hugs him hard enough to hurt. “Next week,” she promises against his shoulder. “Same café. I will bring better news, or at least better coffee.”',
        ],
        onEnter: (ctx) => {
          ctx.setFlag('signed_loan', true);
          ctx.setStat('debt', 500000);
          ctx.addItem('promissory_note', 1);
          // Check-in one week from today
          ctx.setFlag('mom_checkin_day', ctx.state.day + 7);
        },
        choices: [
          {
            id: 'done',
            label: 'Return to the city',
            onChoose: (ctx) => {
              ctx.adjustStat('willpower', -4);
            },
          },
        ],
      },
    },
  },

  scene_cafe_no_show: {
    id: 'scene_cafe_no_show',
    title: 'No Show',
    arcId: 'arc_prologue',
    locationId: 'cafe',
    summary: 'Mom does not come. The phone has something worse waiting.',
    skippable: false,
    entryBeatId: 'empty',
    beats: {
      empty: {
        id: 'empty',
        speakerName: 'Narration',
        locationLabel: 'Harborview Café · Corner Table',
        paragraphs: [
          'Andrew takes the corner table ten minutes early. Then on time. Then twenty minutes late.',
          'Clara stops asking if he is waiting for someone after the third glance at the door.',
        ],
        onEnter: (ctx) => {
          ctx.setFlag('mom_no_show', true);
        },
        nextBeatId: 'text',
      },
      text: {
        id: 'text',
        speakerName: 'Narration',
        locationLabel: 'Harborview Café',
        paragraphs: [
          'He opens the thread with Mom and types.',
          'Where are you? I’m at the café.',
          'The send fails.',
          'This number has blocked you.',
        ],
        onEnter: (ctx) => {
          ctx.setFlag('mom_blocked', true);
          ctx.receiveMessage(
            'mom',
            'Message failed to send. This number has blocked you.',
          );
        },
        choices: [
          {
            id: 'go_home',
            label: 'Go home',
            onChoose: (ctx) => {
              ctx.adjustStat('willpower', -8);
              ctx.setLocation('apartment');
            },
          },
        ],
      },
    },
  },

  scene_iron_anchor_terms: {
    id: 'scene_iron_anchor_terms',
    title: 'Terms',
    arcId: 'arc_prologue',
    locationId: 'iron_anchor',
    summary: 'Vincent Moretti explains how principal gets recovered.',
    skippable: false,
    entryBeatId: 'booth',
    beats: {
      booth: {
        id: 'booth',
        speakerName: 'Narration',
        locationLabel: 'Iron Anchor · Back Booth',
        paragraphs: [
          'Vincent Moretti does not stand when Andrew approaches. A manila folder sits beside an untouched whiskey. Two men at the rail pretend not to watch the door.',
          '“Sit,” Moretti says. “You’re already expensive.”',
        ],
        onEnter: (ctx) => {
          ctx.setFlag('met_moretti', true);
        },
        nextBeatId: 'pitch',
      },
      pitch: {
        id: 'pitch',
        speakerName: 'Vincent Moretti',
        speakerRole: 'Creditor',
        locationLabel: 'Iron Anchor · Back Booth',
        paragraphs: [
          '“Your mother took five hundred thousand in cashier’s checks and stepped off a ferry that never filed a proper passenger list. The clinic is a P.O. box and stolen letterhead.”',
          'He taps the balance line. “I don’t chase ghosts. I collect from the name on the note.”',
          '“Across the canal is The Velvet Ledger—Helena Vane’s women-only salon. My crew can’t walk those floors. You can, with the right clothes and the right name.”',
          '“You go undercover. You work. You feed me routes, names, weaknesses. Debt moves the right direction.”',
          'His eyes stay flat. “Or I recover the principal the quieter way. You’re young. Good baseline metrics. Organs still pay.”',
        ],
        choices: [
          {
            id: 'accept',
            label: 'Agree to work for him',
            nextBeatId: 'accept',
          },
          {
            id: 'refuse',
            label: 'Refuse',
            nextBeatId: 'refuse',
          },
        ],
      },
      accept: {
        id: 'accept',
        speakerName: 'Vincent Moretti',
        speakerRole: 'Creditor',
        locationLabel: 'Iron Anchor · Back Booth',
        paragraphs: [
          '“Good. Tonight your name on their paperwork is Valerie Mercer. References are already planted. Start in the service corridor, keep your head down, and bring me something worth reading.”',
          'He slides a garment box and a keycard across the table. “Miss a check-in and we revisit the other option.”',
        ],
        onEnter: (ctx) => {
          ctx.setFlag('agreed_to_undercover', true);
          ctx.unlockLocation('velvet_ledger');
          ctx.addItem('fake_id_valerie', 1);
          ctx.addItem('service_keycard', 1);
          ctx.unlockCloth('ivory_silk_blouse');
          ctx.unlockCloth('obsidian_pencil_skirt');
          ctx.unlockCloth('kitten_heel_pumps');
          ctx.unlockCloth('pearl_studs');
          ctx.unlockCloth('lace_camisole');
          ctx.setRank('bartender');
        },
        choices: [
          {
            id: 'leave',
            label: 'Take the kit and leave',
          },
        ],
      },
      refuse: {
        id: 'refuse',
        speakerName: 'Vincent Moretti',
        speakerRole: 'Creditor',
        locationLabel: 'Iron Anchor · Back Booth',
        paragraphs: [
          'Moretti studies him for a long breath.',
          '“I offered the civilized version,” he says. “Remember that.”',
          'He closes the folder and nods once toward the rail. The two men stand.',
          'There is no chase worth writing down.',
        ],
        onEnter: (ctx) => {
          ctx.setFlag('early_bad_ending', true);
          ctx.markGameOver(
            'BAD ENDING 0 — Principal Recovered. Andrew refused Moretti’s placement. The alley behind the Iron Anchor does not make the morning news.',
          );
        },
        choices: [
          {
            id: 'end',
            label: '…',
          },
        ],
      },
    },
  },

  scene_talk_derek: {
    id: 'scene_talk_derek',
    title: 'Derek',
    locationId: 'pizza_job',
    summary: 'Shift-lead noise.',
    skippable: true,
    entryBeatId: 'talk',
    beats: {
      talk: {
        id: 'talk',
        speakerName: 'Derek',
        speakerRole: 'Shift Lead',
        locationLabel: 'Harbor Slice · Counter',
        paragraphs: [
          '“If you have time to lean, you have time to wipe the sneeze guard,” Derek says, already half turned toward the ovens.',
          '“Good work on the lunch rush. Don’t let it go to your head. Heads get distracted. Distracted people burn crusts.”',
        ],
        choices: [
          {
            id: 'back',
            label: 'Get back to it',
          },
        ],
      },
    },
  },

  scene_talk_clara: {
    id: 'scene_talk_clara',
    title: 'Clara',
    locationId: 'cafe',
    summary: 'A barista who notices things.',
    skippable: true,
    entryBeatId: 'talk',
    beats: {
      talk: {
        id: 'talk',
        speakerName: 'Clara Lin',
        speakerRole: 'Barista',
        locationLabel: 'Harborview Café',
        paragraphs: [
          '“You look like someone waiting on a ferry that already left,” Clara says, sliding a napkin under an empty cup.',
          '“Corner table’s yours as long as you keep ordering something. House rules. Kind of.”',
        ],
        choices: [
          {
            id: 'thanks',
            label: 'Thanks, Clara',
          },
        ],
      },
    },
  },
};
