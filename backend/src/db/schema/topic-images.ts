import { check, index, integer, pgTable, text, uniqueIndex, uuid } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import { topics } from './topics.js';
import { softDelete, timestamps } from './shared.js';

export const topicImages = pgTable('topic_images', {
  id: uuid('id').primaryKey(),
  topicId: uuid('topic_id').notNull().references(() => topics.id, { onDelete: 'cascade', onUpdate: 'cascade' }),
  imageUrl: text('image_url').notNull(),
  publicId: text('public_id'),
  caption: text('caption'),
  displayOrder: integer('display_order').notNull(),
  ...timestamps,
  ...softDelete,
}, (table) => [
  index('topic_images_topic_id_idx').on(table.topicId),
  uniqueIndex('topic_images_topic_id_display_order_unique_idx').on(table.topicId, table.displayOrder),
  check('topic_images_display_order_positive_check', sql`${table.displayOrder} > 0`),
]);
