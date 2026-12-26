
const jwt = require("jsonwebtoken");

function authMiddleware(req, res) {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            res.writeHead(401);
            res.end(JSON.stringify({
                message: "Authorization token is required"
            }));
            return null;
        }

        const token = authHeader.split(" ")[1];

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        return decoded.userId;

    } catch (error) {
        console.log("JWT Authentication Error:", error.message);
        res.writeHead(401);
        res.end(JSON.stringify({
            message: "Invalid or expired token"
        }));
        return null;
    }
}

module.exports = authMiddleware;
