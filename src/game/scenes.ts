import type {SceneDefinition} from '../engine/types';

export const SCENES: Record<string, SceneDefinition> = {
  scene_monday_wake: {
    id: 'scene_monday_wake',
    title: 'Monday Morning',
    arcId: 'arc_prologue',
    locationId: 'apartment',
    summary: 'You wake up in Studio 4B and try to become someone who can go to work.',
    skippable: false,
    entryBeatId: 'half_awake',
    beats: {
      half_awake: {
        id: 'half_awake',
        speakerName: 'Narration',
        locationLabel: 'Studio 4B · Lower Harbor',
        paragraphs: [
          'You already snoozed the alarm once. Maybe twice. The room still smells like last night’s noodles.',
          'Rain on the window. Radiator knocking like it wants attention. Outside, someone drags a trash bin down the alley and swears at it.',
          'You are Andrew—twenty-something, broke in the ordinary way, and not yet late enough to panic.',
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
          'Nine minutes. That is the deal your phone offers, and you take it like a sucker.',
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
          'You sit on the edge of the mattress in a thin sleep tee and shorts. The laundry chair is still a laundry chair. No miracles overnight.',
          'Harbor Slice wants you on the counter this morning. Derek will start texting if the clock gets away from you.',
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
          'Feet on cold laminate. The day is happening whether you like it or not.',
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
    summary: 'An unknown number texts you mid-shift.',
    skippable: false,
    entryBeatId: 'buzz',
    beats: {
      buzz: {
        id: 'buzz',
        speakerName: 'Narration',
        locationLabel: 'Harbor Slice · Counter',
        paragraphs: [
          'Lunch finally slows down. Derek is fighting with the oven timer like it insulted his mother. The floor is a suggestion of flour and soda stickiness.',
          'Your phone buzzes in the apron pocket—once, then again. Unknown number. Local.',
          'Most spam does not text like it is holding its breath.',
        ],
        onEnter: (ctx) => {
          // Deliver the text in the background, but do not force the Phone UI
          // until the player continues past this beat.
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
              ctx.setFlag('must_check_phone', true);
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
    summary: 'You meet your mom for the first time in years.',
    skippable: false,
    entryBeatId: 'arrive',
    beats: {
      arrive: {
        id: 'arrive',
        speakerName: 'Narration',
        locationLabel: 'Harborview Café · Corner Table',
        paragraphs: [
          'She is already there when you push the door open—hands around a mug she has not touched, watching the street like it might change its mind.',
          'For a second neither of you knows how to start. The café keeps making ordinary noise around you anyway.',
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
          'She stands too fast, laughs at herself, sits again. “I promised I wouldn’t cry in the first five minutes. Look at me.”',
        ],
        choices: [
          {
            id: 'hug',
            label: 'Hug her',
            nextBeatId: 'after_hello',
            onChoose: (ctx) => {
              ctx.adjustStat('willpower', 2);
              ctx.setFlag('mom_trust', Number(ctx.state.flags.mom_trust ?? 0) + 1);
            },
          },
          {
            id: 'sit',
            label: 'Sit down across from her',
            nextBeatId: 'after_hello',
          },
          {
            id: 'guarded',
            label: 'Keep a little distance',
            nextBeatId: 'after_hello',
            onChoose: (ctx) => {
              ctx.setFlag('mom_suspicion', Number(ctx.state.flags.mom_suspicion ?? 0) + 1);
            },
          },
        ],
      },
      after_hello: {
        id: 'after_hello',
        speakerName: 'Narration',
        locationLabel: 'Harborview Café',
        paragraphs: [
          'Clara drops off water neither of you ordered and vanishes back behind the bar. The corner table feels smaller than it looks.',
          'Your mom folds a napkin once, twice, like her hands need a job.',
        ],
        nextBeatId: 'small_talk',
      },
      small_talk: {
        id: 'small_talk',
        speakerName: 'Mom',
        speakerRole: 'Corner table',
        locationLabel: 'Harborview Café',
        paragraphs: [
          '“So,” she tries. “Work. Are you still… food service? You mentioned pizza in the texts. Or I assumed.”',
          'She winces. “Sorry. I don’t get to pretend I know your life.”',
        ],
        choices: [
          {
            id: 'answer_work',
            label: 'Tell her about Harbor Slice',
            nextBeatId: 'work_answer',
            onChoose: (ctx) => {
              ctx.setFlag('mom_trust', Number(ctx.state.flags.mom_trust ?? 0) + 1);
            },
          },
          {
            id: 'deflect',
            label: 'Keep it vague',
            nextBeatId: 'work_deflect',
          },
          {
            id: 'push_years',
            label: 'Ask why she stayed gone so long',
            nextBeatId: 'years',
            onChoose: (ctx) => {
              ctx.setFlag('mom_suspicion', Number(ctx.state.flags.mom_suspicion ?? 0) + 1);
            },
          },
        ],
      },
      work_answer: {
        id: 'work_answer',
        speakerName: 'Narration',
        locationLabel: 'Harborview Café',
        paragraphs: [
          'You tell her about the heat lamps and Derek’s voice and the tip jar that never quite fills. She laughs once, real, at the coupon story.',
          '“You always did stick with hard jobs,” she says. “Even when you were little. Stubborn about finishing things.”',
        ],
        nextBeatId: 'bridge',
      },
      work_deflect: {
        id: 'work_deflect',
        speakerName: 'Narration',
        locationLabel: 'Harborview Café',
        paragraphs: [
          'You shrug. Work is work. Bills are bills. She nods like she expected the wall and is trying not to climb it too fast.',
        ],
        nextBeatId: 'bridge',
      },
      years: {
        id: 'years',
        speakerName: 'Mom',
        speakerRole: 'Corner table',
        locationLabel: 'Harborview Café',
        paragraphs: [
          'The question sits between you.',
          '“Because I was ashamed,” she says finally. “And shame is a great excuse for becoming a ghost. I told myself I’d come back when I had something to offer besides an apology. Then the years stacked up.”',
          'She meets your eyes. “That is not a good answer. It’s just the true one.”',
        ],
        choices: [
          {
            id: 'accept_years',
            label: 'Let that be enough for now',
            nextBeatId: 'bridge',
            onChoose: (ctx) => {
              ctx.setFlag('mom_trust', Number(ctx.state.flags.mom_trust ?? 0) + 1);
            },
          },
          {
            id: 'hold_edge',
            label: 'Don’t let her off the hook',
            nextBeatId: 'bridge',
            onChoose: (ctx) => {
              ctx.setFlag('mom_suspicion', Number(ctx.state.flags.mom_suspicion ?? 0) + 1);
              ctx.adjustStat('willpower', 1);
            },
          },
        ],
      },
      bridge: {
        id: 'bridge',
        speakerName: 'Narration',
        locationLabel: 'Harborview Café',
        paragraphs: [
          'The small talk runs out the way it always does when something heavier is waiting under the table.',
          'She looks at the sugar packets like they might help her start.',
        ],
        nextBeatId: 'cancer',
      },
      cancer: {
        id: 'cancer',
        speakerName: 'Mom',
        speakerRole: 'Corner table',
        locationLabel: 'Harborview Café',
        paragraphs: [
          '“I should just say it,” she murmurs. “They found it late. There’s a treatment path—private clinic, better odds—but insurance will not touch the protocol.”',
          'Her hands shake when she pulls the brochure out. Soft lighting. Smiling staff. Glossy paper that costs money just to print.',
          '“I’ve borrowed everything I can under my own name. There’s a lender who’ll cover the rest if I can put a second signature on the paper. Someone with clean credit. Someone young.”',
          'She looks at you. “I’m not asking because I deserve it. I’m asking because I’m scared.”',
        ],
        choices: [
          {
            id: 'soft',
            label: 'Reach for her hand',
            nextBeatId: 'soft_path',
            onChoose: (ctx) => {
              ctx.setFlag('mom_trust', Number(ctx.state.flags.mom_trust ?? 0) + 2);
            },
          },
          {
            id: 'probe',
            label: 'Ask hard questions about the clinic',
            nextBeatId: 'probe_path',
            onChoose: (ctx) => {
              ctx.setFlag('mom_suspicion', Number(ctx.state.flags.mom_suspicion ?? 0) + 2);
            },
          },
          {
            id: 'amount_first',
            label: 'Ask how much before anything else',
            nextBeatId: 'amount',
          },
        ],
      },
      soft_path: {
        id: 'soft_path',
        speakerName: 'Narration',
        locationLabel: 'Harborview Café',
        paragraphs: [
          'Her fingers are cold. She holds on like the table might tilt.',
          '“Thank you for even sitting here,” she whispers. “Most people would have left me on read forever.”',
          'Part of you wants to believe every word. Part of you can hear how tidy the story is.',
        ],
        choices: [
          {
            id: 'believe',
            label: 'Let yourself believe her',
            nextBeatId: 'amount',
            onChoose: (ctx) => {
              ctx.setFlag('mom_believed', true);
              ctx.setFlag('mom_trust', Number(ctx.state.flags.mom_trust ?? 0) + 1);
            },
          },
          {
            id: 'soft_then_probe',
            label: 'Still ask about the clinic details',
            nextBeatId: 'probe_path',
            onChoose: (ctx) => {
              ctx.setFlag('mom_suspicion', Number(ctx.state.flags.mom_suspicion ?? 0) + 1);
            },
          },
        ],
      },
      probe_path: {
        id: 'probe_path',
        speakerName: 'Narration',
        locationLabel: 'Harborview Café',
        paragraphs: [
          'You ask about the doctor’s name. The address. Why the protocol needs cash up front. Why a co-signer instead of a hospital charity desk.',
          'She has answers—quick ones. The clinic packet backs her up on paper. Still, something in the timing sits wrong, like a joke that lands a second early.',
          '“I know how this sounds,” she says. “If I were you, I’d be suspicious too.”',
        ],
        choices: [
          {
            id: 'call_out',
            label: 'Say the story feels convenient',
            nextBeatId: 'tension',
            onChoose: (ctx) => {
              ctx.setFlag('mom_saw_through', true);
              ctx.setFlag('mom_suspicion', Number(ctx.state.flags.mom_suspicion ?? 0) + 2);
            },
          },
          {
            id: 'ease_off',
            label: 'Ease off — she’s scared enough',
            nextBeatId: 'amount',
            onChoose: (ctx) => {
              ctx.setFlag('mom_trust', Number(ctx.state.flags.mom_trust ?? 0) + 1);
            },
          },
        ],
      },
      tension: {
        id: 'tension',
        speakerName: 'Mom',
        speakerRole: 'Corner table',
        locationLabel: 'Harborview Café',
        paragraphs: [
          'Her face tightens, then softens again so fast you almost miss it.',
          '“Convenient,” she repeats. “Yes. Illness is very convenient. Deadlines are convenient. Needing help from the kid you failed is the most convenient thing of all.”',
          'Her voice cracks on the last word. Whether the crack is real is the whole problem.',
        ],
        choices: [
          {
            id: 'apologize_push',
            label: 'Apologize for pushing',
            nextBeatId: 'amount',
            onChoose: (ctx) => {
              ctx.setFlag('mom_trust', Number(ctx.state.flags.mom_trust ?? 0) + 1);
            },
          },
          {
            id: 'hold_line',
            label: 'Hold the line — you still need facts',
            nextBeatId: 'amount',
            onChoose: (ctx) => {
              ctx.setFlag('mom_suspicion', Number(ctx.state.flags.mom_suspicion ?? 0) + 1);
              ctx.adjustStat('willpower', 2);
            },
          },
        ],
      },
      amount: {
        id: 'amount',
        speakerName: 'Mom',
        speakerRole: 'Corner table',
        locationLabel: 'Harborview Café',
        paragraphs: [
          '“Five hundred thousand,” she says, barely above the espresso machine. “It sounds fake when I say it out loud.”',
          'The number sits between you like a third person at the table.',
        ],
        choices: [
          {
            id: 'agree_sign',
            label: 'Agree to co-sign',
            nextBeatId: 'sign',
            onChoose: (ctx) => {
              ctx.setFlag('mom_believed', ctx.state.flags.mom_believed === true);
            },
          },
          {
            id: 'hesitate',
            label: 'Admit you need a minute',
            nextBeatId: 'hesitate',
          },
        ],
      },
      hesitate: {
        id: 'hesitate',
        speakerName: 'Mom',
        speakerRole: 'Corner table',
        locationLabel: 'Harborview Café',
        paragraphs: [
          '“Of course,” she says quickly. “Take the night. Sleep on it. Same number.”',
          'She leaves the brochure when she goes. You stare at it longer than you want to admit.',
          'In the end you call her the next morning anyway.',
        ],
        choices: [
          {
            id: 'call_back',
            label: 'Go through with the signing',
            nextBeatId: 'sign',
          },
        ],
      },
      sign: {
        id: 'sign',
        speakerName: 'Narration',
        locationLabel: 'Notary · Two streets over',
        paragraphs: [
          'The notary office smells like toner and wet carpet. The man in the gray suit never quite meets your eyes.',
          'Mom signs first. When the pen turns toward you, she holds still like movement might ruin it.',
          'You sign.',
          'Outside, she hugs you hard enough to hurt. “Next week,” she says into your shoulder. “Same café. I’ll bring better news. Or at least better coffee.”',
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
    summary: 'Your mom does not come. The phone has worse news.',
    skippable: false,
    entryBeatId: 'empty',
    beats: {
      empty: {
        id: 'empty',
        speakerName: 'Narration',
        locationLabel: 'Harborview Café · Corner Table',
        paragraphs: [
          'You get there early. Then on time. Then late enough that the optimism starts to look stupid.',
          'Clara stops asking if you are waiting for someone after the third look at the door.',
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
          'You open the thread and type.',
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


  scene_moretti_dread: {
    id: 'scene_moretti_dread',
    title: 'That Name',
    arcId: 'arc_prologue',
    locationId: 'apartment',
    summary: 'You recognize Vincent Moretti’s name.',
    skippable: false,
    entryBeatId: 'read',
    beats: {
      read: {
        id: 'read',
        speakerName: 'Narration',
        locationLabel: 'Studio 4B',
        paragraphs: [
          'You read the text twice. Then a third time, slower, like the words might rearrange themselves into something less personal.',
          'Vincent Moretti.',
          'Everybody in Lower Harbor has heard the name. Loan money when banks won’t. Collections when people get creative about paying. The stories don’t usually end with a warning letter and a polite court date.',
        ],
        onEnter: (ctx) => {
          ctx.setFlag('moretti_dread_done', true);
          ctx.setFlag('must_check_phone', false);
        },
        nextBeatId: 'body',
      },
      body: {
        id: 'body',
        speakerName: 'Narration',
        locationLabel: 'Studio 4B',
        paragraphs: [
          'Five hundred thousand. Your name on the note. Clara gone. A clinic that was never going to answer the phone.',
          'Iron Anchor. Pier 9. Friday.',
          'Your hands are cold. You tell yourself it’s the radiator, the draft under the door, anything but the part of your brain that keeps replaying the kinds of stories people only tell after a few drinks and a long look at the exit.',
          'You can show up. Or you can find out what “we find you Saturday morning” means when it isn’t a figure of speech.',
        ],
        choices: [
          {
            id: 'steady',
            label: 'Put the phone face-down and try to breathe',
            onChoose: (ctx) => {
              ctx.adjustStat('willpower', -3);
              ctx.adjustStat('heat', 4);
            },
          },
        ],
      },
    },
  },

  scene_moretti_collection: {
    id: 'scene_moretti_collection',
    title: 'Collection',
    arcId: 'arc_prologue',
    locationId: 'apartment',
    summary: 'You ignored Vincent Moretti’s deadline.',
    skippable: false,
    entryBeatId: 'lock',
    beats: {
      lock: {
        id: 'lock',
        speakerName: 'Narration',
        locationLabel: 'Studio 4B',
        paragraphs: [
          'Saturday starts with the wrong kind of noise.',
          'Not the radiator. Not a neighbor. The door takes the chain hard enough that the hardware screams, then gives. Wood splinters. The hallway light spills in behind two shapes that already know the layout of a room this small.',
          'You don’t make it out of bed cleanly. A hand finds your mouth. Another finds your wrist. The third point of contact is a knee that puts your shoulders into the mattress and keeps them there.',
          'You try to yell. The sound goes nowhere useful.',
        ],
        nextBeatId: 'stairs',
      },
      stairs: {
        id: 'stairs',
        speakerName: 'Narration',
        locationLabel: 'Studio 4B · Stairwell',
        paragraphs: [
          'They don’t rush. Rushing is for amateurs and people who care about witnesses.',
          'A jacket goes over your head. Zip ties bite your wrists behind your back. Someone checks the window, the alley, the time on their phone, then nods once.',
          'You hit the stairwell sideways, half-dragged, half-walked. A landing. Another. The street smells like wet asphalt and early fryer oil. A van door slides open. You go in hard enough that your shoulder remembers it.',
        ],
        nextBeatId: 'van',
      },
      van: {
        id: 'van',
        speakerName: 'Narration',
        locationLabel: 'Lower Harbor · Van',
        paragraphs: [
          'The drive is quiet in the way that makes every turn feel intentional.',
          'Nobody talks to you. Nobody needs to. You count lefts and rights until the canal and the pier smell bleed together and the map in your head stops being useful.',
          'When the van stops, the jacket comes off. Concrete. A low ceiling. A table that has seen work that wasn’t paperwork.',
        ],
        nextBeatId: 'moretti',
      },
      moretti: {
        id: 'moretti',
        speakerName: 'Vincent Moretti',
        speakerRole: 'Creditor',
        locationLabel: 'Somewhere off Pier Row',
        paragraphs: [
          'Moretti is already there. Coat still on. The same folder you were supposed to sit in front of on Friday, open now like a finished argument.',
          'He doesn’t raise his voice. He never seems to need to.',
          '“I said Friday,” he tells you. “Clear as a receipt. You treated it like weather. Like it might pass if you stayed indoors.”',
          'One of the men shifts behind you. Moretti doesn’t look at him. He looks at you the way people look at a line item that has stopped being negotiable.',
          '“Clara took my money and vanished. You put your name under hers. That makes this simple. I don’t leave principal on the street, and I don’t send a second invitation after the first one gets ignored.”',
        ],
        nextBeatId: 'end',
      },
      end: {
        id: 'end',
        speakerName: 'Narration',
        locationLabel: 'Somewhere off Pier Row',
        paragraphs: [
          'He closes the folder with two fingers.',
          '“You had a way to work it off,” Moretti says. “You chose the other column.”',
          'What happens after that is efficient. Not theatrical. Not long enough for a speech of your own. The room has the practiced quiet of people who have done this before and expect to do it again.',
          'You understand, in the last clear stretch of thinking you get, that Vincent Moretti does not bluff about Saturday morning. He schedules it.',
        ],
        onEnter: (ctx) => {
          ctx.setFlag('early_bad_ending', true);
          ctx.markGameOver(
            'BAD ENDING 0 — You missed Friday. Saturday morning, Moretti collected the principal in person.',
          );
        },
        choices: [
          {
            id: 'ack',
            label: '…',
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
          'The Iron Anchor smells like old fryer oil, wet coats, and the kind of cleaning product that never quite wins.',
          'Moretti’s booth is in the back, away from the windows. He doesn’t stand when you walk up. Folder on the table. A whiskey he isn’t drinking. Two men at the rail who look like they’re watching the door for weather and mean something else entirely.',
          '“Sit,” he says. Not unfriendly. Not friendly either. “You’re already late in the only way that matters.”',
        ],
        onEnter: (ctx) => {
          ctx.setFlag('met_moretti', true);
        },
        nextBeatId: 'clara',
      },
      clara: {
        id: 'clara',
        speakerName: 'Vincent Moretti',
        speakerRole: 'Creditor',
        locationLabel: 'Iron Anchor · Back booth',
        paragraphs: [
          'He turns the folder so you can see the top sheet without touching it.',
          '“Clara came to me with a story. Dying. Expensive treatment. A son who still answered his phone. She needed a co-signer because her own paper was garbage and she knew it.”',
          '“I ran the numbers. I ran her. Clinic looked real enough on a first pass. She signed. You signed. Five hundred thousand left this place in cashier’s checks.”',
          'He sits back. The booth vinyl creaks.',
          '“Two days later the clinic number routed to a strip-mall realtor. The ferry log for the afternoon she ‘left for treatment’ has a gap where a person should be. Her phone’s a brick. She’s not in a hospital bed, Andrew. She’s gone. And she took my money with her.”',
        ],
        nextBeatId: 'debt',
      },
      debt: {
        id: 'debt',
        speakerName: 'Vincent Moretti',
        speakerRole: 'Creditor',
        locationLabel: 'Iron Anchor · Back booth',
        paragraphs: [
          '“I don’t chase ghosts across half the coast for sport. I collect from the name still on the note.”',
          'His finger lands on your signature. Not hard. Precise.',
          '“That’s you. Alive. Local. Employed enough to keep a studio with a radiator that complains. The debt didn’t vanish when she did. It slid. You’re under it now.”',
          'One of the men at the rail shifts his weight. Moretti doesn’t glance over. He doesn’t need the theater. The room already understands who sets the temperature.',
        ],
        nextBeatId: 'offer',
      },
      offer: {
        id: 'offer',
        speakerName: 'Vincent Moretti',
        speakerRole: 'Creditor',
        locationLabel: 'Iron Anchor · Back booth',
        paragraphs: [
          '“I’m going to offer you a way to work this that doesn’t end with you disappearing into a ledger.”',
          '“Across the canal, Helena Vane runs The Velvet Ledger. Women only. High tables. Private rooms. Money moves through that place in ways I can’t see from the street, and I need eyes inside.”',
          '“Problem is, my guys are known. Faces. Tattoos. The kind of recognition that gets a man turned around at the service door before he orders a drink. I can’t put them on that floor without lighting up every camera Vane owns.”',
          'He studies you the way a contractor studies a gap in a wall.',
          '“You, I can dress. New name. References that already exist if anyone checks. You go in as staff. You keep your head down. You tell me what matters—who’s protected, where the real books sit, who Vane trusts when the doors lock. Debt moves the right direction. You stay breathing.”',
        ],
        nextBeatId: 'alternative',
      },
      alternative: {
        id: 'alternative',
        speakerName: 'Vincent Moretti',
        speakerRole: 'Creditor',
        locationLabel: 'Iron Anchor · Back booth',
        paragraphs: [
          '“If you walk out of here without taking the job, I recover the principal the other way.”',
          'He says it flat. No smile. No apology layered on top to make it easier to hear.',
          '“You’re young. Clean enough baseline. There is a market that does not ask how a kidney got on a tray, and it pays a fraction of half a million, which is still better than a hole in my accounts. I don’t prefer that column. I use it when someone decides they’re too proud to work.”',
          'The whiskey still sits untouched. The folder stays open.',
          '“So. You put on a skirt and a name that isn’t yours, and you earn this down from the inside. Or my people stop having a reason to keep you in one piece. Those are the terms. Say which one you’re living with.”',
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
          'Moretti nods once, like you checked a box he expected.',
          '“On paper you’re Valerie Mercer. Service track. References are already planted where Vane’s people look. You start in the corridor jobs and you don’t get clever until I say so.”',
          'He slides a garment box across the table, then a keycard in a plain sleeve. The box is heavier than clothes should feel.',
          '“Miss a check-in and we revisit the other option. Bring me something worth the risk I just took on a pizza kid with a dead woman’s signature under his.”',
          '“Get out of my booth. Looking scared is fine. Looking like you’re about to run is how people earn a Saturday they don’t walk away from.”',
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
        speakerName: 'Narration',
        locationLabel: 'Iron Anchor · Back booth',
        paragraphs: [
          'You say no. Or you say something that amounts to the same thing. The air in the booth doesn’t change temperature. Moretti’s expression barely does either.',
          '“I offered the version where you keep a schedule,” he says. “Remember that I started there.”',
        ],
        nextBeatId: 'refuse_2',
      },
      refuse_2: {
        id: 'refuse_2',
        speakerName: 'Vincent Moretti',
        speakerRole: 'Creditor',
        locationLabel: 'Iron Anchor · Back booth',
        paragraphs: [
          'He closes the folder. The soft sound is worse than a slam.',
          '“I don’t argue with pride. Pride is expensive and it doesn’t pay interest.”',
          'He nods once toward the rail. The two men move without conversation. One of them is already between you and the front door before you’ve fully turned your head.',
        ],
        nextBeatId: 'refuse_3',
      },
      refuse_3: {
        id: 'refuse_3',
        speakerName: 'Narration',
        locationLabel: 'Iron Anchor · Back',
        paragraphs: [
          'There isn’t a chase worth describing. The hallway behind the kitchen is narrow. The exit that isn’t for customers opens on an alley that doesn’t care about you.',
          'A hand between your shoulders. Concrete. The kind of quiet that means the bar’s music was always a convenience, not a shield.',
          'Moretti doesn’t follow you out. He doesn’t need to watch. The men who work for him already know which parts of a person still have value when the debt can’t be worked off in clothes and a fake name.',
          'You had a Friday meeting. You used it to say no. Vincent Moretti does not leave that answer on the table.',
        ],
        onEnter: (ctx) => {
          ctx.setFlag('early_bad_ending', true);
          ctx.markGameOver(
            'BAD ENDING 0 — Principal recovered. You refused the placement. What happens behind the Iron Anchor stays off the record.',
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
          'She tips a little extra foam onto your cup without commenting on it. “You look like you needed the good pour.”',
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
