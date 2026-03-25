import { useState } from 'react';
import type { Difficulty, DifficultyConfig } from '@/types';
import { DIFFICULTY_CONFIG } from '@/types';

export function useDifficulty() {
  const [difficulty, setDifficulty] = useState<Difficulty>('leicht');

  const config: DifficultyConfig = DIFFICULTY_CONFIG[difficulty];

  return { difficulty, setDifficulty, config };
}
