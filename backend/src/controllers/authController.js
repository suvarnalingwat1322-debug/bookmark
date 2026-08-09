// Authentication is handled by Supabase Auth in the browser. This endpoint only
// exposes the verified Supabase user for server-side integrations.
const profile = async (req, res) => res.json({ user: req.user });
const authUnavailable = (req, res) => res.status(410).json({ message: 'Use Supabase Auth from the frontend.' });
module.exports = { register: authUnavailable, login: authUnavailable, profile };
