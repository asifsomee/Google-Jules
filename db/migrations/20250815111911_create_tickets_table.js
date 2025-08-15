/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.schema.createTable('tickets', function(table) {
    table.increments('id').primary();
    table.string('title', 255).notNullable();
    table.text('description').notNullable();
    table.enum('status', ['open', 'in_progress', 'resolved', 'closed'], { useNative: true, enumName: 'ticket_status' })
         .notNullable()
         .defaultTo('open');

    table.integer('created_by')
         .unsigned()
         .notNullable()
         .references('id')
         .inTable('users')
         .onDelete('CASCADE');

    table.integer('assigned_to')
         .unsigned()
         .references('id')
         .inTable('users')
         .onDelete('SET NULL'); // If an agent is deleted, unassign the ticket

    table.timestamps(true, true);
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  return knex.schema.dropTable('tickets').then(() => {
    return knex.raw('DROP TYPE IF EXISTS ticket_status');
  });
};
