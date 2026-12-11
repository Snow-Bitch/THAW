import assert from 'node:assert/strict';
import test from 'node:test';
import {
  advanceSceneBeat,
  canTravel,
  chooseSceneOption,
  createInitialState,
  getActiveSceneAndBeat,
  markPhoneThreadRead,
  performRoomAction,
  sendCustomPhoneMessage,
  sendPhoneReply,
  selectSubLocation,
  travelToLocation,
} from './gameEngine.ts';
import {GAME_WORLD} from '../game/world.ts';
import {LOCATIONS} from '../game/locations.ts';

function finishWake(state: ReturnType<typeof createInitialState>) {
  // half_awake -> edge_of_bed -> up -> bathroom
  const sit = getActiveSceneAndBeat(state, GAME_WORLD)!.beat.choices!.find(
    (c) => c.id === 'sit_up',
  )!;
  state = chooseSceneOption(state, sit, GAME_WORLD);
  const getUp = getActiveSceneAndBeat(state, GAME_WORLD)!.beat.choices!.find(
    (c) => c.id === 'get_up',
  )!;
  state = chooseSceneOption(state, getUp, GAME_WORLD);
  const toBath = getActiveSceneAndBeat(state, GAME_WORLD)!.beat.choices![0];
  state = chooseSceneOption(state, toBath, GAME_WORLD);
  return state;
}

function bathroomAndUniform(state: ReturnType<typeof createInitialState>) {
  const bath = LOCATIONS.apartment.subLocations.find((s) => s.id === 'apt_bathroom')!;
  const brush = bath.actions.find((a) => a.id === 'brush_teeth')!;
  const shower = bath.actions.find((a) => a.id === 'shower')!;
  state = performRoomAction(state, brush, GAME_WORLD);
  state = performRoomAction(state, shower, GAME_WORLD);
  assert.equal(state.flags.tut_hygiene_done, true);

  const room = LOCATIONS.apartment.subLocations.find((s) => s.id === 'apt_room')!;
  const uniform = room.actions.find((a) => a.id === 'wear_uniform')!;
  state = performRoomAction(state, uniform, GAME_WORLD);
  assert.equal(state.flags.tut_uniform_on, true);
  assert.ok(state.unlockedLocationIds.includes('pizza_job'));
  return state;
}

test('day 1 tutorial: wake, bathroom, then uniform unlocks pizza job', () => {
  let state = createInitialState(GAME_WORLD);
  assert.equal(state.activeScene?.sceneId, 'scene_monday_wake');
  assert.equal(state.equipped.top, 'sleep_tee');

  state = finishWake(state);
  assert.equal(state.activeScene, null);
  assert.equal(state.flags.tut_out_of_bed, true);
  assert.equal(state.selectedSubLocationId, 'apt_bathroom');

  // Pizza still locked
  assert.ok(!state.unlockedLocationIds.includes('pizza_job'));

  state = bathroomAndUniform(state);
  assert.equal(state.equipped.top, 'pizza_polo');
  assert.equal(state.equipped.bottom, 'pizza_slacks');
});

test('pizza shift on day 1 triggers mom phone thread after tutorial', () => {
  let state = createInitialState(GAME_WORLD);
  state = finishWake(state);
  state = bathroomAndUniform(state);

  state = travelToLocation(state, 'pizza_job', GAME_WORLD);
  state = {...state, timeSlotIndex: 1};
  const work = LOCATIONS.pizza_job.subLocations
    .find((s) => s.id === 'slice_counter')!
    .actions.find((a) => a.id === 'work_shift')!;
  state = performRoomAction(state, work, GAME_WORLD);

  assert.equal(state.flags.mom_text_started, true);
  assert.ok(state.phone.mom?.messages.length >= 1);
});

test('phone replies schedule cafe meeting two days out', () => {
  let state = createInitialState(GAME_WORLD);
  state = finishWake(state);
  state = bathroomAndUniform(state);
  state = travelToLocation(state, 'pizza_job', GAME_WORLD);
  state = {...state, timeSlotIndex: 1};
  const work = LOCATIONS.pizza_job.subLocations
    .find((s) => s.id === 'slice_counter')!
    .actions.find((a) => a.id === 'work_shift')!;
  state = performRoomAction(state, work, GAME_WORLD);

  state = sendPhoneReply(state, 'mom', 'mom_r1_yes', GAME_WORLD);
  state = sendPhoneReply(state, 'mom', 'mom_r2_ok', GAME_WORLD);

  assert.equal(state.flags.mom_meeting_scheduled, true);
  assert.equal(Number(state.flags.mom_meeting_day), state.day + 2);
});


test('cafe no-show must not fire before check-in day', () => {
  let state = createInitialState(GAME_WORLD);
  // Simulate scheduled meeting without having signed yet
  state = {
    ...state,
    activeScene: null,
    day: 3,
    flags: {
      ...state.flags,
      tut_uniform_on: true,
      mom_meeting_scheduled: true,
      mom_meeting_day: 3,
      met_mom: false,
      signed_loan: false,
      mom_checkin_day: -1,
    },
    unlockedLocationIds: [...state.unlockedLocationIds, 'cafe', 'pizza_job'],
  };
  state = {
    ...state,
    currentLocationId: 'cafe',
  };
  state = selectSubLocation(state, 'cafe_corner', GAME_WORLD);
  assert.equal(state.activeScene?.sceneId, 'scene_cafe_meeting');

  // After meeting+sign, same day must NOT no-show
  state = {
    ...state,
    activeScene: null,
    day: 3,
    flags: {
      ...state.flags,
      met_mom: true,
      signed_loan: true,
      mom_checkin_day: 10,
      mom_no_show: false,
    },
    completedSceneIds: ['scene_cafe_meeting'],
  };
  const sub = selectSubLocation(state, 'cafe_corner', GAME_WORLD);
  assert.equal(sub.activeScene, null, 'no-show must wait until check-in day');
});

test('phone thread read clears pending contact and keeps multi-contact threads independent', () => {
  let state = createInitialState(GAME_WORLD);
  state = {
    ...state,
    flags: {
      ...state.flags,
      pending_phone_contact: 'mom',
      mom_blocked: true,
    },
    phone: {
      mom: {
        unread: 1,
        messages: [
          {id: 'm1', sender: 'npc', text: 'Are you there?', timestamp: 'Day 1 · Afternoon'},
        ],
        pendingReplyIds: [],
      },
      moretti: {
        unread: 1,
        messages: [
          {id: 'v1', sender: 'npc', text: 'Friday. Iron Anchor.', timestamp: 'Day 10 · Morning'},
        ],
        pendingReplyIds: ['moretti_r_ok'],
      },
    },
  };

  state = markPhoneThreadRead(state, 'mom');
  assert.equal(state.phone.mom.unread, 0);
  assert.equal(state.flags.pending_phone_contact, '');
  assert.equal(state.phone.moretti.unread, 1);

  state = markPhoneThreadRead(state, 'moretti');
  assert.equal(state.phone.moretti.unread, 0);

  state = sendCustomPhoneMessage(state, 'mom', 'Hello?', GAME_WORLD);
  assert.equal(
    state.phone.mom.messages.at(-1)?.sender,
    'system',
    'blocked mom contact should yield delivery failure',
  );
  assert.equal(state.phone.moretti.messages.length, 1);
});
