import { Router } from "express";
import {
  listResources,
  getResourceById,
  createResource,
  updateResource,
  deleteResource,
} from "../../controllers/pharmacy/inventory.controller.js";
import { protect, restrictTo } from "../../middleware/auth.middleware.js";

export const inventoryRouter = Router();

inventoryRouter.use(protect);

inventoryRouter
  .route("/")
  .get(restrictTo("ADMIN", "PHARMACIST"), listResources)
  .post(restrictTo("ADMIN", "PHARMACIST"), createResource);

inventoryRouter
  .route("/:id")
  .get(restrictTo("ADMIN", "PHARMACIST"), getResourceById)
  .patch(restrictTo("ADMIN", "PHARMACIST"), updateResource)
  .delete(restrictTo("ADMIN"), deleteResource);
