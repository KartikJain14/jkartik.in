export const SMALL: string;
export const FACE: string;
export type Mood = 'awake' | 'blink' | 'left' | 'right' | 'asleep' | 'annoyed' | 'shades';
export const MOODS: Record<Mood, [string[], string[]]>;
