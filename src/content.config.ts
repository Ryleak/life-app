import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { tarifSemasi } from './lib/tarif';

export const collections = {
  tarifler: defineCollection({
    loader: glob({ pattern: '*.json', base: './src/content/tarifler' }),
    schema: tarifSemasi,
  }),
};
