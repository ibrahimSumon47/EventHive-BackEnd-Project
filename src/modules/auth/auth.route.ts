import { Router } from "express";
import { validateRequest } from "../../middleware/validate.middleware";
import { authController } from "./auth.controller";
import { loginSchema, signupSchema } from "./auth.validation";

const router = Router();

router.post("/signup", validateRequest(signupSchema), authController.signup);
router.post("/login", validateRequest(loginSchema), authController.login);

export const authRoutes = router;