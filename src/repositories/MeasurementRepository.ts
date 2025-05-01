import { DataSource, In, Repository } from "typeorm";
import { MeasurementDAO, SensorDAO, GatewayDAO, NetworkDAO } from "@dao/index"

/**
 * Interface defining the contract for the Measurement Repository.
 * This abstracts the database access logic.
 */
export interface IMeasurementRepository {

    /**
     * Retrieves measurements for a specific network and optional sensors belonging to that network within an optional date range.
     * @param networkCode The unique alphanumeric code of the network.
     * @param sensorMacs Optional array of sensor MAC addresses to filter the measurements.
     * If empty or undefined, measurements for all sensors in the network are returned.
     * @param startDate Optional start date (inclusive) for the measurement interval. It must be in ISO 8601 format with timezone.
     * @param endDate Optional end date (inclusive) for the measurement interval. It must be in ISO 8601 format with timezone.
     * @returns A promise resolving to an array of MeasurementDAO entities.
     * @throws Any database-related errors.
     */
    getMeasurementsByNetworkAndSensors(
        networkCode: string,
        sensorMacs?: string[],
        startDate?: Date,
        endDate?: Date
    ): Promise<MeasurementDAO[]>;



    /**
     * Store a measurement for a specific sensor in the database.
     * @param sensorMac The MAC address of the sensor.
     * @param createdAt The timestamp of the measurement in ISO 8601 format with local timezone.
     * @param value The value of the measurement (can be either float or int).
     * @returns A promise resolving to the created MeasurementDAO entity.
     * @throws Any database-related errors.
     */
    createMeasurement(
        sensorMac: string,
        createdAt: Date,
        value: number
    ): Promise<MeasurementDAO>;


    /**
     * Retrieves measurements for a specific sensor within an optional date range.
     * @param sensorMac The MAC address of the sensor.
     * @param startDate Optional start date (inclusive) for the measurement interval. It must be in ISO 8601 format with timezone.
     * @param endDate Optional end date (inclusive) for the measurement interval. It must be in ISO 8601 format with timezone.
     * @returns A promise resolving to an array of MeasurementDAO entities.
     * @throws Any database-related errors.
     */
    getMeasurementsBySensor(
        sensorMac: string,
        startDate?: Date,
        endDate?: Date
    ): Promise<MeasurementDAO[]>;


    




}