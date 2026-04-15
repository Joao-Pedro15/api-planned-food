import { Injectable, UnauthorizedException } from '@nestjs/common';
import { OAuth2Client } from 'google-auth-library';
import jwt from 'jsonwebtoken';
import { PrismaService } from '../database/prisma.service';

export interface GoogleUserPayload {
  email: string;
  name: string;
  picture: string;
  sub: string;
}

export interface AuthTokenPayload {
  userId: string;
  email: string;
}

@Injectable()
export class AuthService {
  private readonly googleClient: OAuth2Client;
  private readonly googleClientIds: string[];
  private readonly jwtSecret: string;
  private readonly jwtExpiresIn = '7d';

  constructor(private readonly prisma: PrismaService) {
    this.googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
    this.googleClientIds = [
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_ANDROID_CLIENT_ID,
      process.env.GOOGLE_IOS_CLIENT_ID,
    ].filter(Boolean) as string[];
    this.jwtSecret = process.env.AUTH_SECRET!;
  }

  async verifyGoogleToken(idToken: string): Promise<GoogleUserPayload> {
    const ticket = await this.googleClient.verifyIdToken({
      idToken,
      audience: this.googleClientIds,
    });

    const payload = ticket.getPayload();

    if (!payload || !payload.email) {
      throw new UnauthorizedException('Token do Google inválido ou sem email');
    }

    return {
      email: payload.email,
      name: payload.name || '',
      picture: payload.picture || '',
      sub: payload.sub,
    };
  }

  async findOrCreateUser(googleUser: GoogleUserPayload) {
    let user = await this.prisma.user.findUnique({
      where: { email: googleUser.email },
    });

    if (!user) {
      user = await this.prisma.user.create({
        data: {
          email: googleUser.email,
          name: googleUser.name,
          image: googleUser.picture,
          emailVerified: true,
          googleId: googleUser.sub,
        },
      });
    } else if (!user.googleId) {
      user = await this.prisma.user.update({
        where: { id: user.id },
        data: {
          googleId: googleUser.sub,
          image: user.image || googleUser.picture,
        },
      });
    }

    return user;
  }

  generateToken(user: { id: string; email: string }): string {
    const payload: AuthTokenPayload = {
      userId: user.id,
      email: user.email,
    };

    return jwt.sign(payload, this.jwtSecret, {
      expiresIn: this.jwtExpiresIn,
    });
  }

  verifyToken(token: string): AuthTokenPayload {
    return jwt.verify(token, this.jwtSecret) as AuthTokenPayload;
  }

  async getUserById(userId: string) {
    return this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        image: true,
        emailVerified: true,
        createdAt: true,
      },
    });
  }

  async loginWithGoogle(googleIdToken: string) {
    const googleUser = await this.verifyGoogleToken(googleIdToken);
    const user = await this.findOrCreateUser(googleUser);
    const token = this.generateToken(user);

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        image: user.image,
      },
    };
  }
}
