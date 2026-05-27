const Anthropic = require('@anthropic-ai/sdk');

const DEFAULT_MODEL = 'claude-sonnet-4-6';

let _client = null;

function getClient() {
  if (!_client) {
    if (!process.env.ANTHROPIC_API_KEY) {
      throw new Error('ANTHROPIC_API_KEY is not set in environment variables');
    }
    _client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  }
  return _client;
}

// Prices in USD per token. cacheWrite = 1.25x input, cacheRead = 0.1x input.
const MODEL_PRICING = {
  'claude-opus-4-7':           { input: 15   / 1e6, output: 75 / 1e6, cacheWrite: 18.75 / 1e6, cacheRead: 1.5  / 1e6 },
  'claude-sonnet-4-6':         { input: 3    / 1e6, output: 15 / 1e6, cacheWrite: 3.75  / 1e6, cacheRead: 0.3  / 1e6 },
  'claude-haiku-4-5-20251001': { input: 0.8  / 1e6, output: 4  / 1e6, cacheWrite: 1.0   / 1e6, cacheRead: 0.08 / 1e6 },
  'claude-3-5-sonnet-20241022':{ input: 3    / 1e6, output: 15 / 1e6, cacheWrite: 3.75  / 1e6, cacheRead: 0.3  / 1e6 },
  'claude-3-5-haiku-20241022': { input: 0.8  / 1e6, output: 4  / 1e6, cacheWrite: 1.0   / 1e6, cacheRead: 0.08 / 1e6 },
};
const DEFAULT_PRICING = MODEL_PRICING['claude-sonnet-4-6'];

function calculateCost(model, inputTokens, outputTokens, cacheWriteTokens = 0, cacheReadTokens = 0) {
  const p = MODEL_PRICING[model] || DEFAULT_PRICING;
  return parseFloat((
    inputTokens     * p.input  +
    outputTokens    * p.output +
    cacheWriteTokens * p.cacheWrite +
    cacheReadTokens  * p.cacheRead
  ).toFixed(6));
}

module.exports = { getClient, calculateCost, DEFAULT_MODEL };
