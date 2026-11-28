const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
  max: 5,
  idleTimeoutMillis: 30000,
});

function validClientId(value) {
  return typeof value === 'string' &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!process.env.DATABASE_URL) {
    return res.status(500).json({ error: 'Banco de dados não configurado.' });
  }

  try {
    if (req.method === 'GET') {
      const clientId = req.query.clientId;
      if (!validClientId(clientId)) return res.status(400).json({ error: 'Identificador inválido.' });
      const result = await pool.query(
        'SELECT foods, plans FROM cardapio_state WHERE client_id = $1',
        [clientId]
      );
      if (!result.rowCount) return res.status(200).json({ exists: false, foods: [], plans: [] });
      return res.status(200).json({ exists: true, foods: result.rows[0].foods, plans: result.rows[0].plans });
    }

    if (req.method === 'PUT') {
      const { clientId, foods, plans } = req.body || {};
      if (!validClientId(clientId) || !Array.isArray(foods) || !Array.isArray(plans)) {
        return res.status(400).json({ error: 'Dados inválidos.' });
      }
      if (foods.length > 1000 || plans.length > 5000) {
        return res.status(413).json({ error: 'Limite de registros excedido.' });
      }
      await pool.query(
        `INSERT INTO cardapio_state (client_id, foods, plans, updated_at)
         VALUES ($1, $2::jsonb, $3::jsonb, NOW())
         ON CONFLICT (client_id) DO UPDATE
         SET foods = EXCLUDED.foods, plans = EXCLUDED.plans, updated_at = NOW()`,
        [clientId, JSON.stringify(foods), JSON.stringify(plans)]
      );
      return res.status(200).json({ saved: true });
    }

    res.setHeader('Allow', 'GET, PUT');
    return res.status(405).json({ error: 'Método não permitido.' });
  } catch (error) {
    console.error('Cardápio API error:', error);
    return res.status(500).json({ error: 'Erro ao acessar o banco de dados.' });
  }
};
