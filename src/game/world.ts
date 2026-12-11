import type {GameWorld} from '../engine/types';
import {CLOTHING_ITEMS, INVENTORY_ITEMS} from './items';
import {DISTRICTS, LOCATIONS} from './locations';
import {NPCS} from './npcs';
import {SCENES} from './scenes';

export const GAME_WORLD: GameWorld = {
  title: 'The House Always Wins',
  subtitle: 'A Lower Harbor story',
  startSceneId: 'scene_monday_wake',
  initialLocationId: 'apartment',
  initialSubLocationId: 'apt_room',
  initialUnlockedLocations: ['apartment'],
  initialStats: {
    debt: 0,
    cash: 35,
    masc: 55,
    fem: 8,
    attract: 12,
    energy: 80,
    maxEnergy: 100,
    hygiene: 60,
    suspicion: 0,
    skill: 10,
    willpower: 62,
    heat: 5,
    lewd: 10,
    rep: 0,
  },
  initialRank: 'outsider',
  initialEquipped: {
    top: 'sleep_tee',
    bottom: 'sleep_shorts',
  },
  initialWardrobe: [
    'sleep_tee',
    'sleep_shorts',
    'pizza_polo',
    'pizza_slacks',
    'sneakers_cheap',
    'worn_hoodie',
    'jeans_scuffed',
  ],
  initialInventory: {
    instant_noodles: 3,
    energy_drink: 1,
  },
  initialFlags: {
    playerName: 'Andrew',
    cover_name: 'Valerie Mercer',
    prologue_started: false,
    monday_wake_done: false,
    tut_out_of_bed: false,
    tut_brushed_teeth: false,
    tut_showered: false,
    tut_hygiene_done: false,
    tut_uniform_on: false,
    tutorial_day1_done: false,
    mom_text_started: false,
    mom_meeting_scheduled: false,
    mom_meeting_day: -1,
    met_mom: false,
    signed_loan: false,
    mom_checkin_day: -1,
    mom_no_show: false,
    mom_blocked: false,
    moretti_contacted: false,
    moretti_text_read: false,
    must_check_phone: false,
    moretti_dread_done: false,
    mom_identified: false,
    mom_trust: 0,
    mom_suspicion: 0,
    mom_believed: false,
    mom_saw_through: false,
    moretti_meet_day: -1,
    moretti_deadline_day: -1,
    met_moretti: false,
    agreed_to_undercover: false,
    early_bad_ending: false,
  },
  initialPinnedNpcs: ['mom', 'derek'],
  initialPhone: {},

  ranks: {
    outsider: {
      id: 'outsider',
      title: 'Line Cook Hours',
      order: 0,
      shiftPay: 0,
      cashTips: 0,
      minFem: 0,
      minSkill: 0,
      maxSuspicion: 100,
      description: 'Andrew’s name is still his own. The note has not found him yet.',
      perks: ['Weekday pizza shifts at Harbor Slice'],
    },
    bartender: {
      id: 'bartender',
      title: 'Backbar Apprentice',
      order: 1,
      shiftPay: 650,
      cashTips: 40,
      minFem: 20,
      minSkill: 12,
      maxSuspicion: 70,
      description: 'Cover identity planted inside The Velvet Ledger.',
      perks: ['Salon shift wages apply to debt'],
    },
    server: {
      id: 'server',
      title: 'Floor Server',
      order: 2,
      shiftPay: 1100,
      cashTips: 80,
      minFem: 40,
      minSkill: 28,
      maxSuspicion: 55,
      description: 'Trusted to carry crystal across the main floor.',
      perks: ['Higher debt payments', 'Main floor access'],
    },
    dealer: {
      id: 'dealer',
      title: 'Velvet Table Dealer',
      order: 3,
      shiftPay: 1850,
      cashTips: 120,
      minFem: 60,
      minSkill: 48,
      maxSuspicion: 45,
      description: 'Cards, eyes, and Matron Vane’s audit trail.',
      perks: ['Pit-adjacent intel'],
    },
    hostess: {
      id: 'hostess',
      title: 'Private Salon Hostess',
      order: 4,
      shiftPay: 3000,
      cashTips: 200,
      minFem: 78,
      minSkill: 65,
      maxSuspicion: 35,
      description: 'Inner-room placement. Highest risk, highest yield.',
      perks: ['Private ledger proximity'],
    },
  },

  districts: DISTRICTS,
  locations: LOCATIONS,
  clothing: CLOTHING_ITEMS,
  items: INVENTORY_ITEMS,
  npcs: NPCS,
  scenes: SCENES,

  contacts: {
    mom: {
      id: 'mom',
      name: 'Unknown Number',
      role: 'Local SMS',
      avatarInitial: 'M',
      accentColor: '#f0a0c0',
    },
    moretti: {
      id: 'moretti',
      name: 'Vincent Moretti',
      role: 'Creditor',
      avatarInitial: 'V',
      accentColor: '#c8a45a',
    },
  },

  phoneMessages: {
    mom_text_1: {
      id: 'mom_text_1',
      contactId: 'mom',
      text: 'Hey. I know this is out of nowhere. Is this still Andrew’s number?',
      replyIds: ['mom_r1_yes', 'mom_r1_who'],
    },
    mom_text_2: {
      id: 'mom_text_2',
      contactId: 'mom',
      text: 'It’s Mom. You don’t have to be happy about it. Can we talk in person? Harborview Café, day after tomorrow, afternoon. Corner table by the window.',
      replyIds: ['mom_r2_ok', 'mom_r2_why'],
    },
    mom_text_3: {
      id: 'mom_text_3',
      contactId: 'mom',
      text: 'Thank you. I’ll be there. If it’s too much you can leave. I mean it. — Mom',
      replyIds: [],
    },
    mom_text_why: {
      id: 'mom_text_why',
      contactId: 'mom',
      text: 'Because I ran out of ways to keep pretending distance was kinder. Please. One hour.',
      replyIds: ['mom_r2_ok'],
    },
    mom_text_nudge: {
      id: 'mom_text_nudge',
      contactId: 'mom',
      text: 'I know it’s easy to ignore a text. Harborview Café, day after tomorrow, afternoon. I’ll wait either way.',
      replyIds: ['mom_r2_ok', 'mom_r2_why'],
    },
    moretti_summons: {
      id: 'moretti_summons',
      contactId: 'moretti',
      text: 'Andrew. You co-signed $500,000. That note is mine now. Iron Anchor, Pier 9, Friday. Be there. If you’re not, we find you Saturday morning. — V. Moretti',
      replyIds: ['moretti_r_ok', 'moretti_r_what'],
    },
  },

  phoneReplies: {
    mom_r1_yes: {
      id: 'mom_r1_yes',
      label: 'Yeah, this is Andrew',
      text: 'Yeah. Who is this?',
      onSelect: (ctx) => {
        ctx.triggerMessage('mom_text_2');
        ctx.setFlag('mom_identified', true);
      },
    },
    mom_r1_who: {
      id: 'mom_r1_who',
      label: 'Who is this?',
      text: 'Who is this?',
      onSelect: (ctx) => {
        ctx.triggerMessage('mom_text_2');
        ctx.setFlag('mom_identified', true);
      },
    },
    mom_r2_ok: {
      id: 'mom_r2_ok',
      label: 'I’ll be there',
      text: 'Okay. Harborview Café, day after tomorrow. I’ll come.',
      onSelect: (ctx) => {
        ctx.setFlag('mom_meeting_scheduled', true);
        ctx.setFlag('mom_meeting_day', ctx.state.day + 2);
        ctx.setFlag('must_check_phone', false);
        ctx.unlockLocation('cafe');
        ctx.triggerMessage('mom_text_3');
      },
    },
    mom_r2_why: {
      id: 'mom_r2_why',
      label: 'Why now?',
      text: 'Why now? After years?',
      onSelect: (ctx) => {
        ctx.triggerMessage('mom_text_why');
      },
    },
    moretti_r_ok: {
      id: 'moretti_r_ok',
      label: 'I’ll be there',
      text: 'I’ll be there Friday.',
      onSelect: (ctx) => {
        ctx.adjustStat('willpower', -2);
      },
      npcFollowUp: 'Good. Back booth. Don’t make me dig.',
    },
    moretti_r_what: {
      id: 'moretti_r_what',
      label: 'What note?',
      text: 'What note? Who is this?',
      onSelect: (ctx) => {
        ctx.adjustStat('willpower', -1);
      },
      npcFollowUp:
        'The one with your name under a clinic stamp that doesn’t check out. Friday. Iron Anchor. Pier 9.',
    },
  },

  storyArcs: [
    {
      id: 'arc_prologue',
      title: 'Ordinary Days',
      subtitle: 'Pizza shifts, a mother’s text, and a note that does not stay buried.',
      steps: [
        {
          id: 'step_morning_routine',
          title: 'Morning routine',
          description: 'Get out of bed, use the bathroom, then put on your Harbor Slice uniform from the wardrobe.',
          isCompleted: (s) => s.flags.tut_uniform_on === true,
          isAvailable: () => true,
          triggerLocationId: 'apartment',
        },
        {
          id: 'step_work_monday',
          title: 'Work your Monday shift',
          description: 'Harbor Slice will keep you busy. Keep your phone on you.',
          isCompleted: (s) => s.flags.mom_text_started === true,
          isAvailable: (s) => s.flags.tut_uniform_on === true,
          triggerLocationId: 'pizza_job',
        },
        {
          id: 'step_mom_texts',
          title: 'Answer the unknown number',
          description: 'Use your Phone to finish the conversation and set a café day.',
          isCompleted: (s) => s.flags.mom_meeting_scheduled === true,
          isAvailable: (s) => s.flags.mom_text_started === true,
        },
        {
          id: 'step_cafe_meeting',
          title: 'Meet Mom at Harborview Café',
          description: 'Go on the scheduled day. Hear her out.',
          isCompleted: (s) => s.flags.signed_loan === true,
          isAvailable: (s) => s.flags.mom_meeting_scheduled === true,
          triggerLocationId: 'cafe',
        },
        {
          id: 'step_checkin',
          title: 'Return for the check-in',
          description: 'One week later at the same café.',
          isCompleted: (s) => s.flags.mom_no_show === true,
          isAvailable: (s) => s.flags.signed_loan === true,
          triggerLocationId: 'cafe',
        },
        {
          id: 'step_moretti',
          title: 'Survive Moretti’s Friday',
          description: 'Appear at The Iron Anchor before Saturday morning.',
          isCompleted: (s) => s.flags.met_moretti === true,
          isAvailable: (s) => s.flags.moretti_contacted === true,
          triggerLocationId: 'iron_anchor',
        },
      ],
    },
  ],

  arrivalTriggers: [
    {
      id: 'trig_cafe_meeting',
      locationId: 'cafe',
      sceneId: 'scene_cafe_meeting',
      once: true,
      priority: 40,
      condition: (s) =>
        s.flags.mom_meeting_scheduled === true &&
        s.flags.met_mom !== true &&
        Number(s.flags.mom_meeting_day) > 0 &&
        s.day >= Number(s.flags.mom_meeting_day),
    },
    {
      id: 'trig_cafe_no_show',
      locationId: 'cafe',
      sceneId: 'scene_cafe_no_show',
      once: true,
      priority: 40,
      condition: (s) =>
        s.flags.signed_loan === true &&
        s.flags.mom_no_show !== true &&
        Number(s.flags.mom_checkin_day) > 0 &&
        s.day >= Number(s.flags.mom_checkin_day),
    },
    {
      id: 'trig_iron_anchor',
      locationId: 'iron_anchor',
      sceneId: 'scene_iron_anchor_terms',
      once: true,
      priority: 40,
      condition: (s) =>
        s.flags.moretti_contacted === true && s.flags.met_moretti !== true,
    },
  ],

  tips: [
    {
      id: 'tip_phone',
      title: 'Phone threads matter',
      text: 'Mom and Moretti will reach you by text. Open Phone, reply, and watch for unread badges—some plot gates only move if you answer.',
    },
    {
      id: 'tip_computer',
      title: 'Passing time at home',
      text: 'After shifts, use the Desk Computer to play games, watch streams, or spiral a little. Each option advances time and can fire a random beat.',
    },
    {
      id: 'tip_deadlines',
      title: 'Friday is real',
      text: 'When Moretti names a deadline, missing it is a bad ending—not a reload hint. Sleeping past Saturday morning without meeting him ends the run.',
    },
    {
      id: 'tip_life_sim',
      title: 'No magic skips',
      text: 'Days advance because you work, loiter, and sleep. Check Stories for arc steps and the calendar on your computer if you forget a date.',
    },
  ],
};
