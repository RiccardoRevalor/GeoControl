/**
 * GatewayRepository.ts
 * Creation Date: 2025-05-06
 * Last Revision Date: 2025-05-06
 * SWE Group 54
 */
import { AppDataSource } from "@database";
import { Repository, EntityNotFoundError, DeleteResult, UpdateResult, Not } from "typeorm";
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
     * @param {sensorMac} oldSensorMac - The old code of the sensor to update.
     * @param {Partial<SensorDAO>} sensorUpdate - A Partial<SensorDAO> object containing the new values for updating the sensor. All the fields are optional, so you can update only the fields you want.
     * @returns {void} - void
     * @throws {ConflictError} - If a sensor with the same new sensorMac already exists in the gateway.
     * @throws {NotFoundError} - If either the network, the gateway or the sensor is not found.
     */
    updateSensor(
        networkCode: string,
        gatewayCode: string,
        oldSensorMac: string,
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


/**
 * SensorRepository class that implements the ISensorRepository interface.
 * This class is responsible for managing the data access logic for sensors in the database.
 */
export class SensorRepository implements ISensorRepository {

    private repo: Repository<SensorDAO>;
    
    constructor() {
        this.repo = AppDataSource.getRepository(SensorDAO);
    }


    /**
     * @inheritdoc
     */
    getAllSensors(): Promise<SensorDAO[]> {
        return this.repo.find();
    }

    /**
     * @inheritdoc
     */
    async getAllSensorsByNetworkCodeGatewayMac(
        networkCode: string,
        gatewayMac: string
    ): Promise<SensorDAO[]> {

        //check network exists, gateway exists and belongs to the network
        throwIfNotFound(
            await AppDataSource.getRepository(GatewayDAO).findOne({
                where: {
                    gatewayMac,
                    network: { networkCode } //enforce that this gateway is linked to the network
                },
            }),
            'Entity not found'
        )

        return this.repo.find(
            {
                where: { 
                    //match gateway to which the sensor belongs
                    gateway: { 
                        gatewayMac,
                        //match network to which the gateway belongs
                        network: { 
                            networkCode
                        }
                    }
                },
            }
        );

    }

    /**
     * @inheritdoc
     */
    async getSensorByNetworkCodeGatewayMacSensorMac(
        networkCode: string,
        gatewayMac: string,
        sensorMac: string
    ): Promise<SensorDAO> {

        //check network exists, gateway exists and belongs to the network
        return throwIfNotFound(
            await this.repo.findOne({
                where : {
                    //match sensor
                    sensorMac,
                    //match gateway to which the sensor belongs
                    gateway: {
                        gatewayMac,
                        //match network to which the gateway belongs
                        network: { 
                            networkCode
                        }
                    }
                }
            }),
            'Entity not found'       
        )       
    }

    /**
     * @inheritdoc
     */
    async createSensor(
        networkCode: string,
        gatewayMac: string,
        sensor: SensorDAO
    ): Promise<SensorDAO> {

        //check if sensorMac doens't already exist
        throwConflictIfFound(
            await this.repo.find({ where: { sensorMac: sensor.sensorMac } }),
            () => true,
            `Entity with code '${sensor.sensorMac}' already exists`
        )

        //check network exists, gateway exists and belongs to the network
        const gateway: GatewayDAO =
        throwIfNotFound(
            await AppDataSource.getRepository(GatewayDAO).findOne({
                where: {
                    gatewayMac,
                    network: { networkCode } //enforce that this gateway is linked to the network
                },
            }),
            'Entity not found'
        )

        //now we're clear to create the new sensor
        const newSensor = new SensorDAO();
        newSensor.sensorMac = sensor.sensorMac;
        newSensor.sensorName = sensor.sensorName;
        newSensor.sensorDescription = sensor.sensorDescription;
        newSensor.sensorVariable = sensor.sensorVariable;
        newSensor.sensorUnit = sensor.sensorUnit;
        //set foreign key to the gateway
        newSensor.gateway = gateway; 

        return this.repo.save(newSensor);
    }

    /**
     * @inheritdoc
     */
    async updateSensor(
        networkCode: string,
        gatewayMac: string,
        oldSensorMac: string,
        sensorUpdate: Partial<SensorDAO>
    ): Promise<void> {

        //check if the new sensorMac is already in use by another sensor in the same gateway
        if (sensorUpdate.sensorMac) {
            if (sensorUpdate.sensorMac !== oldSensorMac) {
                throwConflictIfFound(
                    await this.repo.find({ where: { sensorMac: sensorUpdate.sensorMac } }),
                    () => true,
                    `Entity with code '${sensorUpdate.sensorMac}' already exists`
                )
            }
        }

        //perform the update
        //update the sensor only it it matches the sensrMac, belongs to the gateway and its gateway is linked to the network
        const updateResult: UpdateResult = await this.repo.update(
            {
                //match sensor to update
                sensorMac: oldSensorMac,   
                //match gateway to which the sensor belongs
                gateway: {
                    gatewayMac,
                    network: { networkCode } //enforce that this gateway is linked to the network
                }
            },
            sensorUpdate        
        );

        //check if the update was successful
        //if is was, the total line affected would be 1, if not, it would be 0
        //if it is 0, it means that the sensor was not found or the gateway is not found/not linked to the network or the network is not found
        //so, throw a NotFoundError
        if (updateResult.affected === 0) {
            throw new NotFoundError('Entity not found');
        }
    }

    /**
     * @inheritdoc
     */
    async deleteSensor(
        networkCode: string,
        gatewayMac: string,
        sensorMac: string
    ): Promise<void> {

        //delete the sensor with the given sensorMac, that belongs to the gateway with the given gatewayMac and the network with the given networkCode
        const deleteResult: DeleteResult = await this.repo.delete({
            sensorMac: sensorMac,
            gateway: {
                gatewayMac,
                network: { networkCode } 
            }
        });

        //check if the sensor was found and deleted
        //if sensor was deleted, rowsAffected will be 1 -> 1 row deleted from sensors table
        //if sensor was not found, rowsAffected will be 0
        if (deleteResult.affected === 0) {
            throw new NotFoundError('Entity not found');
        }
    }



    




}