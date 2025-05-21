/**
 * measurementController.ts
 * Creation Date: 2025-05-013
 * Last Revision Date: 2025-05-14
 * SWE Group 54
 */
import { Measurements } from "@dto/Measurements";
import { MeasurementRepository } from "@repositories/MeasurementRepository";
import { Measurement } from "@dto/Measurement";
import { getStatsDTO, getMeasurementsDTO } from "@services/statsService";
import { MeasurementDAO } from "@models/dao";
import { Stats } from "@models/dto/Stats";

/**
 * Get measurements and stats for a network
 * @param {string} networkCode - The network code to filter measurements
 * @param {boolean} onlyOutliers - If true, only outliers will be included in the result Default is false
 * @param {string[]} sensorMac - The mac addresses of the sensors to filter measurements. Optional
 * @param {Date} startDate - The start date for filtering measurements. Optional
 * @param {Date} endDate - The end date for filtering measurements. Optional
 * @returns {Promise<Measurements[]>} - An array of Measurements DTO objects
 * @throws {NotFoundError} - If the network is not found, or sensor macs are not found
 */
export async function getMeasurementsByNetwork(networkCode: string, onlyOutliers:boolean = false, sensorMac?: string[], startDate?: Date, endDate?: Date): Promise<Measurements[]> {
    const MeasRepo = new MeasurementRepository();
    const measurements: MeasurementDAO[] = await MeasRepo.getMeasurementsByNetworkAndSensors(networkCode, sensorMac, startDate, endDate); //vec di measDAO
    
    //creating a dict with key: sensorMac and value: related measurements DAOs
    const measurementsBySensor: { [sensorMac: string]: MeasurementDAO[] } = {};
    for (const measurement of measurements) {
        const mac = measurement.sensor.sensorMac; 
        if (!measurementsBySensor[mac]) {
          measurementsBySensor[mac] = [];
        }
        measurementsBySensor[mac].push(measurement);
    }

    const measurementsDTO: Measurements[] = [];
    for (const mac in measurementsBySensor) {

      //if onlyOutliers is true, we want to skip the measurements that are not outliers
      const measDTO: Measurements = getMeasurementsDTO(measurementsBySensor[mac], mac, onlyOutliers, startDate, endDate);  
      
      measurementsDTO.push(measDTO);
    }

    return measurementsDTO;  
}

/**
 * Get stats for a network
 * @param {string} networkCode - The network code to filter measurements
 * @param {string[]} sensorMac - The mac addresses of the sensors to filter measurements. Optional
 * @param {Date} startDate - The start date for filtering measurements. Optional
 * @param {Date} endDate - The end date for filtering measurements. Optional
 * @returns {Promise<Measurements[]>} - An array of Measurements DTO objects with just sensorMac and stats (no measurements)
 * @throws {NotFoundError} - If the network is not found, or sensor macs are not found
 */
export async function getStatsbyNetwork(networkCode: string, sensorMac?: string[], startDate?: Date, endDate?: Date): Promise<Measurements[]> {
  const repo = new MeasurementRepository();
  const measurements: MeasurementDAO[] = await repo.getMeasurementsByNetworkAndSensors(networkCode, sensorMac, startDate, endDate);  

  const measurementsBySensor: { [sensorMac: string]: MeasurementDAO[] } = {};
  for (const measurement of measurements) {
    const mac = measurement.sensor.sensorMac; 
    if (!measurementsBySensor[mac]) {
      measurementsBySensor[mac] = [];
    }
    measurementsBySensor[mac].push(measurement);
  }

  const measurementsDTO: Measurements[] = [];
  //we have to return a measurementsDTO with just sensorMac + stats (NO measurementDTO array)
  for (const mac in measurementsBySensor) {
    const stats: Stats = getStatsDTO(measurementsBySensor[mac], startDate, endDate); 
    const measurementDTO: Measurements = {
      sensorMacAddress: mac,
      stats: stats
    };
    measurementsDTO.push(measurementDTO);
  }

  return measurementsDTO;
}

/**
 * Store a measurement in the database
 * @param {string} sensorMac - The mac address of the sensor
 * @param {string} gatewayMac - The mac address of the gateway
 * @param {string} networkCode - The network code to associate with the measurement
 * @param {Measurement} measurement - The Measurement DTO object to store
 * @returns {Promise<void>} - void
 * @throws {NotFoundError} - If the network is not found, or gateway is not found, or sensor mac is not found
 */
export async function storeMeasurement(sensorMac: string, gatewayMac: string, networkCode: string, measurement: Measurement): Promise<void> {
  const repo = new MeasurementRepository();
  await repo.createMeasurement(networkCode, gatewayMac, sensorMac, measurement.createdAt, measurement.value); 
}

/**
 * Get measurements of a sensor
 * @param {string} sensorMac - The mac address of the sensor
 * @param {string} gatewayMac - The mac address of the gateway
 * @param {string} networkCode - The network code to filter measurements
 * @param {boolean} onlyOutliers - If true, only outliers will be included in the result. Default is false
 * @param {Date} startDate - The start date for filtering measurements. Optional
 * @param {Date} endDate - The end date for filtering measurements. Optional
 * @returns {Promise<Measurements>} - The Measurements DTO object
 * @throws {NotFoundError} - If the network is not found, or gateway is not found, or sensor macs are not found
 */
export async function getMeasurementsBySensor(sensorMac: string, gatewayMac: string, networkCode: string, onlyOutliers:boolean = false, startDate?: Date, endDate?: Date): Promise<Measurements> {
  const repo = new MeasurementRepository();
  const measurements: MeasurementDAO[] = await repo.getMeasurementsBySensor(networkCode, gatewayMac, sensorMac, startDate, endDate);  //vec di measDAO
  
  //if onlyOutliers is true, we want to skip the measurements that are not outliers
  const stats = getMeasurementsDTO(measurements, sensorMac, onlyOutliers, startDate, endDate); 
  return stats;
}

/**
 * Get stats for a sensor
 * @param {string} sensorMac - The mac address of the sensor
 * @param {string} gatewayMac - The mac address of the gateway
 * @param {string} networkCode - The network code to filter measurements
 * @param {Date} startDate - The start date for filtering measurements. Optional
 * @param {Date} endDate - The end date for filtering measurements. Optional
 * @returns {Promise<Measurements>} - The Stats DTO object
 * @throws {NotFoundError} - If the network is not found, or gateway is not found, or sensor mac is not found
 */
export async function getStatsBySensor(sensorMac: string, gatewayMac: string, networkCode: string, startDate?: Date, endDate?: Date): Promise<Measurements> {
  const repo = new MeasurementRepository();
  const measurements: MeasurementDAO[] = await repo.getMeasurementsBySensor(networkCode, gatewayMac, sensorMac, startDate, endDate); 
  const stats: Stats = getStatsDTO(measurements, startDate, endDate);

  //return a measurementsDTO with just sensorMac + stats (NO measurementDTO array)
  const measurementDTO: Measurements = {
    sensorMacAddress: sensorMac,
    stats: stats
  };
  return measurementDTO;
}


