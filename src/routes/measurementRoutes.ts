import { CONFIG } from "@config";
import { authenticateUser } from "@middlewares/authMiddleware";
import AppError from "@models/errors/AppError";
import { Router } from "express";
import { UserType } from "@models/UserType";
import { MeasurementFromJSON } from "@dto/Measurement";
import { 
  getMeasurementsByNetwork,
  getStatsbyNetwork,
  //getOutliersByNetwork, NOT IMPLEMENTED YET
  getMeasurementsBySensor,
  getStatsBySensor,
  //getOutliersBySensor, NOT IMPLEMENTED YET
  storeMeasurement
} from "@controllers/measurementController";
import { get } from "http";

const router = Router();

// Store a measurement for a sensor (Admin & Operator)
router.post(
  CONFIG.ROUTES.V1_SENSORS + "/:sensorMac/measurements", authenticateUser([UserType.Admin, UserType.Operator]), async (req, res, next) => {
    try {
      // Extract the measurement DTO from the request body
      await storeMeasurement(req.body.sensorMac, req.body.gatewayMac, req.body.networkCode, MeasurementFromJSON(req.body));
      //storeMeasurement return Promise<void>, so we can send a 200 response without a body
      res.status(201).send();
    } catch (error) {
      next(error);
    }
  }
);

// Retrieve measurements for a specific sensor
router.get(
  CONFIG.ROUTES.V1_SENSORS + "/:sensorMac/measurements", authenticateUser([UserType.Admin, UserType.Operator, UserType.Viewer]), async (req, res, next) => {
    try {
      const onlyOutliers = req.query.onlyOutliers === "true"; // convert string to boolean
      const startDate = req.query.startDate ? new Date(req.query.startDate as string) : undefined;
      const endDate = req.query.endDate ? new Date(req.query.endDate as string) : undefined;
  
      res.status(200).json(await getMeasurementsBySensor(req.params.sensorMac, req.params.gatewayMac, req.params.networkCode, onlyOutliers, startDate, endDate));
  
    } catch (error) {
      next(error);
    }
  }
);

// Retrieve statistics for a specific sensor
router.get(CONFIG.ROUTES.V1_SENSORS + "/:sensorMac/stats", authenticateUser([UserType.Admin, UserType.Operator, UserType.Viewer]), async (req, res, next) => {
  try {
    const startDate = req.query.startDate ? new Date(req.query.startDate as string) : undefined;
    const endDate = req.query.endDate ? new Date(req.query.endDate as string) : undefined;
    res.status(200).json(await getStatsBySensor(req.params.sensorMac, req.params.gatewayMac, req.params.networkCode, startDate, endDate));
  } catch (error) {
    next(error);
  }
});

// Retrieve only outliers for a specific sensor
router.get(
  CONFIG.ROUTES.V1_SENSORS + "/:sensorMac/outliers", authenticateUser([UserType.Admin, UserType.Operator, UserType.Viewer]), async (req, res, next) => {
    throw new AppError("Method not implemented", 500);
  }
);

// Retrieve measurements for a set of sensors of a specific network
router.get(
  CONFIG.ROUTES.V1_NETWORKS + "/:networkCode/measurements", authenticateUser([UserType.Admin, UserType.Operator, UserType.Viewer]), async (req, res, next) => {
    try {
      const onlyOutliers = req.query.onlyOutliers === "true"; // convert string to boolean
      const sensorMacs = req.query.sensorMacs ? (req.query.sensorMacs as string).split(",") : undefined; // convert comma-separated string to array
      const startDate = req.query.startDate ? new Date(req.query.startDate as string) : undefined;
      const endDate = req.query.endDate ? new Date(req.query.endDate as string) : undefined;
  
      res.status(200).json(await getMeasurementsByNetwork(req.params.networkCode, onlyOutliers, sensorMacs, startDate, endDate));
  
    } catch (error) {
      next(error);
    }
  }
);

// Retrieve statistics for a set of sensors of a specific network
router.get(
  CONFIG.ROUTES.V1_NETWORKS + "/:networkCode/stats", authenticateUser([UserType.Admin, UserType.Operator, UserType.Viewer]), async (req, res, next) => {
    try {
      
      const sensorMacs = req.query.sensorMacs ? (req.query.sensorMacs as string).split(",") : undefined; // convert comma-separated string to array
      const startDate = req.query.startDate ? new Date(req.query.startDate as string) : undefined;
      const endDate = req.query.endDate ? new Date(req.query.endDate as string) : undefined;
  
      res.status(200).json(await getStatsbyNetwork(req.params.networkCode, sensorMacs, startDate, endDate));
  
    } catch (error) {
      next(error);
    }
  }
);

// Retrieve only outliers for a set of sensors of a specific network
router.get(
  CONFIG.ROUTES.V1_NETWORKS + "/:networkCode/outliers", authenticateUser([UserType.Admin, UserType.Operator, UserType.Viewer]), async (req, res, next) => {
    throw new AppError("Method not implemented", 500);
  }
);

export default router;
