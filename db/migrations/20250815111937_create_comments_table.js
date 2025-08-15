/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.schema.createTable('comments', function(table) {
    table.increments('id').primary();
    table.text('body').notNullable();

    table.integer('ticket_id')
         .unsigned()
         .notNullable()
         .references('id')
         .inTable('tickets')
         .onDelete('CASCADE'); // If a ticket is deleted, delete its comments

    table.integer('author_id')
         .unsigned()
         .notNullable()
         .references('id')
         .inTable('users')
         .onDelete('CASCADE'); // If a user is deleted, delete their comments

    table.timestamps(true, true);
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  return knex.schema.dropTable('comments');
};
