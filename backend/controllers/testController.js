const { pool } = require('../db/connection');
const { getClient, calculateCost, DEFAULT_MODEL } = require('../utils/anthropic');

// Build Anthropic message params. System prompts get cache_control so repeated
// calls reuse the cached prefix instead of re-encoding it every time.
function buildMessageParams(body) {
  const { input_text, system_prompt, temperature, max_tokens, model } = body;
  const params = {
    model: model || DEFAULT_MODEL,
    max_tokens: parseInt(max_tokens, 10) || 1000,
    temperature: parseFloat(temperature) ?? 0.7,
    messages: [{ role: 'user', content: input_text }],
  };
  if (system_prompt) {
    params.system = [{ type: 'text', text: system_prompt, cache_control: { type: 'ephemeral' } }];
  }
  return params;
}

// Extract all token counts from an Anthropic usage object
function extractUsage(usage) {
  return {
    input_tokens:       usage.input_tokens       || 0,
    output_tokens:      usage.output_tokens      || 0,
    cache_write_tokens: usage.cache_creation_input_tokens || 0,
    cache_read_tokens:  usage.cache_read_input_tokens     || 0,
  };
}

// POST /api/tests/stream  — SSE streaming endpoint
const stream = async (req, res, next) => {
  const { prompt_id } = req.body;

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders();

  const send = (data) => res.write(`data: ${JSON.stringify(data)}\n\n`);

  try {
    let resolvedSystemPrompt = req.body.system_prompt || null;

    if (prompt_id) {
      const { rows } = await pool.query('SELECT system_prompt FROM prompts WHERE id = $1', [prompt_id]);
      if (rows[0]?.system_prompt) resolvedSystemPrompt = rows[0].system_prompt;
    }

    const params = buildMessageParams({ ...req.body, system_prompt: resolvedSystemPrompt });
    const client = getClient();
    const anthropicStream = client.messages.stream(params);

    let fullOutput = '';
    const startTime = Date.now();

    anthropicStream.on('text', (text) => {
      fullOutput += text;
      send({ type: 'token', text });
    });

    const finalMessage = await anthropicStream.finalMessage();
    const latencyMs = Date.now() - startTime;
    const { input_tokens, output_tokens, cache_write_tokens, cache_read_tokens } = extractUsage(finalMessage.usage);
    const cost = calculateCost(params.model, input_tokens, output_tokens, cache_write_tokens, cache_read_tokens);

    const { rows } = await pool.query(
      `INSERT INTO tests
         (prompt_id, input_text, output, temperature, max_tokens, model,
          latency_ms, tokens_input, tokens_output, cost_estimate)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *`,
      [
        prompt_id || null,
        req.body.input_text,
        fullOutput,
        params.temperature,
        params.max_tokens,
        params.model,
        latencyMs,
        input_tokens,
        output_tokens,
        cost,
      ]
    );

    send({
      type: 'done',
      test_id: rows[0].id,
      latency_ms: latencyMs,
      tokens_input: input_tokens,
      tokens_output: output_tokens,
      cache_write_tokens,
      cache_read_tokens,
      cost_estimate: cost,
      model: params.model,
    });

    res.end();
  } catch (err) {
    send({ type: 'error', error: err.message });
    res.end();
  }
};

// GET /api/tests
const list = async (req, res, next) => {
  try {
    const { prompt_id, search, model, sort = 'created_at', order = 'desc', limit = 50, offset = 0 } = req.query;
    const params = [];
    const conditions = [];

    if (prompt_id) { params.push(prompt_id); conditions.push(`t.prompt_id = $${params.length}`); }
    if (search) {
      params.push(`%${search}%`);
      conditions.push(`(t.input_text ILIKE $${params.length} OR t.output ILIKE $${params.length})`);
    }
    if (model) { params.push(model); conditions.push(`t.model = $${params.length}`); }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const safeSort = ['created_at', 'latency_ms', 'quality_score', 'cost_estimate'].includes(sort) ? sort : 'created_at';
    const safeOrder = order === 'asc' ? 'ASC' : 'DESC';

    params.push(parseInt(limit, 10), parseInt(offset, 10));
    const query = `
      SELECT t.*, p.name AS prompt_name
      FROM tests t
      LEFT JOIN prompts p ON t.prompt_id = p.id
      ${where}
      ORDER BY t.${safeSort} ${safeOrder}
      LIMIT $${params.length - 1} OFFSET $${params.length}
    `;

    const { rows } = await pool.query(query, params);
    const countQuery = `SELECT COUNT(*) FROM tests t ${where}`;
    const { rows: countRows } = await pool.query(countQuery, params.slice(0, -2));

    res.json({ tests: rows, total: parseInt(countRows[0].count, 10) });
  } catch (err) {
    next(err);
  }
};

// GET /api/tests/:id
const getOne = async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      `SELECT t.*, p.name AS prompt_name, p.system_prompt
       FROM tests t LEFT JOIN prompts p ON t.prompt_id = p.id
       WHERE t.id = $1`,
      [req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Test not found' });
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
};

// DELETE /api/tests/:id
const remove = async (req, res, next) => {
  try {
    const { rowCount } = await pool.query('DELETE FROM tests WHERE id = $1', [req.params.id]);
    if (!rowCount) return res.status(404).json({ error: 'Test not found' });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
};

// POST /api/tests/:id/rate
const rate = async (req, res, next) => {
  try {
    const { quality_score, notes } = req.body;
    const { rows } = await pool.query(
      `UPDATE tests SET quality_score=$1, notes=$2 WHERE id=$3 RETURNING *`,
      [quality_score, notes || null, req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Test not found' });
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
};

// POST /api/compare  — run same input against 2-4 prompts in parallel
const compare = async (req, res, next) => {
  try {
    const { prompt_ids, input_text, temperature, max_tokens, model } = req.body;

    if (!Array.isArray(prompt_ids) || prompt_ids.length < 2) {
      return res.status(400).json({ error: 'Provide 2–4 prompt_ids' });
    }

    const { rows: prompts } = await pool.query(
      'SELECT * FROM prompts WHERE id = ANY($1)',
      [prompt_ids]
    );

    const client = getClient();

    const runPrompt = async (prompt) => {
      const params = buildMessageParams({
        input_text,
        system_prompt: prompt.system_prompt,
        temperature,
        max_tokens,
        model,
      });

      const start = Date.now();
      const response = await client.messages.create(params);
      const latencyMs = Date.now() - start;
      const output = response.content[0]?.text || '';
      const { input_tokens, output_tokens, cache_write_tokens, cache_read_tokens } = extractUsage(response.usage);
      const cost = calculateCost(params.model, input_tokens, output_tokens, cache_write_tokens, cache_read_tokens);

      const { rows } = await pool.query(
        `INSERT INTO tests
           (prompt_id, input_text, output, temperature, max_tokens, model,
            latency_ms, tokens_input, tokens_output, cost_estimate)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING id`,
        [prompt.id, input_text, output, params.temperature, params.max_tokens,
         params.model, latencyMs, input_tokens, output_tokens, cost]
      );

      return {
        prompt_id: prompt.id,
        prompt_name: prompt.name,
        test_id: rows[0].id,
        output,
        latency_ms: latencyMs,
        tokens_input: input_tokens,
        tokens_output: output_tokens,
        cache_write_tokens,
        cache_read_tokens,
        cost_estimate: cost,
        model: params.model,
      };
    };

    const results = await Promise.all(prompts.map(runPrompt));

    const { rows: compRows } = await pool.query(
      `INSERT INTO comparisons (prompt_ids, input_text, results) VALUES ($1,$2,$3) RETURNING *`,
      [prompt_ids, input_text, JSON.stringify(results)]
    );

    res.json({ comparison_id: compRows[0].id, input_text, results });
  } catch (err) {
    next(err);
  }
};

// GET /api/tests/export/json
const exportJson = async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      `SELECT t.*, p.name AS prompt_name FROM tests t
       LEFT JOIN prompts p ON t.prompt_id = p.id
       ORDER BY t.created_at DESC`
    );
    res.setHeader('Content-Disposition', 'attachment; filename="test-results.json"');
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

// GET /api/tests/export/csv
const exportCsv = async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      `SELECT t.id, p.name AS prompt_name, t.model, t.temperature, t.max_tokens,
              t.latency_ms, t.tokens_input, t.tokens_output, t.cost_estimate,
              t.quality_score, t.created_at
       FROM tests t LEFT JOIN prompts p ON t.prompt_id = p.id
       ORDER BY t.created_at DESC`
    );

    if (!rows.length) {
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="test-results.csv"');
      return res.send('');
    }
    const headers = Object.keys(rows[0]);
    const csv = [
      headers.join(','),
      ...rows.map((r) => headers.map((h) => JSON.stringify(r[h] ?? '')).join(',')),
    ].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="test-results.csv"');
    res.send(csv);
  } catch (err) {
    next(err);
  }
};

module.exports = { stream, list, getOne, remove, rate, compare, exportJson, exportCsv };
