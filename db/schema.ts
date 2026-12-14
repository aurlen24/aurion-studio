import {sqliteTable,text,integer} from 'drizzle-orm/sqlite-core';
export const requests=sqliteTable('requests',{
 id:text('id').primaryKey(), created:text('created').notNull(),
 name:text('name').notNull(), contact:text('contact').notNull(), note:text('note').notNull(),
 manager:text('manager'), quote:text('quote').notNull(), status:text('status').notNull().default('pending'),
 attempts:integer('attempts').notNull().default(0), retry:integer('retry').notNull().default(0)
})
