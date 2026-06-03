const serverless = require('serverless-http');
const app = require('../../backend/server');

// Wrap Express app with serverless-http for Netlify Functions deployment
module.exports.handler = serverless(app);
