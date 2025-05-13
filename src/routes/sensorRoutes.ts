import AppError from "@models/errors/AppError";
import { Router } from "express";
import { CONFIG } from "@config";
import { authenticateUser } from "@middlewares/authMiddleware";
import { UserType } from "@models/UserType";
import { SensorFromJSON } from "@dto/Sensor";
import {
  getAllSensorsByNetworkCodeGatewayMac,
  getSensorByNetworkCodeGatewayMacSensorMac,
  createSensor,
  updateSensor,
  deleteSensor
} from "@controllers/sensorController";


const router = Router({ mergeParams: true });

// Get all sensors (Any authenticated user)
router.get(CONFIG.ROUTES.V1_GATEWAYS + "/:gatewayMac/sensors", authenticateUser([UserType.Admin, UserType.Operator, UserType.Viewer]), async (req, res, next) => {
    try {
      res.status(200).json(await getAllSensorsByNetworkCodeGatewayMac(req.params.networkCode, req.params.gatewayMac));
    } catch (error) {
      next(error);
    }
});

// Create a new sensor (Admin & Operator)
router.post(CONFIG.ROUTES.V1_GATEWAYS + "/:gatewayMac/sensors", authenticateUser([UserType.Admin, UserType.Operator]), async (req, res, next) => {
    try {
      await createSensor(SensorFromJSON(req.body), req.params.networkCode, req.params.gatewayMac);
      res.status(200).send();
    } catch (error) {
      next(error);
    }
});

// Get a specific sensor (Any authenticated user)
router.get(CONFIG.ROUTES.V1_GATEWAYS + "/:gatewayMac/sensors/:sensorMac", authenticateUser([UserType.Admin, UserType.Operator, UserType.Viewer]), async (req, res, next) => {
    try {
      res.status(200).json(await getSensorByNetworkCodeGatewayMacSensorMac(req.params.networkCode, req.params.gatewayMac, req.params.sensorMac));
    } catch (error) {
      next(error);
    }
});

// Update a sensor (Admin & Operator)
router.patch(CONFIG.ROUTES.V1_GATEWAYS + "/:gatewayMac/sensors/:sensorMac", authenticateUser([UserType.Admin, UserType.Operator]), async (req, res, next) => {
  try {
      await updateSensor(req.body, req.params.networkCode, req.params.gatewayMac, req.params.sensorMac);
      res.status(200).send();
    } catch (error) {
      next(error);
    }
});

// Delete a sensor (Admin & Operator)
router.delete(CONFIG.ROUTES.V1_GATEWAYS + "/:gatewayMac/sensors/:sensorMac", authenticateUser([UserType.Admin, UserType.Operator]), async (req, res, next) => {
 try {
      await deleteSensor(req.params.networkCode, req.params.gatewayMac, req.params.sensorMac);
      res.status(200).send();
    } catch (error) {
      next(error);
    }
});

export default router;
