import { Router } from "express";
import {

} from "../controllers/project.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";


const router = Router();

router.use(verifyJWT);