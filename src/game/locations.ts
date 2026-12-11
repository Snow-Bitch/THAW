import type {DistrictDefinition, LocationDefinition} from '../engine/types';

function pick<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)]!;
}

const GAME_EVENTS = [
  {
    title: 'Ranked anxiety',
    body: 'You lose two matches in a row and almost throw the mouse. Almost.',
    apply: (ctx: any) => {
      ctx.adjustStat('willpower', -2);
      ctx.adjustStat('energy', -4);
    },
  },
  {
    title: 'Clip compilation',
    body: 'A friend dumps a 40-minute highlight reel into chat. You watch all of it.',
    apply: (ctx: any) => {
      ctx.adjustStat('energy', -3);
      ctx.adjustStat('lewd', -1);
    },
  },
  {
    title: 'Lucky streak',
    body: 'For twenty minutes the game feels solved. It will not last. You enjoy it anyway.',
    apply: (ctx: any) => {
      ctx.adjustStat('willpower', 3);
      ctx.adjustStat('energy', -5);
    },
  },
  {
    title: 'Toxic lobby',
    body: 'Someone screams slurs over a missed ult. You mute the channel and keep grinding.',
    apply: (ctx: any) => {
      ctx.adjustStat('willpower', -3);
      ctx.adjustStat('heat', 2);
    },
  },
  {
    title: 'Queue simulator',
    body: 'You spend more time in menus than in matches. The clock still moves.',
    apply: (ctx: any) => {
      ctx.adjustStat('energy', -2);
    },
  },
];

const PORN_EVENTS = [
  {
    title: 'Old folder',
    body: 'You open a directory you have not touched in months. Familiar faces. Familiar guilt.',
    apply: (ctx: any) => {
      ctx.adjustStat('lewd', 4);
      ctx.adjustStat('heat', 6);
      ctx.adjustStat('willpower', -2);
    },
  },
  {
    title: 'Autoplay spiral',
    body: 'One recommended thumbnail becomes six. The room feels warmer than it should.',
    apply: (ctx: any) => {
      ctx.adjustStat('lewd', 5);
      ctx.adjustStat('heat', 8);
      ctx.adjustStat('energy', -3);
    },
  },
  {
    title: 'Wrong tab',
    body: 'You almost leave a very loud tab open. You close it hard enough to rattle the desk.',
    apply: (ctx: any) => {
      ctx.adjustStat('lewd', 2);
      ctx.adjustStat('willpower', 2);
      ctx.adjustStat('heat', 3);
    },
  },
  {
    title: 'Afterglow static',
    body: 'When the screen goes dark you sit there longer than you meant to, empty and a little mean at yourself.',
    apply: (ctx: any) => {
      ctx.adjustStat('lewd', 3);
      ctx.adjustStat('heat', -4);
      ctx.adjustStat('willpower', -3);
      ctx.adjustStat('energy', -4);
    },
  },
];

const PIZZA_EVENTS = [
  {
    title: 'Wrong ticket',
    body: 'You almost hand a meat-lover’s to a kid who asked for cheese. Catch it. Barely. Derek pretends not to see.',
    apply: (ctx: any) => {
      ctx.adjustStat('skill', 1);
      ctx.adjustStat('willpower', -1);
    },
  },
  {
    title: 'Rush spike',
    body: 'Three cars hit the lot at once. The oven beeps like it is panicking with you. You keep the line moving anyway.',
    apply: (ctx: any) => {
      ctx.adjustStat('skill', 2);
      ctx.adjustStat('energy', -3);
    },
  },
  {
    title: 'Coupon argument',
    body: 'A guy wants a deal that expired in February. You smile until your face hurts. He leaves a dollar tip out of spite.',
    apply: (ctx: any) => {
      ctx.adjustStat('cash', 1);
      ctx.adjustStat('willpower', -2);
    },
  },
  {
    title: 'Burned crust',
    body: 'One pie goes too far. Derek points at it without looking at you. You eat the evidence in the back like a criminal.',
    apply: (ctx: any) => {
      ctx.adjustStat('skill', 1);
      ctx.adjustStat('hygiene', -2);
    },
  },
  {
    title: 'Nice regular',
    body: 'The Tuesday woman remembers your name and tips in actual bills. For ten seconds the job feels almost fine.',
    apply: (ctx: any) => {
      ctx.adjustStat('cash', 5);
      ctx.adjustStat('willpower', 2);
    },
  },
  {
    title: 'Soda machine',
    body: 'The fountain spits syrup water and then nothing. You clean the nozzle with the dignity of a person who has done this before.',
    apply: (ctx: any) => {
      ctx.adjustStat('hygiene', -3);
      ctx.adjustStat('skill', 1);
    },
  },
  {
    title: 'Dead air',
    body: 'A slow hour. You wipe the same stretch of counter twice and listen to the radio argue with static.',
    apply: (ctx: any) => {
      ctx.adjustStat('energy', -1);
      ctx.adjustStat('willpower', 1);
    },
  },
  {
    title: 'Box tower',
    body: 'You build a stack of boxes that looks architectural until someone sneezes near it. It survives. You take the win.',
    apply: (ctx: any) => {
      ctx.adjustStat('skill', 1);
    },
  },
];

const STREAM_EVENTS = [
  {
    title: 'Background noise',
    body: 'A variety streamer talks about nothing for an hour. It is oddly comforting.',
    apply: (ctx: any) => {
      ctx.adjustStat('willpower', 2);
      ctx.adjustStat('energy', -2);
    },
  },
  {
    title: 'Donation goal',
    body: 'Chat loses its mind over a fake goal bar. You almost tip. You do not.',
    apply: (ctx: any) => {
      ctx.adjustStat('cash', 0);
      ctx.adjustStat('willpower', 1);
    },
  },
  {
    title: 'Raid inbound',
    body: 'Three thousand people slam into a 40-viewer stream. The chat becomes unreadable confetti.',
    apply: (ctx: any) => {
      ctx.adjustStat('energy', -3);
      ctx.adjustStat('heat', 1);
    },
  },
  {
    title: 'Soft late-night talk',
    body: 'Someone answers viewer questions in a near-whisper. Outside, a siren passes and fades.',
    apply: (ctx: any) => {
      ctx.adjustStat('willpower', 3);
      ctx.adjustStat('energy', -2);
    },
  },
  {
    title: 'Clip bait',
    body: 'You watch the same failed stunt six times in different react compilations before you notice.',
    apply: (ctx: any) => {
      ctx.adjustStat('energy', -4);
      ctx.adjustStat('lewd', -1);
    },
  },
];

export const DISTRICTS: Record<string, DistrictDefinition> = {
  lower_harbor: {
    id: 'lower_harbor',
    name: 'Lower Harbor',
    tagline: 'Walk-ups, wet sidewalks, and rent that never goes down.',
    order: 1,
  },
  harborfront: {
    id: 'harborfront',
    name: 'Harborfront',
    tagline: 'Ferry noise, café glass, and people pretending to be on time.',
    order: 2,
  },
  pier_row: {
    id: 'pier_row',
    name: 'Pier Row',
    tagline: 'Bars that do not advertise and debts that do.',
    order: 3,
  },
  canal: {
    id: 'canal',
    name: 'Canal Street',
    tagline: 'Private doors, brass locks, and rules written in posture.',
    order: 4,
  },
};

export const LOCATIONS: Record<string, LocationDefinition> = {
  apartment: {
    id: 'apartment',
    districtId: 'lower_harbor',
    name: 'Your Apartment',
    subtitle: 'Studio 4B · Lower Harbor',
    description:
      'Your cramped fourth-floor walk-up. One window, one radiator, one life that still mostly fits inside these walls.',
    travelTime: 0,
    isHome: true,
    subLocations: [
      {
        id: 'apt_room',
        locationId: 'apartment',
        name: 'Your Room',
        subtitle: 'Bed, laundry chair, and a view of wet slate roofs.',
        hasEventBadge: (s) =>
          s.flags.tut_out_of_bed === true &&
          s.flags.tut_hygiene_done === true &&
          s.flags.tut_uniform_on !== true,
        actions: [
          {
            id: 'wear_uniform',
            label: 'Put on Harbor Slice uniform',
            subtitle: 'Equip polo, work pants, and sneakers from your wardrobe.',
            energyCost: 0,
            timeAdvance: 0,
            condition: (s) =>
              s.flags.tut_out_of_bed === true && s.flags.tut_uniform_on !== true,
            isLocked: (s) =>
              s.flags.tut_hygiene_done !== true
                ? 'Brush your teeth and shower in the Bathroom first'
                : null,
            onPerform: (ctx) => {
              if (ctx.state.flags.tut_hygiene_done !== true) {
                return 'Bathroom first. Derek can smell sleep on people.';
              }
              ctx.equipCloth('pizza_polo');
              ctx.equipCloth('pizza_slacks');
              ctx.equipCloth('sneakers_cheap');
              ctx.setFlag('tut_uniform_on', true);
              ctx.setFlag('tutorial_day1_done', true);
              ctx.unlockLocation('pizza_job');
              return 'Red polo, black pants, sneakers. Use City Map (sidebar or the Travel button above) and go to Harbor Slice.';
            },
          },
          {
            id: 'open_wardrobe',
            label: 'Open wardrobe',
            subtitle: 'Change clothes. Only available here and at a few key places later.',
            energyCost: 0,
            timeAdvance: 0,
            condition: (s) => s.flags.tut_out_of_bed === true,
            // Handled in App: switches to wardrobe view (does not run engine onPerform)
          },
          {
            id: 'sleep',
            label: 'Sleep until morning',
            subtitle: 'Restore Energy. Advance to the next day.',
            energyCost: 0,
            timeAdvance: 0,
            condition: (s) =>
              s.timeSlotIndex >= 2 && s.flags.tut_uniform_on === true,
            onPerform: (ctx) => {
              const slots = 4 - ctx.state.timeSlotIndex;
              ctx.advanceTime(slots > 0 ? slots : 4);
              ctx.setStat('energy', ctx.state.stats.maxEnergy);
              ctx.adjustStat('willpower', 3);
              if (
                Number(ctx.state.flags.moretti_deadline_day) > 0 &&
                ctx.state.day >= Number(ctx.state.flags.moretti_deadline_day) &&
                ctx.state.flags.met_moretti !== true
              ) {
                // Break-in / collection scene instead of an instant text dump
                ctx.state.flags.__startScene = 'scene_moretti_collection';
                return 'Something is wrong with the lock.';
              }
              if (
                ctx.state.flags.mom_no_show === true &&
                ctx.state.flags.moretti_contacted !== true
              ) {
                // Text arrives, but do not force-open Phone — rails block other actions
                // until the player checks it themselves.
                ctx.setFlag('moretti_contacted', true);
                ctx.setFlag('moretti_text_read', false);
                ctx.setFlag('pending_phone_contact', 'moretti');
                const day = ctx.state.day;
                const weekdayIndex = (day - 1) % 7;
                const daysUntilFriday = (4 - weekdayIndex + 7) % 7 || 7;
                const deadline = day + daysUntilFriday;
                ctx.setFlag('moretti_meet_day', deadline);
                ctx.setFlag('moretti_deadline_day', deadline + 1);
                ctx.unlockLocation('iron_anchor');
                ctx.triggerMessage('moretti_summons');
              }
              return 'You sleep in broken stretches and wake to the same radiator song.';
            },
          },
          {
            id: 'nap',
            label: 'Crash for a while',
            subtitle: 'Recover some Energy. Advance one time slot.',
            energyCost: 0,
            timeAdvance: 1,
            condition: (s) => s.flags.tutorial_day1_done === true,
            onPerform: (ctx) => {
              ctx.adjustStat('energy', 18);
              return 'You doze with your shoes still on. It helps more than it should.';
            },
          },
          {
            id: 'eat_noodles',
            label: 'Eat instant noodles',
            subtitle: 'Cheap fuel. +10 Energy.',
            energyCost: 0,
            timeAdvance: 0,
            condition: (s) => s.flags.tut_out_of_bed === true,
            onPerform: (ctx) => {
              ctx.adjustStat('energy', 10);
              ctx.adjustStat('hygiene', -1);
              return 'Steam, sodium, and five quiet minutes that count as dinner.';
            },
          },
        ],
      },
      {
        id: 'apt_bathroom',
        locationId: 'apartment',
        name: 'Bathroom',
        subtitle: 'A shower that argues about water pressure.',
        hasEventBadge: (s) =>
          s.flags.tut_out_of_bed === true && s.flags.tut_hygiene_done !== true,
        actions: [
          {
            id: 'brush_teeth',
            label: 'Brush your teeth',
            subtitle: 'Mint, cold water, baseline adulting.',
            energyCost: 0,
            timeAdvance: 0,
            condition: (s) => s.flags.tut_out_of_bed === true,
            onPerform: (ctx) => {
              ctx.setFlag('tut_brushed_teeth', true);
              ctx.adjustStat('hygiene', 8);
              if (
                ctx.state.flags.tut_brushed_teeth === true &&
                ctx.state.flags.tut_showered === true
              ) {
                ctx.setFlag('tut_hygiene_done', true);
              }
              // re-check after flag set in same action
              if (ctx.state.flags.tut_showered === true) {
                ctx.setFlag('tut_hygiene_done', true);
                return 'Minty. Done. Shower’s handled too—back to your room and get the uniform on.';
              }
              return 'Teeth done. You still need a shower before Derek lets you near customers.';
            },
          },
          {
            id: 'shower',
            label: 'Take a shower',
            subtitle: 'Wake up properly. Restores Hygiene.',
            energyCost: 0,
            timeAdvance: 0,
            condition: (s) => s.flags.tut_out_of_bed === true,
            onPerform: (ctx) => {
              ctx.setFlag('tut_showered', true);
              ctx.adjustStat('hygiene', 30);
              if (ctx.state.flags.tut_brushed_teeth === true) {
                ctx.setFlag('tut_hygiene_done', true);
                return 'Hot water, thin towel, good enough. Teeth are done—room next, then the uniform.';
              }
              return 'Shower done. Brush your teeth before you call yourself ready.';
            },
          },
          {
            id: 'quick_wash',
            label: 'Wash face only',
            subtitle: 'Not enough for Derek’s standards on a workday.',
            energyCost: 0,
            timeAdvance: 0,
            condition: (s) => s.flags.tutorial_day1_done === true,
            onPerform: (ctx) => {
              ctx.adjustStat('hygiene', 10);
              return 'Better than nothing. Barely.';
            },
          },
        ],
      },
      {
        id: 'apt_computer',
        locationId: 'apartment',
        name: 'Desk Computer',
        subtitle: 'Pass time the long way. Random rabbit holes included.',
        isAvailable: (s) => s.flags.tut_uniform_on === true,
        lockedSubtitle: 'Finish getting ready for work first.',
        hasEventBadge: (s) => s.flags.moretti_contacted === true && s.flags.met_moretti !== true,
        actions: [
          {
            id: 'play_games',
            label: 'Play games',
            subtitle: 'Queue up and burn a time slot.',
            energyCost: 8,
            timeAdvance: 1,
            onPerform: (ctx) => {
              const ev = pick(GAME_EVENTS);
              ev.apply(ctx);
              return `${ev.title} — ${ev.body}`;
            },
          },
          {
            id: 'watch_porn',
            label: 'Watch porn',
            subtitle: 'Private tab. One time slot. No judgment from the radiator.',
            energyCost: 4,
            timeAdvance: 1,
            onPerform: (ctx) => {
              const ev = pick(PORN_EVENTS);
              ev.apply(ctx);
              return `${ev.title} — ${ev.body}`;
            },
          },
          {
            id: 'watch_streams',
            label: 'Watch livestreams',
            subtitle: 'Let other people be interesting for a while.',
            energyCost: 3,
            timeAdvance: 1,
            onPerform: (ctx) => {
              const ev = pick(STREAM_EVENTS);
              ev.apply(ctx);
              return `${ev.title} — ${ev.body}`;
            },
          },
          {
            id: 'check_deadlines',
            label: 'Stare at the calendar',
            subtitle: 'Remind yourself what day it is and what is coming.',
            energyCost: 0,
            timeAdvance: 0,
            onPerform: (ctx) => {
              const s = ctx.state;
              const lines = [`It is Day ${s.day}.`];
              if (
                Number(s.flags.mom_meeting_day) > 0 &&
                s.flags.met_mom !== true
              ) {
                lines.push(`Café with Mom: Day ${s.flags.mom_meeting_day}.`);
              }
              if (
                Number(s.flags.mom_checkin_day) > 0 &&
                s.flags.mom_no_show !== true
              ) {
                lines.push(`Mom check-in: Day ${s.flags.mom_checkin_day}.`);
              }
              if (
                Number(s.flags.moretti_deadline_day) > 0 &&
                s.flags.met_moretti !== true
              ) {
                lines.push(
                  `Moretti wants you at the Iron Anchor before Day ${s.flags.moretti_deadline_day}. Missing him is not survivable.`,
                );
              }
              if (lines.length === 1) lines.push('No marked deadlines. For now.');
              return lines.join(' ');
            },
          },
        ],
      },
    ],
  },

  pizza_job: {
    id: 'pizza_job',
    districtId: 'harborfront',
    name: 'Harbor Slice',
    subtitle: 'Pizza Joint · Ferry Row',
    description:
      'Ticket printer, heat lamps, and a tip jar that never quite fills. Your weekday paycheck lives here.',
    travelTime: 1,
    unlockHint: 'Put on your Harbor Slice uniform in Your Room after the bathroom.',
    subLocations: [
      {
        id: 'slice_counter',
        locationId: 'pizza_job',
        name: 'Front Counter',
        subtitle: 'Orders, ovens, and Derek’s voice over both.',
        isAvailable: (s) => s.timeSlotIndex <= 2,
        hasEventBadge: (s) =>
          s.day === 1 &&
          s.timeSlotIndex >= 1 &&
          s.flags.mom_text_started !== true,
        actions: [
          {
            id: 'work_shift',
            label: 'Work a shift',
            subtitle: 'Earn cash. Spend Energy. Let the day move.',
            energyCost: 18,
            timeAdvance: 1,
            condition: (s) => s.timeSlotIndex <= 2,
            isLocked: (s) =>
              s.flags.tut_uniform_on !== true
                ? 'Wear the Harbor Slice uniform first'
                : s.equipped.top !== 'pizza_polo' || s.equipped.bottom !== 'pizza_slacks'
                  ? 'Put the polo and work pants back on'
                  : null,
            onPerform: (ctx) => {
              ctx.adjustStat('cash', 45);
              ctx.adjustStat('skill', 1);
              ctx.adjustStat('hygiene', -8);
              // Day 1 mid-shift: cutscene → phone UI
              if (
                ctx.state.day === 1 &&
                ctx.state.flags.mom_text_started !== true &&
                ctx.state.timeSlotIndex >= 1
              ) {
                ctx.setFlag('__startScene', 'scene_midshift_sms');
                return 'The ticket rail thins. Your phone starts buzzing in the apron pocket.';
              }
              // Nudge if player never opened the thread
              if (
                ctx.state.day >= 1 &&
                ctx.state.flags.mom_text_started === true &&
                ctx.state.flags.mom_meeting_scheduled !== true &&
                ctx.state.day <= 2
              ) {
                ctx.triggerMessage('mom_text_nudge');
              }
              const ev = pick(PIZZA_EVENTS);
              ev.apply(ctx);
              return `${ev.title} — ${ev.body} (+$45)`;
            },
          },
          {
            id: 'talk_derek',
            label: 'Talk to Derek',
            subtitle: 'Shift lead small talk / complaints.',
            energyCost: 0,
            timeAdvance: 0,
            sceneId: 'scene_talk_derek',
          },
        ],
      },
      {
        id: 'slice_break',
        locationId: 'pizza_job',
        name: 'Back Alley Break',
        subtitle: 'Milk crates and the smell of wet cardboard.',
        actions: [
          {
            id: 'smoke_break',
            label: 'Take five outside',
            subtitle: 'Catch your breath. Small Energy recovery.',
            energyCost: 0,
            timeAdvance: 0,
            onPerform: (ctx) => {
              ctx.adjustStat('energy', 6);
              ctx.adjustStat('willpower', 1);
              return 'Cold air. Ferry horn somewhere out in the fog. You get about a minute before the door needs you again.';
            },
          },
        ],
      },
    ],
  },

  cafe: {
    id: 'cafe',
    districtId: 'harborfront',
    name: 'Harborview Café',
    subtitle: 'Ferry Row · Corner Tables',
    description:
      'Chipped mugs, fogged windows, and the kind of privacy that only exists because nobody is really listening.',
    travelTime: 1,
    unlockHint: 'Unlocks when Mom sets a meeting over text.',
    subLocations: [
      {
        id: 'cafe_corner',
        locationId: 'cafe',
        name: 'Corner Table',
        subtitle: 'Window seat. Best place in the room to wait for someone.',
        hasEventBadge: (s) =>
          (s.flags.mom_meeting_scheduled === true &&
            Number(s.flags.mom_meeting_day) > 0 &&
            s.day >= Number(s.flags.mom_meeting_day) &&
            s.flags.met_mom !== true) ||
          (s.flags.signed_loan === true &&
            Number(s.flags.mom_checkin_day) > 0 &&
            s.day >= Number(s.flags.mom_checkin_day) &&
            s.flags.mom_no_show !== true),
        autoTriggerSceneId: (s) => {
          if (
            s.flags.mom_meeting_scheduled === true &&
            Number(s.flags.mom_meeting_day) > 0 &&
            s.day >= Number(s.flags.mom_meeting_day) &&
            s.flags.met_mom !== true &&
            !s.completedSceneIds.includes('scene_cafe_meeting')
          ) {
            return 'scene_cafe_meeting';
          }
          if (
            s.flags.signed_loan === true &&
            Number(s.flags.mom_checkin_day) > 0 &&
            s.day >= Number(s.flags.mom_checkin_day) &&
            s.flags.mom_no_show !== true &&
            !s.completedSceneIds.includes('scene_cafe_no_show')
          ) {
            return 'scene_cafe_no_show';
          }
          return null;
        },
        actions: [
          {
            id: 'wait_corner',
            label: 'Sit and wait',
            subtitle: 'Hold the table. See if anyone comes.',
            energyCost: 0,
            timeAdvance: 0,
            onPerform: (ctx) => {
              if (
                ctx.state.flags.mom_meeting_scheduled === true &&
                Number(ctx.state.flags.mom_meeting_day) > 0 &&
                ctx.state.day >= Number(ctx.state.flags.mom_meeting_day) &&
                ctx.state.flags.met_mom !== true
              ) {
                ctx.setFlag('__startScene', 'scene_cafe_meeting');
                return 'You take the corner table. The door keeps opening.';
              }
              if (
                ctx.state.flags.signed_loan === true &&
                Number(ctx.state.flags.mom_checkin_day) > 0 &&
                ctx.state.day >= Number(ctx.state.flags.mom_checkin_day) &&
                ctx.state.flags.mom_no_show !== true
              ) {
                ctx.setFlag('__startScene', 'scene_cafe_no_show');
                return 'You take the corner table. Minutes stretch.';
              }
              ctx.advanceTime(1);
              return 'You nurse a coffee and watch ferry lights smear across the glass.';
            },
          },
        ],
      },
      {
        id: 'cafe_counter',
        locationId: 'cafe',
        name: 'Service Counter',
        subtitle: 'Clara’s domain.',
        actions: [
          {
            id: 'buy_coffee',
            label: 'Buy a coffee',
            subtitle: '$4. A little Energy. A little dignity.',
            energyCost: 0,
            cashCost: 4,
            timeAdvance: 0,
            onPerform: (ctx) => {
              ctx.adjustStat('energy', 8);
              return 'Bitter, hot, and honest. Clara does not ask if you are okay.';
            },
          },
          {
            id: 'talk_clara',
            label: 'Talk to Clara',
            subtitle: 'A short counter conversation.',
            condition: (s) =>
              s.flags.met_mom === true ||
              (Number(s.flags.mom_meeting_day) > 0 &&
                s.day >= Number(s.flags.mom_meeting_day)),
            isLocked: (s) =>
              s.flags.met_mom === true ||
              (Number(s.flags.mom_meeting_day) > 0 &&
                s.day >= Number(s.flags.mom_meeting_day))
                ? null
                : 'Clara is busy until your scheduled café day',
            onPerform: (ctx) => {
              const pool = [
                'scene_talk_clara_a',
                'scene_talk_clara_b',
                'scene_talk_clara_c',
                'scene_talk_clara_d',
              ];
              ctx.setFlag('__startScene', pick(pool));
              return 'Clara looks up from the bar.';
            },
          },
        ],
      },
    ],
  },

  iron_anchor: {
    id: 'iron_anchor',
    districtId: 'pier_row',
    name: 'The Iron Anchor',
    subtitle: 'Pier 9 · Moretti’s Bar',
    description:
      'A low room that smells like old fryer oil and kept promises. Tourists do not finish their first drink here.',
    travelTime: 1,
    unlockHint: 'Vincent Moretti will tell you when to come.',
    subLocations: [
      {
        id: 'anchor_booth',
        locationId: 'iron_anchor',
        name: 'Back Booth',
        subtitle: 'Where numbers get collected.',
        hasEventBadge: (s) =>
          s.flags.moretti_contacted === true && s.flags.met_moretti !== true,
        autoTriggerSceneId: (s) => {
          if (
            s.flags.moretti_contacted === true &&
            s.flags.met_moretti !== true &&
            !s.completedSceneIds.includes('scene_iron_anchor_terms')
          ) {
            return 'scene_iron_anchor_terms';
          }
          return null;
        },
        actions: [
          {
            id: 'sit_booth',
            label: 'Approach the back booth',
            subtitle: 'He already knows you are here.',
            condition: (s) => s.flags.moretti_contacted === true,
            sceneId: 'scene_iron_anchor_terms',
          },
        ],
      },
      {
        id: 'anchor_bar',
        locationId: 'iron_anchor',
        name: 'Bar Rail',
        subtitle: 'Neon, scratched varnish, no questions.',
        actions: [
          {
            id: 'buy_whiskey',
            label: 'Order a cheap whiskey',
            subtitle: '$6. Does not help as much as you want.',
            cashCost: 6,
            timeAdvance: 0,
            onPerform: (ctx) => {
              ctx.adjustStat('willpower', 2);
              ctx.adjustStat('energy', -2);
              return 'It burns. For a second the room softens.';
            },
          },
        ],
      },
    ],
  },

  velvet_ledger: {
    id: 'velvet_ledger',
    districtId: 'canal',
    name: 'The Velvet Ledger',
    subtitle: 'Canal Street · Women-Only Salon',
    description:
      'Helena Vane’s closed-door floor. Entry requires a cover identity and the willingness to keep it.',
    travelTime: 1,
    unlockHint: 'Agree to Moretti’s terms to receive placement.',
    subLocations: [
      {
        id: 'salon_lockers',
        locationId: 'velvet_ledger',
        name: 'Staff Locker Room',
        subtitle: 'Cedar, mirrors, and a tag that says VALERIE MERCER.',
        actions: [
          {
            id: 'open_wardrobe',
            label: 'Open wardrobe',
            subtitle: 'Change into cover clothes before hitting the floor.',
            timeAdvance: 0,
          },
          {
            id: 'change_cover',
            label: 'Quick-equip cover kit',
            subtitle: 'Puts on blouse, skirt, heels, pearls, and underlayer if owned.',
            timeAdvance: 0,
            onPerform: (ctx) => {
              for (const id of [
                'ivory_silk_blouse',
                'obsidian_pencil_skirt',
                'kitten_heel_pumps',
                'pearl_studs',
                'lace_camisole',
              ]) {
                if (ctx.state.wardrobe.includes(id)) ctx.equipCloth(id);
              }
              return 'Cover kit applied from your wardrobe.';
            },
          },
          {
            id: 'practice_poise',
            label: 'Practice posture & pour counts',
            subtitle: 'Grind Fem and Skill between shifts.',
            energyCost: 10,
            timeAdvance: 1,
            onPerform: (ctx) => {
              ctx.adjustStat('fem', 4);
              ctx.adjustStat('skill', 3);
              ctx.adjustStat('heat', 2);
              return 'You run the same motions until your hands stop arguing.';
            },
          },
        ],
      },
      {
        id: 'salon_bar',
        locationId: 'velvet_ledger',
        name: 'Brass Backbar',
        subtitle: 'Where undercover work actually starts.',
        actions: [
          {
            id: 'work_salon_shift',
            label: 'Work a salon shift',
            subtitle: 'Pay down debt. Risk suspicion. Learn the room.',
            energyCost: 22,
            timeAdvance: 1,
            condition: (s) => s.flags.agreed_to_undercover === true,
            onPerform: (ctx) => {
              const pay = 650;
              ctx.adjustStat('debt', -pay);
              ctx.adjustStat('cash', 40);
              ctx.adjustStat('skill', 2);
              ctx.adjustStat('hygiene', -10);
              ctx.state.shiftsCompleted += 1;
              return `Shift logged. $${pay.toLocaleString('en-US')} applied to debt. Tips in pocket.`;
            },
          },
        ],
      },
    ],
  },
};
