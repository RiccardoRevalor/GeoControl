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
      /*The body is an ARRAY of measurements, as swagger says:
      [
        {
          "createdAt": "2025-02-18T17:00:00+01:00",
          "value": 1.8567
        }
      ]
      */
      //so, iterate over the array and store each measurement
      //error policy: since error 500 is the only one that can be raised
      //we will store all the measurements that can be stored (i.e. for which the storeMeasurement function does not raise an error)
      //and if an error is raised, we will send a 500 error instead of 201
      //all the 500 errors will be raised in the same way, so we can just send the first one
      let error500Raised : any = undefined;
      for (const reqMeasurement of req.body) {
        try {
          await storeMeasurement(req.params.sensorMac, req.params.gatewayMac, req.params.networkCode, MeasurementFromJSON(reqMeasurement));
          
        } catch (error){
          //save the error to send it later
          if (!error500Raised){
            error500Raised = error;
          }
        } 
      }

      //if an error was raised, send a 500 error instead of 201
      if (error500Raised){
        next(error500Raised);
      }
      //all the storeMeasurement return Promise<void>, so we can send a 200 response without a body, if no measurements had errors
      res.status(201).send();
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
