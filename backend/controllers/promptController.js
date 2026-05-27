const { pool } = require('../db/connection');

const list = async (req, res, next) => {
  try {
    const { search } = req.query;
    let query = 'SELECT * FROM prompts';
    const params = [];

    if (search) {
      params.push(`%${search}%`);
      query += ` WHERE (name ILIKE $${params.length} OR description ILIKE $${params.length})`;
    }

    query += ' ORDER BY created_at DESC';
    const { rows } = await pool.query(query, params);
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

const getOne = async (req, res, next) => {
  try {
    const { rows } = await pool.query('SELECT * FROM prompts WHERE id = $1', [req.params.id]);
    if (!rows[0]) return res.status(404).json({ error: 'Prompt not found' });
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const { name, description, system_prompt, user_template, tags } = req.body;
    const { rows } = await pool.query(
      `INSERT INTO prompts (name, description, system_prompt, user_template, tags)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [name, description || null, system_prompt || null, user_template || null, JSON.stringify(tags || [])]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const { name, description, system_prompt, user_template, tags } = req.body;
    const { rows } = await pool.query(
      `UPDATE prompts
       SET name=$1, description=$2, system_prompt=$3, user_template=$4, tags=$5, updated_at=NOW()
       WHERE id=$6 RETURNING *`,
      [name, description || null, system_prompt || null, user_template || null,
       JSON.stringify(tags || []), req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Prompt not found' });
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    const { rowCount } = await pool.query('DELETE FROM prompts WHERE id = $1', [req.params.id]);
    if (!rowCount) return res.status(404).json({ error: 'Prompt not found' });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
};

const duplicate = async (req, res, next) => {
  try {
    const { rows } = await pool.query('SELECT * FROM prompts WHERE id = $1', [req.params.id]);
    if (!rows[0]) return res.status(404).json({ error: 'Prompt not found' });

    const src = rows[0];
    const { rows: newRows } = await pool.query(
      `INSERT INTO prompts (name, description, system_prompt, user_template, tags)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [`${src.name} (copy)`, src.description, src.system_prompt, src.user_template, JSON.stringify(src.tags || [])]
    );
    res.status(201).json(newRows[0]);
  } catch (err) {
    next(err);
  }
};

module.exports = { list, getOne, create, update, remove, duplicate };
