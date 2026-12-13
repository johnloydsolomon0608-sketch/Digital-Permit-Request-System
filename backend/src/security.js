const jwt = require('jsonwebtoken');
const db = require('./db');

function signToken(user) {
  return jwt.sign(
    { sub: user.id, role: user.role, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '2h', issuer: 'digital-permit-api', audience: 'digital-permit-web' }
  );
}
function authenticate(req,res,next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Authentication required.' });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET, {
      issuer:'digital-permit-api', audience:'digital-permit-web'
    });
    const user = db.prepare('SELECT id,name,email,role,active FROM users WHERE id=?').get(payload.sub);
    if (!user || !user.active) return res.status(401).json({ error:'Account unavailable.' });
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ error:'Invalid or expired access token.' });
  }
}
function allow(...roles) {
  return (req,res,next) => roles.includes(req.user?.role)
    ? next()
    : res.status(403).json({ error:'You are not authorized to perform this action.' });
}
module.exports = { signToken, authenticate, allow };
