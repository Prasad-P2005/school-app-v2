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
  // Partial on purpose: deletion in this app is a soft delete (`deleted_at` is
  // set, the row stays). A non-partial unique index would let a deleted row hold
  // its order slot forever and reject the next insert at that display order.
  uniqueIndex('topic_images_topic_id_display_order_unique_idx')
    .on(table.topicId, table.displayOrder)
    .where(sql`${table.deletedAt} IS NULL`),
  check('topic_images_display_order_positive_check', sql`${table.displayOrder} > 0`),
]);
