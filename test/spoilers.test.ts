import { expect, it } from 'vitest';
import { reachedChapters } from '../src/renderer/spoilers';

const stage = (label: string, done: boolean, started = done) => ({ label, done, started });

it('shows only the story stages done or under way, and no chapter still ahead', () => {
  const chapters = [
    { id: 'deku', title: 'Deku', stages: [stage('a', true), stage('b', true)] },
    { id: 'stones', title: 'Stones', stages: [stage('fire', true), stage('water', false, true), stage('door', false)] },
    { id: 'ganon', title: 'Ganon', stages: [stage('defeat', false)] },
  ];
  expect(reachedChapters(chapters).map(c => [c.id, c.stages.map(s => s.label)])).toEqual([
    ['deku', ['a', 'b']], ['stones', ['fire', 'water']],
  ]);
  expect(chapters[1].stages).toHaveLength(3); // the journal's own data is untouched
});
