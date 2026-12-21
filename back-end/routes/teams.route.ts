import { Router } from "express";
import {
  deleteTeamController,
  getTeamController,
  getUserTeamsController,
  leaveTeamController,
  postTeamController,
  updateTeamController,
} from "../controllers/teams.controller.ts";

const router = Router();

router.post("/", postTeamController);

router.get("/", getUserTeamsController);

router.get("/:teamId", getTeamController);

router.put("/:teamId", updateTeamController);

router.delete("/:teamId/members/me", leaveTeamController);

router.delete("/:teamId", deleteTeamController);

export default router;
