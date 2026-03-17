import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import mentorRouter from "./mentor.js";
import sessionsRouter from "./sessions.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/mentor", mentorRouter);
router.use("/sessions", sessionsRouter);

export default router;
