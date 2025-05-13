
import { Measurements } from "@dto/Measurements";
import { MeasurementRepository } from "@repositories/MeasurementRepository";
import { Measurement } from "@dto/Measurement";
import { getStatsDTO, getMeasurementsDTO } from "@services/statsService";
import { MeasurementDAO } from "@models/dao";
import { Stats } from "@models/dto/Stats";

export async function getMeasurementsByNetwork(networkCode: string, sensorMac?: string[], startDate?: Date, endDate?: Date): Promise<Measurements[]> {
    const MeasRepo = new MeasurementRepository();
    const measurements = await MeasRepo.getMeasurementsByNetworkAndSensors(networkCode, sensorMac, startDate, endDate); //vec di measDAO
    
    //creating a dict with key: sensorMac e value: related measurements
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
       
        const measDTO = getMeasurementsDTO(measurementsBySensor[mac], mac, false, startDate, endDate);  // getting stats for each sensor + creating measDTO
        
        measurementsDTO.push(measDTO);
    }

    return measurementsDTO;  // Ritorna le misurazioni per la rete
}

export async function getStatsbyNetwork(networkCode: string, sensorMac?: string[], startDate?: Date, endDate?: Date): Promise<Stats[]> {
  const repo = new MeasurementRepository();
  const measurements = await repo.getMeasurementsByNetworkAndSensors(networkCode, sensorMac, startDate, endDate);  

  const measurementsBySensor: { [sensorMac: string]: MeasurementDAO[] } = {};
  for (const measurement of measurements) {
    const mac = measurement.sensor.sensorMac; 
    if (!measurementsBySensor[mac]) {
      measurementsBySensor[mac] = [];
    }
    measurementsBySensor[mac].push(measurement);
  }

  const statsVec: Stats[] = [];
  for (const mac in measurementsBySensor) {
    const stats = getStatsDTO(measurementsBySensor[mac], startDate, endDate); 
    statsVec.push(stats);
  }

  return statsVec;
}

export async function getOutliersByNetwork(networkCode: string, sensorMac?: string[], startDate?: Date, endDate?: Date): Promise<Measurements[]> {
    const repo = new MeasurementRepository();

  const measurements = await repo.getMeasurementsByNetworkAndSensors(networkCode, sensorMac, startDate, endDate); 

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
    const measDTO = getMeasurementsDTO(measurementsBySensor[mac], mac, true, startDate, endDate);  // Ottieni le statistiche 
    measurementsDTO.push(measDTO);
  }
  return measurementsDTO;  
}

export async function storeMeasurement(sensorMac: string, gatewayMac: string, networkCode: string, measurement: Measurement): Promise<void> {
  const repo = new MeasurementRepository();
  await repo.createMeasurement(networkCode, gatewayMac, sensorMac, measurement.createdAt, measurement.value); 
}

export async function getMeasurementsBySensor(sensorMac: string, gatewayMac: string, networkCode: string, startDate?: Date, endDate?: Date): Promise<Measurements> {
  const repo = new MeasurementRepository();
  const measurements = await repo.getMeasurementsBySensor(networkCode, gatewayMac, sensorMac, startDate, endDate);  //vec di measDAO
  const stats = getMeasurementsDTO(measurements, sensorMac, false, startDate, endDate); 
  return stats;
}

export async function getStatsBySensor(sensorMac: string, gatewayMac: string, networkCode: string, startDate?: Date, endDate?: Date): Promise<Stats> {
  const repo = new MeasurementRepository();
  const measurements = await repo.getMeasurementsBySensor(networkCode, gatewayMac, sensorMac, startDate, endDate); 
  const stats = getStatsDTO(measurements, startDate, endDate);
  return stats;
}

export async function getOutliersbySensor(sensorMac: string, gatewayMac: string, networkCode: string, startDate?: Date, endDate?: Date): Promise<Measurements> {
  const repo = new MeasurementRepository();
  const measurements = await repo.getMeasurementsBySensor(networkCode, gatewayMac, sensorMac, startDate, endDate); 
  
  const stats =  getMeasurementsDTO(measurements, sensorMac, true, startDate, endDate);  
  return stats;
}


