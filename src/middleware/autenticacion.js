const jwt = require('jsonwebtoken');

// Verifica que la peticion tenga un token JWT valido
function autenticar(req, res, next) {
    const authorization = req.headers.authorization;

    // Verifica que se haya enviado el token
    if (!authorization || !authorization.startsWith('Bearer ')) {
        return res.status(401).json({
            error: 'Token de autenticacion requerido'
        });
    }

    const token = authorization.split(' ')[1];

    try {
        // Verifica la firma y la vigencia del token
        req.cuenta = jwt.verify(token, process.env.JWT_SECRET, {
            algorithms: ['HS256']
        });

        next();
    } catch (error) {
        console.error('Error JWT:', error.message);

        return res.status(401).json({
            error: 'Token invalido o expirado'
        });
    }
}

module.exports = autenticar;