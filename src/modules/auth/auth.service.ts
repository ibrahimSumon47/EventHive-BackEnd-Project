import bcrypt from "bcrypt";
import jwt, { SignOptions } from "jsonwebtoken";
import { env } from "../../config/env";
import { AppError } from "../../utils/AppError";
import { authRepository } from "./auth.repository";
import { LoginBody, SignupBody } from "./auth.validation";

const signup = async (data: SignupBody) => {
    const existingUser = await authRepository.findByEmail(data.email);
    if (existingUser) {
        throw new AppError(409, "Email already registered");
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);

    return authRepository.createUser(
        data.name,
        data.email,
        hashedPassword,
        data.role
    );
};

const login = async (data: LoginBody) => {
    const user = await authRepository.findByEmail(data.email);

    if (!user) {
        throw new AppError(401, "Invalid email or password");
    }

    const isPasswordMatch = await bcrypt.compare(data.password, user.password);
    if (!isPasswordMatch) {
        throw new AppError(401, "Invalid email or password");
    }

    const token = jwt.sign(
        { id: user.id, role: user.role },
        env.JWT_SECRET,
        { expiresIn: env.JWT_EXPIRES_IN as SignOptions["expiresIn"] }
    );

    return {
        token,
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
        },
    };
};

export const authService = {
    signup,
    login,
};