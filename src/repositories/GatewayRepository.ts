/**
 * GatewayRepository.ts
 * Creation Date: 2025-05-02
 * Last Revision Date: 2025-05-05
 * SWE Group 54
 */
import { AppDataSource } from "@database";
import { Repository, EntityNotFoundError, DeleteResult, UpdateResult } from "typeorm";
import { GatewayDAO } from "@dao/index";
import { findOrThrowNotFound, throwConflictIfFound } from "@utils";
import { ConflictError } from "@models/errors/ConflictError";
import { NotFoundError } from "@models/errors/NotFoundError";


/**
 * Interface defining the contract for the Gateway Repository.
 * This abstracts the database access logic.
 */
export interface IGatewayRepository {


    /**
     * Retrieve all gateways from the database.
     * @returns {GatewayDAO[]} - An array of GatewayDAO objects.
     */
    getAllGateways(): Promise<GatewayDAO[]>;

    /**
     * Retrieve a specific gateway by its gatewayMac.
     * @param {string} gatewayMac - The code of the gateway to retrieve.
     * @returns {GatewayDAO} - The GatewayDAO object corresponding to the provided gatewayCode.
     * @throws {NotFoundError} - If no gateway is found with the provided gatewayCode.
     */
    getGatewayByGatewayMac(gatewayMac: string): Promise<GatewayDAO>;


    /**
     * Create a new gateway in the database.
     * @param {string} networkCode - The code of the network to which the gateway belongs.
     * @param {string} gatewayMac - The code of the gateway to create.
     * @param {string} gatewayName - The name of the gateway to create.
     * @param {string} gatewayDescription - The description of the gateway to create.
     * @returns {GatewayDAO} - The created GatewayDAO object.
     * @throws {NotFoundError} if the network with the given networkCode does not exist.
     * @throws {ConflictError} if a gateway with the same gatewayMac already exists.
     */
    createGateway(
        networkCode: string,
        gatewayMac: string,
        gatewayName: string,
        gatewayDescription: string
    ): Promise<GatewayDAO>;


    /**
     * Update an existing gateway in the database.
     * Keep in mind: if we update the gatewayMac, all the sensors linked to the gateway will have this field updated too.
     * This is thanks to the cascade option in the GatewayDAO entity.
     * @param {string} oldGatewayMac - The old code of the gateway to update.
     * @param {Partial<GatewayDAO>} gatewayUpdate - A Partial<GatewayDAO> object containing the new values for updating the gateway. All the fields are optional, so you can update only the fields you want.
     * The Partial<GatewayDAO> will be built by the gateway controller from the GatewayUpdate DTO. Here we don't manage the DTO but only the Partial<GatewayDAO> object.
     * @returns {void} void
     * @throws {ConflictError} - If a gateway with the same gatewayMac already exists.
     * @throws {NotFoundError} - If no gateway is found with the provided oldGatewayMac.
     */
    updateGateway(
        oldGatewayMac: string,
        gatewayUpdate: Partial<GatewayDAO>
    ): Promise<void>;

    /**
     * Delete a gateway from the database.
     * Keep in mind: since sensors are linked to the gateway (gateway -> sensor), deleting a gateway will also delete all the sensors linked to it.
     * If we have measurements linked to the sensors, they will be deleted too.
     * This is thanks to the cascade option in the GatewayDAO entity.
     * @param {string} gatewayMac - The code of the gateway to delete.
     * @returns {void} void
     * @throws {NotFoundError} - If no gateway is found with the provided gatewayMac.
     */
    deleteGateway(gatewayMac: string): Promise<void>;

}