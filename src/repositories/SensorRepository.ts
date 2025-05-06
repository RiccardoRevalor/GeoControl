/**
 * GatewayRepository.ts
 * Creation Date: 2025-05-06
 * Last Revision Date: 2025-05-06
 * SWE Group 54
 */
import { AppDataSource } from "@database";
import { Repository, EntityNotFoundError, DeleteResult, UpdateResult } from "typeorm";
import { GatewayDAO, NetworkDAO, SensorDAO } from "@dao/index";
import { findOrThrowNotFound, throwConflictIfFound, throwIfNotFound } from "@utils";
import { ConflictError } from "@models/errors/ConflictError";
import { NotFoundError } from "@models/errors/NotFoundError";


/**
 * Interface defining the contract for the Sensor Repository.
 * This abstracts the database access logic.
 */
export interface ISensorRepository {
    /**
     * Retrieve all sensors from the database.
     * @returns {SensorDAO[]} - An array of SensorDAO objects.
     */
    getAllSensors(): Promise<SensorDAO[]>;

    /**
     * Retrieve all sensors within a gateway in the network.
     * @param {networkCode} networkCode - The code of the network of the gateway
     * @param {gatewayCode} gatewayCode - The code of the gateway
     * @return {SensorDAO[]} - An array of SensorDAO objects.
     * @throws {NotFoundError} - If either the network or the gateway is not found.
     */
    getAllSensorsByNetworkCodeGatewayMac(
        networkCode: string,
        gatewayCode: string
    ): Promise<SensorDAO[]>;


    /**
     * Retrieve a specific sensors within a gateway in the network by its sensorCode.
     * @param {networkCode} networkCode - The code of the network of the gateway
     * @param {gatewayCode} gatewayCode - The code of the gateway
     * @param {sensorMac} sensorMac - The code of the sensor to retrieve.
     * @return {SensorDAO} - The SensorDAO object corresponding to the provided sensorCode.
     * @throws {NotFoundError} - If either the network, the gateway or the sensor is not found.
     */
    getSensorByNetworkCodeGatewayMacSensorMac(
        networkCode: string,
        gatewayCode: string,
        sensorMac: string
    ): Promise<SensorDAO>;

    /**
     * Create a new sensor for a specific gateway in the network.
     * @param {networkCode} networkCode - The code of the network of the gateway
     * @param {gatewayCode} gatewayCode - The code of the gateway
     * @param {<SensorDAO>} sensor - A <SensorDAO> object containing the new values for creating the sensor.
     * @returns {SensorDAO} - The created SensorDAO object.
     * @throws {ConflictError} - If a sensor with the same sensorCode already exists in the gateway.
     * @throws {NotFoundError} - If either the network or the gateway is not found.
     */
    createSensor(
        networkCode: string,
        gatewayCode: string,
        sensor: SensorDAO
    ): Promise<SensorDAO>;


    /**
     * Update an existing sensor for a specific gateway in the network.
     * @param {networkCode} networkCode - The code of the network of the gateway
     * @param {gatewayCode} gatewayCode - The code of the gateway
     * @param {sensorMac} sensorMac - The code of the sensor to update.
     * @param {Partial<SensorDAO>} sensorUpdate - A Partial<SensorDAO> object containing the new values for updating the sensor. All the fields are optional, so you can update only the fields you want.
     * @returns {void} - void
     * @throws {ConflictError} - If a sensor with the same new sensorMac already exists in the gateway.
     * @throws {NotFoundError} - If either the network, the gateway or the sensor is not found.
     */
    updateSensor(
        networkCode: string,
        gatewayCode: string,
        sensorMac: string,
        sensorUpdate: Partial<SensorDAO>
    ): Promise<void>;


    /**
     * Delete a sensor from a specific gateway in the network.
     * Keep in mind: since the measurements are linked to sensor (sensor -> measurements), deleting a sensor will also delete all the measurements linked to it.
     * All of this is done automatically and in a single transaction by TypeORM, thanks to the onDelete: "CASCADE" options in the various DAOs.
     * @param {networkCode} networkCode - The code of the network of the gateway
     * @param {gatewayCode} gatewayCode - The code of the gateway
     * @param {sensorMac} sensorMac - The code of the sensor to delete.
     * @returns {void} - void
     * @throws {NotFoundError} - If either the network, the gateway or the sensor is not found.
     */
    deleteSensor(
        networkCode: string,
        gatewayCode: string,
        sensorMac: string
    ): Promise<void>;
    


}