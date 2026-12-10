import {parseTweeStory} from '../engine/parser';
import {OPENING_TWEE_SOURCE} from './opening.twee';
import {WORLD_CONFIG} from './world';

export const STORY_PASSAGES = parseTweeStory(OPENING_TWEE_SOURCE);
export {WORLD_CONFIG};
