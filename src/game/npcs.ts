import type {NpcDefinition} from '../engine/types';

export const NPCS: Record<string, NpcDefinition> = {
  mom: {
    id: 'mom',
    name: 'Mom',
    role: 'Estranged Parent',
    initial: 'M',
    accentColor: '#f0a0c0',
    bio: 'Andrew has not seen her in years. The texts sound careful. The café meeting will decide what that means.',
    scheduleSummary: ['By arrangement', 'Harborview Café'],
    talkSceneId: 'scene_cafe_meeting',
    presence: [
      {
        locationId: 'cafe',
        subLocationId: 'cafe_corner',
        timeSlots: ['Afternoon', 'Evening'],
        condition: (s) =>
          s.flags.mom_meeting_scheduled === true &&
          Number(s.flags.mom_meeting_day) > 0 &&
          s.day >= Number(s.flags.mom_meeting_day) &&
          s.flags.met_mom !== true,
        statusText: 'Waiting at the corner table by the rainy window',
      },
    ],
    getQuestHint: (s) => {
      if (s.flags.met_mom === true && s.flags.mom_no_show !== true) {
        if (Number(s.flags.mom_checkin_day) > 0 && s.day < Number(s.flags.mom_checkin_day)) {
          return `Check in with Mom at the café on Day ${s.flags.mom_checkin_day}.`;
        }
        if (Number(s.flags.mom_checkin_day) > 0 && s.day >= Number(s.flags.mom_checkin_day)) {
          return 'Mom asked to meet again at Harborview Café.';
        }
      }
      if (
        s.flags.mom_meeting_scheduled === true &&
        Number(s.flags.mom_meeting_day) > 0 &&
        s.flags.met_mom !== true
      ) {
        return `Meet Mom at Harborview Café on Day ${s.flags.mom_meeting_day}.`;
      }
      return null;
    },
  },

  moretti: {
    id: 'moretti',
    name: 'Vincent Moretti',
    role: 'Creditor · Iron Anchor',
    initial: 'V',
    accentColor: '#c8a45a',
    bio: 'Owns the note Andrew co-signed. Collects quietly until he does not.',
    scheduleSummary: ['Afternoon – Late Night', 'Iron Anchor · Pier 9'],
    talkSceneId: 'scene_iron_anchor_terms',
    presence: [
      {
        locationId: 'iron_anchor',
        subLocationId: 'anchor_booth',
        timeSlots: ['Afternoon', 'Evening', 'Late Night'],
        condition: (s) =>
          s.flags.moretti_contacted === true && s.flags.met_moretti !== true,
        statusText: 'Back booth. Folder open. Whiskey untouched.',
      },
      {
        locationId: 'iron_anchor',
        subLocationId: 'anchor_booth',
        timeSlots: ['Afternoon', 'Evening', 'Late Night'],
        condition: (s) => s.flags.agreed_to_undercover === true,
        statusText: 'Checking collections on a scratched tablet',
      },
    ],
    getQuestHint: (s) => {
      if (s.flags.agreed_to_undercover === true) {
        return 'Work the undercover placement and keep Moretti fed with usable intel.';
      }
      if (Number(s.flags.moretti_deadline_day) > 0 && s.flags.met_moretti !== true) {
        return `Meet Moretti at The Iron Anchor before Day ${s.flags.moretti_deadline_day}, or his people collect another way.`;
      }
      return null;
    },
  },

  derek: {
    id: 'derek',
    name: 'Derek',
    role: 'Shift Lead · Harbor Slice',
    initial: 'D',
    accentColor: '#ff8a5b',
    bio: 'Runs the Friday rush like a war. Pays in cash and leftover slices.',
    scheduleSummary: ['Morning – Evening', 'Harbor Slice'],
    talkSceneId: 'scene_talk_derek',
    presence: [
      {
        locationId: 'pizza_job',
        subLocationId: 'slice_counter',
        timeSlots: ['Morning', 'Afternoon', 'Evening'],
        weekdaysOnly: true,
        statusText: 'Barking ticket times over the heat lamps',
      },
    ],
    getQuestHint: (s) => {
      if (s.flags.agreed_to_undercover === true) return null;
      return 'Pick up pizza shifts for cash while the rest of your life catches fire.';
    },
  },

  clara: {
    id: 'clara',
    name: 'Clara Lin',
    role: 'Barista · Harborview Café',
    initial: 'C',
    accentColor: '#00d4aa',
    bio: 'Remembers regulars and notices when someone looks like they have not slept.',
    scheduleSummary: ['Morning – Evening', 'Harborview Café'],
    talkSceneId: 'scene_talk_clara',
    presence: [
      {
        locationId: 'cafe',
        subLocationId: 'cafe_counter',
        timeSlots: ['Morning', 'Afternoon', 'Evening'],
        condition: (s) =>
          s.flags.met_mom === true ||
          (s.flags.mom_meeting_day != null &&
            Number(s.flags.mom_meeting_day) > 0 &&
            s.day >= Number(s.flags.mom_meeting_day)),
        statusText: 'Pulling shots and wiping the same stretch of bar',
      },
    ],
    getQuestHint: () => null,
  },
};
