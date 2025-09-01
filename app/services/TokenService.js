import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import TokenActivity from '../models/TokenActivity.js';
import Setting from '../models/Setting.js';

class TokenService {

    static generateTokenHash(token) {
        return crypto.createHash('sha256').update(token).digest('hex');
    }

    static generateToken(userId) {
        if (!process.env.JWT_SECRET) {
            throw new Error('JWT_SECRET is not defined');
        }

        const token = jwt.sign({ userId }, process.env.JWT_SECRET);
        return token;
    }

    static async createTokenActivity(userId, token) {
        const tokenHash = this.generateTokenHash(token);

        const setting = await Setting.findOne({ key: "token_expiry_time" }).select('value');
        const expiryTimeInMin = setting?.value || 30; // Default to 30 minutes if not found
        const expiryTimeInMillSec = expiryTimeInMin * 60 * 1000;        // Create new token activity record

        const tokenActivity = new TokenActivity({
            userId,
            tokenHash,
            lastActivity: new Date(),
            expiresAt: new Date(Date.now() + expiryTimeInMillSec)
        });

        await tokenActivity.save();
        return tokenActivity;
    }

    static async updateTokenActivity(token) {
        const tokenHash = this.generateTokenHash(token);

        const setting = await Setting.findOne({ key: "token_expiry_time" }).select('value');
        const expiryTimeInMin = setting?.value || 30; // Default to 30 minutes if not found
        const expiryTimeInMillSec = expiryTimeInMin * 60 * 1000;        // Create new token activity record


        const tokenActivity = await TokenActivity.findOneAndUpdate(
            {
                tokenHash,
                isRevoked: false,
                expiresAt: { $gt: new Date() } // Not expired
            },
            {
                lastActivity: new Date(),
                expiresAt: new Date(Date.now() + expiryTimeInMillSec)
            },
            { new: true }
        );

        return tokenActivity;
    }

    static async isTokenActive(token) {
        const tokenHash = this.generateTokenHash(token);
        const tokenActivity = await TokenActivity.findOne({
            tokenHash,
            isRevoked: false,
            expiresAt: { $gt: new Date() }
        });        
        return !!tokenActivity;
    }

    static async revokeToken(token) {
        const tokenHash = this.generateTokenHash(token);

        await TokenActivity.findOneAndUpdate(
            { tokenHash },
            {
                isRevoked: true,
                expiresAt: new Date() // Expire immediately
            }
        );
    }

    static verifyToken(token) {
        if (!process.env.JWT_SECRET) {
            throw new Error('JWT_SECRET is not defined');
        }

        return jwt.verify(token, process.env.JWT_SECRET);
    }
}

export default TokenService;
