import AppError from "@models/errors/AppError";
import { Router } from "express";
import { authenticateUser } from "@middlewares/authMiddleware";
import { UserType } from "@models/UserType";
import { NetworkFromJSON } from "@dto/Network";

const router = Router();

// Get all networks (Any authenticated user)
router.get("", authenticateUser([UserType.Admin, UserType.Operator, UserType.Viewer]), (req, res, next) => {
  try {

  } catch (error) {
    //let the handle error middleware handle the error
    next(error);
  }
});

// Create a new network (Admin & Operator)
router.post("", (req, res, next) => {
  throw new AppError("Method not implemented", 500);
});

// Get a specific network (Any authenticated user)
router.get("/:networkCode", (req, res, next) => {
  throw new AppError("Method not implemented", 500);
});

// Update a network (Admin & Operator)
router.patch("/:networkCode", (req, res, next) => {
  throw new AppError("Method not implemented", 500);
});

// Delete a network (Admin & Operator)
router.delete("/:networkCode", (req, res, next) => {
  throw new AppError("Method not implemented", 500);
});

export default router;
