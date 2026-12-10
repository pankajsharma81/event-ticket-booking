import prisma from '../../config/prismaClient';
import { AUTH_CONSTANTS } from './auth.constants';
import { AuthUser, UserRole, UserWithPassword } from './auth.interface';

interface CreateUserData {
    name: string;
    email: string;
    password: string;
    role: UserRole;
}

export const AuthRepo = {
    findByEmail: (email: string): Promise<UserWithPassword | null> => {
        return prisma.users.findUnique({
            where: { email },
            select: AUTH_CONSTANTS.SELECT_WITH_PASSWORD,
        });
    },

    create: (data: CreateUserData): Promise<AuthUser> => {
        return prisma.users.create({
            data,
            select: AUTH_CONSTANTS.SELECT,
        });
    },
};