/* eslint-disable */
require('dotenv').config();

const Hapi = require('@hapi/hapi');
const notes = require('./api/notes');
const NotesService = require('./services/postgres/NotesService');
const NotesValidator = require('./validator/notes');
const ClientError = require('./exceptions/ClientError.js')

const createServer = async ({ notesService = new NotesService() } = {}) => {
  const server = Hapi.server({
    port: Number(process.env.PORT ?? 5000),
    host: process.env.HOST || '127.0.0.1',
    routes: {
      cors: {
        origin: ['*'],
      },
    },
  });

  await server.register({
    plugin: notes,
    options: {
      service: notesService,
      validator: NotesValidator,
    },
  });

  server.ext('onPreResponse', (request, h) => {
    // mendapatkan konteks response dari request
    const { response } = request;

    // penanganan client error secara internal.
    if (response instanceof ClientError) {
      const newResponse = h.response({
        status: 'fail',
        message: response.message,
      });
      newResponse.code(response.statusCode);
      return newResponse;
    }

    return h.continue;
  });

  server.ext('onPostStop', async () => { if (notesService.close) await notesService.close(); });
  await server.initialize();
  return server;
};

const start = async () => {
  const server = await createServer();
  await server.start();
  console.log(`Server berjalan pada ${server.info.uri}`);
};

if (require.main === module) start().catch(error => { console.error(error.message); process.exitCode = 1; });
module.exports = { createServer };
