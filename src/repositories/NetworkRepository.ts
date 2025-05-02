/**
 * NetworkDAO.ts
 * Creation Date: 2025-05-02
 * Last Revision Date: 2025-05-02
 * SWE Group 54
 */
import { AppDataSource } from "@database";
import { Repository, EntityNotFoundError } from "typeorm";
import { NetworkDAO } from "@dao/index";
import { NetworkUpdate } from "@dto/index";

/**
 * Interface defining the contract for the Network Repository.
 * This abstracts the database access logic.
 */
export interface INetworkRepository {


    /**
     * Retrieve all networks from the database.
     * @returns {NetworkDAO[]} - An array of NetworkDAO objects.
     */
    getAllNetworks(): Promise<NetworkDAO[]>;

    /**
     * Retrieve a specific network by its networkCode.
     * @param {string} networkCode - The code of the network to retrieve.
     * @returns {NetworkDAO} - The NetworkDAO object corresponding to the provided networkCode.
     * @throws {EntityNotFoundError} - If no network is found with the provided networkCode.
     */
    getNetworkByNetworkCode(networkCode: string): Promise<NetworkDAO>;

    /**
     * Create a new network in the database.
     * @param {string} networkCode - The code of the network to create.
     * @param {string} networkName - The name of the network to create.
     * @param {string} networkDescription - The description of the network to create.
     * @returns {NetworkDAO} - The created NetworkDAO object.
     */
    createNetwork(
        networkCode: string,
        networkName: string,
        networkDescription: string
    ): Promise<NetworkDAO>;


    /**
     * Update an existing network in the database.
     * @param {string} oldnetworkCode - The old code of the network to update.
     * @param {NetworkUpdate} networkUpdate - An object containing the new values for updating the network.
     * @returns {NetworkDAO} - The updated NetworkDAO object.
     * @throws {EntityNotFoundError} - If no network is found with the provided oldnetworkCode.
     */
    updateNetwork(
        oldnetworkCode: string,
        networkUpdate: NetworkUpdate
    ): Promise<NetworkDAO>;


    /**
     * Delete a network from the database.
     * @param {string} networkCode - The code of the network to delete.
     * @returns {void}
     * @throws {EntityNotFoundError} - If no network is found with the provided networkCode.
     */
    deleteNetwork(networkCode: string): Promise<void>;
    
}
