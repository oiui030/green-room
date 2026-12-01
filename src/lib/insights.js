// Numbers for the overview: how each plant is doing, what the week looked like.
// Nothing here is measured. Soil moisture is an estimate from the last watering day
// and the species' watering interval, and the screens say so.
import { SPECIES } from './catalog.js';
import { SYMPTOMS } from './rescue.js';
import { diffDays, weekOf, weekdayLabel } from './dates.js';
import { dueTasks, wateringPaused } from './schedule.js';

export const GAUGE_TICKS = 12;

// { level 0..1, ticks 0..12, state, label } for one plant on `today`.
export function moisture(plant, today) {
  if (wateringPaused(plant)) return { level: 0, ticks: 0, state: 'paused', label: '물 쉬는 중' };
  const every = SPECIES[plant.species].waterDays;
  const since = Math.max(0, diffDays(today, plant.lastWatered));
  const level = Math.max(0, Math.min(1, 1 - since / every));
  const ticks = Math.round(level * GAUGE_TICKS);
  if (since >= every) return { level: 0, ticks: 0, state: 'due', label: '물 줄 때예요' };
  if (level <= 0.34) return { level, ticks: Math.max(1, ticks), state: 'low', label: '말라가요' };
  if (level <= 0.67) return { level, ticks, state: 'ok', label: '적당해요' };
  return { level, ticks, state: 'full', label: '촉촉해요' };
}

// The three numbers at the top of the home screen.
export function overview(state, today) {
  return {
    due: dueTasks(state.plants, today).length,
    plants: state.plants.length,
    rescues: state.plants.filter((p) => p.rescue && p.rescue.done.length < SYMPTOMS[p.rescue.symptom].steps.length),
  };
}

// How soon a task is due, for the chip next to it.
export function urgency(due, today) {
  const days = diffDays(due, today);
  if (days <= 0) return { key: 'now', label: '오늘' };
  if (days === 1) return { key: 'soon', label: '내일' };
  if (days <= 3) return { key: 'soon', label: `${days}일 뒤` };
  return { key: 'later', label: `${days}일 뒤` };
}

const CARE = new Set(['water', 'wipe']);

// This week, Monday to Sunday: how many times a plant was watered or wiped each day.
export function weekCare(logs, today) {
  return weekOf(today).map((date) => ({
    date,
    label: weekdayLabel(date),
    count: logs.filter((l) => l.at === date && CARE.has(l.type)).length,
    today: date === today,
    future: date > today,
  }));
}
