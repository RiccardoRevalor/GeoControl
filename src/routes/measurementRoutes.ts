import { CONFIG } from "@config";
import { authenticateUser } from "@middlewares/authMiddleware";
import { Router } from "express";
import { UserType } from "@models/UserType";
import { MeasurementFromJSON } from "@dto/Measurement";
import { 
  getMeasurementsByNetwork,
  getStatsbyNetwork,
  getMeasurementsBySensor,
  getStatsBySensor,
  storeMeasurement
} from "@controllers/measurementController";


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
      const startDate = req.query.startDate ? new Date(req.query.startDate as string) : undefined;
      const endDate = req.query.endDate ? new Date(req.query.endDate as string) : undefined;
  
      res.status(200).json(await getMeasurementsBySensor(req.params.sensorMac, req.params.gatewayMac, req.params.networkCode, false, startDate, endDate));
  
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
    try {
      const startDate = req.query.startDate ? new Date(req.query.startDate as string) : undefined;
      const endDate = req.query.endDate ? new Date(req.query.endDate as string) : undefined;

      res.status(200).json(await getMeasurementsBySensor(req.params.sensorMac, req.params.gatewayMac, req.params.networkCode, true, startDate, endDate));
    
    } catch (error){
      next(error);
    }
  }
);

// Retrieve measurements for a set of sensors of a specific network
router.get(
  CONFIG.ROUTES.V1_NETWORKS + "/:networkCode/measurements", authenticateUser([UserType.Admin, UserType.Operator, UserType.Viewer]), async (req, res, next) => {
    try {
      const sensorMacs = req.query.sensorMacs;
      let processedSensorMacs: string[] | undefined = undefined;
      //we may have a conflict:
      //swagger says sensorMac must be an array of strings, so openAPI validator could return it
      //ts just infers the string type
      //for now treat both cases
      //tests will tell which is correct
      if (sensorMacs && Array.isArray(sensorMacs)) {
          const macArray = sensorMacs
            .map(mac => {
                if (typeof mac === 'string') {
                    return mac.trim();
                }
                return ''; 
            })
            .filter(mac => mac.length > 0); 

          if (macArray.length > 0) {
              processedSensorMacs = macArray;
          }
      } else if (sensorMacs && typeof sensorMacs === 'string') {
          const macArray = sensorMacs
              .split(',')
              .map(mac => mac.trim())
              .filter(mac => mac.length > 0);

          if (macArray.length > 0) {
              processedSensorMacs = macArray;
          }
      }
      const startDate = req.query.startDate ? new Date(req.query.startDate as string) : undefined;
      const endDate = req.query.endDate ? new Date(req.query.endDate as string) : undefined;
  
      res.status(200).json(await getMeasurementsByNetwork(req.params.networkCode, false, processedSensorMacs, startDate, endDate));
  
    } catch (error) {
      next(error);
    }
  }
);

// Retrieve statistics for a set of sensors of a specific network
router.get(
  CONFIG.ROUTES.V1_NETWORKS + "/:networkCode/stats", authenticateUser([UserType.Admin, UserType.Operator, UserType.Viewer]), async (req, res, next) => {
    try {
      
      const sensorMacs = req.query.sensorMacs;
      let processedSensorMacs: string[] | undefined = undefined;
      
      if (sensorMacs && Array.isArray(sensorMacs)) {
          const macArray = sensorMacs
            .map(mac => {
                if (typeof mac === 'string') {
                    return mac.trim();
                }
                return ''; 
            })
            .filter(mac => mac.length > 0); 

          if (macArray.length > 0) {
              processedSensorMacs = macArray;
          }
      } else if (sensorMacs && typeof sensorMacs === 'string') {
          const macArray = sensorMacs
              .split(',')
              .map(mac => mac.trim())
              .filter(mac => mac.length > 0);

          if (macArray.length > 0) {
              processedSensorMacs = macArray;
          }
      }
      const startDate = req.query.startDate ? new Date(req.query.startDate as string) : undefined;
      const endDate = req.query.endDate ? new Date(req.query.endDate as string) : undefined;
  
      res.status(200).json(await getStatsbyNetwork(req.params.networkCode, processedSensorMacs, startDate, endDate));
  
    } catch (error) {
      next(error);
    }
  }
);

// Retrieve only outliers for a set of sensors of a specific network
router.get(
  CONFIG.ROUTES.V1_NETWORKS + "/:networkCode/outliers", authenticateUser([UserType.Admin, UserType.Operator, UserType.Viewer]), async (req, res, next) => {
    try {
      const sensorMacs = req.query.sensorMacs;
      let processedSensorMacs: string[] | undefined = undefined;

      if (sensorMacs && Array.isArray(sensorMacs)) {
          const macArray = sensorMacs
            .map(mac => {
                if (typeof mac === 'string') {
                    return mac.trim();
                }
                return ''; 
            })
            .filter(mac => mac.length > 0); 

          if (macArray.length > 0) {
              processedSensorMacs = macArray;
          }
      } else if (sensorMacs && typeof sensorMacs === 'string') {
          const macArray = sensorMacs
              .split(',')
              .map(mac => mac.trim())
              .filter(mac => mac.length > 0);

          if (macArray.length > 0) {
              processedSensorMacs = macArray;
          }
      }
      const startDate = req.query.startDate ? new Date(req.query.startDate as string) : undefined;
      const endDate = req.query.endDate ? new Date(req.query.endDate as string) : undefined;
  
      res.status(200).json(await getMeasurementsByNetwork(req.params.networkCode, true, processedSensorMacs, startDate, endDate));
    } catch (error){
      next(error);
    }
  }
);

export default router;
