import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import discordRouter from "./discord";
import contentRouter from "./content";
import userRouter from "./user";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(discordRouter);
router.use(contentRouter);
router.use(userRouter);

export default router;
