const test = require('node:test');
const assert = require('node:assert/strict');
const MemoryNotes = require('../src/services/inMemory/NotesService');
const { createServer } = require('../src/server');
const sample = { title: 'Sample note', body: 'Fictional text', tags: ['test'] };

async function exercise(service) {
  const server = await createServer({ notesService: service });
  try {
    const created = await server.inject({ method: 'POST', url: '/notes', payload: sample });
    assert.equal(created.statusCode, 201);
    const id = created.result.data.noteId;
    const read = await server.inject('/notes/' + id);
    assert.equal(read.statusCode, 200);
    assert.equal(read.result.data.note.title, sample.title);
    const updated = { ...sample, title: 'Updated note' };
    assert.equal((await server.inject({ method: 'PUT', url: '/notes/' + id, payload: updated })).statusCode, 200);
    assert.equal((await server.inject('/notes/' + id)).result.data.note.title, updated.title);
    assert.ok((await server.inject('/notes')).result.data.notes.some(note => note.id === id));
    assert.equal((await server.inject({ method: 'DELETE', url: '/notes/' + id })).statusCode, 200);
    assert.equal((await server.inject('/notes/' + id)).statusCode, 404);
    assert.equal((await server.inject({ method: 'PUT', url: '/notes/' + id, payload: sample })).statusCode, 404);
    assert.equal((await server.inject({ method: 'DELETE', url: '/notes/' + id })).statusCode, 404);
    assert.equal((await server.inject({ method: 'POST', url: '/notes', payload: { title: 'Incomplete' } })).statusCode, 400);
  } finally {
    await server.stop();
  }
}

test('notes CRUD and validation (in-memory)', async () => exercise(new MemoryNotes()));
test('notes CRUD and validation (PostgreSQL)', { skip: process.env.RUN_DB_TESTS !== '1' }, async () => {
  assert.ok(process.env.PGDATABASE?.endsWith('_test'), 'Use a dedicated database ending with _test');
  const PgNotes = require('../src/services/postgres/NotesService');
  await exercise(new PgNotes());
});
