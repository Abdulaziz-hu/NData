import {defineCollection} from 'astro:content';
import {glob} from 'astro/loaders';
import {z} from 'astro/zod';
const news=defineCollection({loader:glob({base:'./data/news',pattern:'**/[^_]*.md'}),schema:z.object({title:z.string(),date:z.coerce.date(),tag:z.string().default('update'),summary:z.string().default('')})});
export const collections={news};
