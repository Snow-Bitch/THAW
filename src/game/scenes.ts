import type {SceneDefinition} from '../engine/types';

export const SCENES: Record<string, SceneDefinition> = {
  scene_monday_wake: {
    id: 'scene_monday_wake',
    title: 'Monday Morning',
    arcId: 'arc_prologue',
    locationId: 'apartment',
    summary: 'Andrew wakes up in Studio 4B and tries to become a person who can go to work.',
    skippable: false,
    entryBeatId: 'half_awake',
    beats: {
      half_awake: {
        id: 'half_awake',
        speakerName: 'Narration',
        locationLabel: 'Studio 4B · Lower Harbor',
        paragraphs: [
          'The alarm has already been snoozed once. Maybe twice. The room still smells like last night’s noodles.',
          'Rain on the window. Radiator knocking like it wants attention. Outside, someone drags a trash bin down the alley and swears at it.',
          'Andrew is twenty-something, broke in the ordinary way, and not yet late enough to panic.',
        ],
        onEnter: (ctx) => {
          ctx.setFlag('prologue_started', true);
        },
        choices: [
          {
            id: 'hit_snooze',
            label: 'Snooze one more time',
            nextBeatId: 'snooze',
          },
          {
            id: 'sit_up',
            label: 'Sit up before you talk yourself out of it',
            nextBeatId: 'edge_of_bed',
          },
        ],
      },
      snooze: {
        id: 'snooze',
        speakerName: 'Narration',
        locationLabel: 'Studio 4B',
        paragraphs: [
          'Nine minutes. That is the deal the phone offers, and he takes it like a sucker.',
          'When the alarm comes back it is uglier. The light on the wall has shifted. Monday is not going to negotiate.',
        ],
        choices: [
          {
            id: 'sit_up_after',
            label: 'Get up',
            nextBeatId: 'edge_of_bed',
          },
        ],
      },
      edge_of_bed: {
        id: 'edge_of_bed',
        speakerName: 'Narration',
        locationLabel: 'Studio 4B · Bed edge',
        paragraphs: [
          'He sits on the edge of the mattress in a thin sleep tee and shorts. The laundry chair is still a laundry chair. No miracles overnight.',
          'Harbor Slice wants him on the counter this morning. Derek will start texting if the clock gets away from him.',
          'First things first: bathroom. Teeth. Water that pretends to be hot. Then clothes that say you work somewhere with a name tag.',
        ],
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
          'Feet on cold laminate. The day is happening whether he likes it or not.',
          'Brush. Shower if the pipes cooperate. Then come back here and put on the Harbor Slice uniform from the wardrobe.',
          'Showing up in sleep clothes is a great way to get a speech from Derek, and nobody needs that before noon.',
        ],
        onEnter: (ctx) => {
          ctx.setFlag('tut_out_of_bed', true);
          ctx.setFlag('monday_wake_done', true);
          ctx.setLocation('apartment', 'apt_bathroom');
        },
        choices: [
          {
            id: 'to_bathroom',
            label: 'Go to the bathroom',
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
          'Lunch finally slows down. Derek is fighting with the oven timer like it insulted his mother. The floor is a suggestion of flour and soda stickiness.',
          'Andrew’s phone buzzes in the apron pocket—once, then again. Unknown number. Local.',
          'Most spam does not text like it is holding its breath.',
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
          'She is already there when he pushes the door open—hands around a mug she has not touched, watching the street like it might change its mind.',
          'For a second neither of them knows how to start. The café keeps making ordinary noise around them anyway.',
        ],
        onEnter: (ctx) => {
          ctx.setFlag('met_mom', true);
        },
        nextBeatId: 'hello',
      },
      hello: {
        id: 'hello',
        speakerName: 'Mom',
        speakerRole: 'Corner table',
        locationLabel: 'Harborview Café',
        paragraphs: [
          '“Andrew.” She says it carefully, like the name might break. “You came.”',
          'She stands too fast, laughs at herself, sits again. “I promised I wouldn’t cry in the first five minutes. Look at me. Useless.”',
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
            label: 'Sit down across from her',
            nextBeatId: 'catchup',
          },
        ],
      },
      catchup: {
        id: 'catchup',
        speakerName: 'Narration',
        locationLabel: 'Harborview Café',
        paragraphs: [
          'They talk around the years at first. Work. The apartment. Whether he is eating anything that is not beige.',
          'She listens hard. He answers more than he meant to. Clara refills water they did not order and leaves them alone without making a thing of it.',
          'It is almost normal. That is the part that hurts.',
        ],
        nextBeatId: 'cancer',
      },
      cancer: {
        id: 'cancer',
        speakerName: 'Mom',
        speakerRole: 'Corner table',
        locationLabel: 'Harborview Café',
        paragraphs: [
          '“I should just say it,” she murmurs, eyes on the sugar packets. “They found it late. There’s a treatment path—private clinic, better odds—but insurance will not touch the protocol.”',
          'Her hands are shaking now. “I’ve borrowed everything I can under my own name. There’s a lender who’ll cover the rest if I can put a second signature on the paper. Someone with clean credit. Someone young.”',
          'She looks at him. “I’m not asking because I deserve it. I’m asking because I’m scared, and you’re the only person I could still stand to scare.”',
        ],
        choices: [
          {
            id: 'ask_amount',
            label: 'Ask how much',
            nextBeatId: 'amount',
          },
          {
            id: 'agree_now',
            label: 'Tell her you’ll co-sign',
            nextBeatId: 'sign',
          },
        ],
      },
      amount: {
        id: 'amount',
        speakerName: 'Mom',
        speakerRole: 'Corner table',
        locationLabel: 'Harborview Café',
        paragraphs: [
          '“Five hundred thousand,” she says, barely above the espresso machine. “It sounds fake when I say it out loud. The clinic packet’s in my bag if you want the line items.”',
          'The brochure looks expensive. Soft lighting. Smiling staff. Real enough to make the number feel smaller than it is.',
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
        locationLabel: 'Notary · Two streets over',
        paragraphs: [
          'The notary office smells like toner and wet carpet. The man in the gray suit never quite meets Andrew’s eyes.',
          'Mom signs first. When the pen turns toward Andrew, she holds still like movement might ruin it.',
          'He signs.',
          'Outside, she hugs him hard enough to hurt. “Next week,” she says into his shoulder. “Same café. I’ll bring better news. Or at least better coffee.”',
        ],
        onEnter: (ctx) => {
          ctx.setFlag('signed_loan', true);
          ctx.setStat('debt', 500000);
          ctx.addItem('promissory_note', 1);
          ctx.setFlag('mom_checkin_day', ctx.state.day + 7);
        },
        choices: [
          {
            id: 'done',
            label: 'Head back into the city',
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
    summary: 'Mom does not come. The phone has worse news.',
    skippable: false,
    entryBeatId: 'empty',
    beats: {
      empty: {
        id: 'empty',
        speakerName: 'Narration',
        locationLabel: 'Harborview Café · Corner Table',
        paragraphs: [
          'Andrew gets there early. Then on time. Then late enough that the optimism starts to look stupid.',
          'Clara stops asking if he is waiting for someone after the third look at the door.',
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
          'He opens the thread and types.',
          'Where are you? I’m at the café.',
          'It fails.',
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
        locationLabel: 'Iron Anchor · Back booth',
        paragraphs: [
          'Moretti does not stand when Andrew walks over. Folder on the table. Whiskey he is not drinking. Two guys at the rail pretending the door is interesting.',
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
        locationLabel: 'Iron Anchor · Back booth',
        paragraphs: [
          '“Your mother walked out of here with five hundred thousand in cashier’s checks and got on a ferry that somehow forgot to keep a real passenger list. The clinic’s a P.O. box and stolen letterhead.”',
          'He taps the balance line. “I don’t chase ghosts. I collect from the name on the note.”',
          '“Across the canal is The Velvet Ledger—Helena Vane’s place. Women only. My crew can’t walk those floors. You can, with the right clothes and the right name.”',
          '“You go in. You work. You tell me what matters. Debt moves the right direction.”',
          'His face does not change. “Or I recover the principal the quieter way. You’re young. Baseline’s good. People still pay for parts.”',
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
        locationLabel: 'Iron Anchor · Back booth',
        paragraphs: [
          '“Fine. On paper you’re Valerie Mercer. References are already planted. Start in the service corridor, keep your head down, and bring me something worth reading.”',
          'He slides a garment box and a keycard across. “Miss a check-in and we talk about the other option again.”',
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
        locationLabel: 'Iron Anchor · Back booth',
        paragraphs: [
          'Moretti looks at him for a long second.',
          '“I offered the polite version,” he says. “Remember that.”',
          'He closes the folder and nods at the rail. The two men stand up.',
          'There is not much of a chase. Alleys behind Pier 9 do not make the morning news.',
        ],
        onEnter: (ctx) => {
          ctx.setFlag('early_bad_ending', true);
          ctx.markGameOver(
            'BAD ENDING 0 — Principal recovered. Andrew refused the placement. What happens behind the Iron Anchor stays off the record.',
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
        speakerRole: 'Shift lead',
        locationLabel: 'Harbor Slice · Counter',
        paragraphs: [
          '“If you’ve got time to lean, you’ve got time to wipe the sneeze guard,” Derek says, already half turned toward the ovens.',
          '“Lunch wasn’t terrible. Don’t get soft about it. Soft people burn crusts.”',
        ],
        choices: [
          {
            id: 'back',
            label: 'Get back to work',
          },
        ],
      },
    },
  },

  scene_talk_clara_a: {
    id: 'scene_talk_clara_a',
    title: 'Clara',
    locationId: 'cafe',
    summary: 'Clara notices the corner table habit.',
    skippable: true,
    entryBeatId: 'talk',
    beats: {
      talk: {
        id: 'talk',
        speakerName: 'Clara Lin',
        speakerRole: 'Barista',
        locationLabel: 'Harborview Café',
        paragraphs: [
          '“You’ve got a face like you’re waiting on a boat that already left,” Clara says, sliding a napkin under an empty cup.',
          '“Corner table’s yours as long as you keep ordering something. House rule. Sort of.”',
        ],
        choices: [
          {
            id: 'thanks',
            label: 'Thanks',
          },
        ],
      },
    },
  },

  scene_talk_clara_b: {
    id: 'scene_talk_clara_b',
    title: 'Clara',
    locationId: 'cafe',
    summary: 'Weather and small kindness.',
    skippable: true,
    entryBeatId: 'talk',
    beats: {
      talk: {
        id: 'talk',
        speakerName: 'Clara Lin',
        speakerRole: 'Barista',
        locationLabel: 'Harborview Café',
        paragraphs: [
          '“Rain’s supposed to quit by evening,” Clara says. “I don’t believe the app, but I like optimism as a hobby.”',
          'She tips a little extra foam onto his cup without commenting on it. “You look like you needed the good pour.”',
        ],
        choices: [
          {
            id: 'appreciate',
            label: 'Appreciate it',
          },
        ],
      },
    },
  },

  scene_talk_clara_c: {
    id: 'scene_talk_clara_c',
    title: 'Clara',
    locationId: 'cafe',
    summary: 'Ferry gossip, lightly held.',
    skippable: true,
    entryBeatId: 'talk',
    beats: {
      talk: {
        id: 'talk',
        speakerName: 'Clara Lin',
        speakerRole: 'Barista',
        locationLabel: 'Harborview Café',
        paragraphs: [
          '“Two dock guys were in here arguing about a crate that never showed up on Canal,” Clara says, wiping the bar in slow circles.',
          '“Not my business. Still. People get weird when paper goes missing.”',
        ],
        choices: [
          {
            id: 'file_away',
            label: 'File that away',
          },
        ],
      },
    },
  },

  scene_talk_clara_d: {
    id: 'scene_talk_clara_d',
    title: 'Clara',
    locationId: 'cafe',
    summary: 'A soft boundary.',
    skippable: true,
    entryBeatId: 'talk',
    beats: {
      talk: {
        id: 'talk',
        speakerName: 'Clara Lin',
        speakerRole: 'Barista',
        locationLabel: 'Harborview Café',
        paragraphs: [
          '“You don’t have to tell me what you’re waiting on,” Clara says. “I’ve worked counter long enough to know when someone’s carrying something heavy.”',
          '“Coffee helps a little. Not as much as people pretend. Still.”',
        ],
        choices: [
          {
            id: 'nod',
            label: 'Nod and take the coffee',
          },
        ],
      },
    },
  },
};
