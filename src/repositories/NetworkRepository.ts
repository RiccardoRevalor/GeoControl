/**
 * NetworkDAO.ts
 * Creation Date: 2025-05-02
 * Last Revision Date: 2025-05-02
 * SWE Group 54
 */
import { AppDataSource } from "@database";
import { Repository, EntityNotFoundError, DeleteResult } from "typeorm";
import { NetworkDAO } from "@dao/index";
import { NetworkUpdate } from "@dto/index";
import { findOrThrowNotFound, throwConflictIfFound } from "@utils";
import { ConflictError } from "@models/errors/ConflictError";
import { NotFoundError } from "@models/errors/NotFoundError";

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
     * @throws {NotFoundError} - If no network is found with the provided networkCode.
     */
    getNetworkByNetworkCode(networkCode: string): Promise<NetworkDAO>;

    /**
     * Create a new network in the database.
     * @param {string} networkCode - The code of the network to create.
     * @param {string} networkName - The name of the network to create.
     * @param {string} networkDescription - The description of the network to create.
     * @returns {NetworkDAO} - The created NetworkDAO object.
     * @throws {ConflictError} if a network with the same networkCode already exists.
     */
    createNetwork(
        networkCode: string,
        networkName: string,
        networkDescription: string
    ): Promise<NetworkDAO>;


    /**
     * Update an existing network in the database.
     * Keep in mind: since gateways are linked to the network, updating a network will also update all the gateways linked to it, by changing their foreign key networkCode.
     * All of this is done automatically and in a single transaction by TypeORM, thanks to the onUpdate: "CASCADE" option in the GatewayDAO.
     * @param {string} oldnetworkCode - The old code of the network to update.
     * @param {NetworkUpdate} networkUpdate - A DTO containing the new values for updating the network. All the fields are optional, so you can update only the fields you want.
     * @returns {NetworkDAO} - The updated NetworkDAO object.
     * @throws {NotFoundError} - If no network is found with the provided oldnetworkCode.
     */
    updateNetwork(
        oldnetworkCode: string,
        networkUpdate: NetworkUpdate
    ): Promise<NetworkDAO>;


    /**
     * Delete a network from the database.
     * Keep in mind: since gateways and sensors are linked to the network (network -> gateway -> sensor), deleting a network will also delete all the gateways and sensors linked to it. 
     * If we have measurements linked to the sensors, they will be deleted too.
     * All of this is done automatically and in a single transaction by TypeORM, thanks to the onDelete: "CASCADE" options in the various DAOs.
     * @param {string} networkCode - The code of the network to delete.
     * @returns {void}
     * @throws {NotFoundError} - If no network is found with the provided networkCode.
     */
    deleteNetwork(networkCode: string): Promise<void>;

}


/**
 * Class implementing the INetworkRepository interface.
 * This class provides methods to interact with the NetworkDAO in the database.
 */
export class NetworkRepository implements INetworkRepository {

    private networkRepo: Repository<NetworkDAO>;

    constructor() {
        this.networkRepo = AppDataSource.getRepository(NetworkDAO);
    }


    /**
     * @inheritdoc
     */
    async getAllNetworks(): Promise<NetworkDAO[]> {
        return this.networkRepo.find(); //find every network in the database (like SELECT * FROM networks)
    }


    /**
     * @inheritdoc
     */
    async getNetworkByNetworkCode(networkCode: string): Promise<NetworkDAO> {
        return findOrThrowNotFound(
            await this.networkRepo.find({ where: { networkCode } }),
            () => true,
            `Network with networkCode '${networkCode}' not found`
        );
    }


    /**
     * @inheritdoc
     */
    async createNetwork(
        networkCode: string,
        networkName: string,
        networkDescription: string
    ): Promise<NetworkDAO> {

        //first check another network having the same networkCode does NOT exist
        //if it does, throw a ConflictError
        throwConflictIfFound(
            await this.networkRepo.find({ where: { networkCode } }),
            () => true,
            `Network with networkCode '${networkCode}' already exists`
        );

        //then we're clear to create the new network
        return this.networkRepo.save({
            networkCode: networkCode,
            networkName: networkName,
            networkDescription: networkDescription
        });
    }


    /**
     * @inheritdoc
     */
    async updateNetwork(
        oldnetworkCode: string,
        networkUpdate: NetworkUpdate
    ): Promise<NetworkDAO> {

        //first check if the network exists
        //this.getNetworkByNetworkCode will throw an error if the network is not found
        let network: NetworkDAO;
        try {
            network = await this.getNetworkByNetworkCode(oldnetworkCode);
        } catch (error) {
            if (error instanceof NotFoundError) {
                //custommize the error message to make it different from the standard one in this.getNetworkByNetworkCode method
                //customied it specifically for the updateNetwork method
                throw new NotFoundError(
                    `Network with networkCode '${oldnetworkCode}' not found, it is not possible to update the network`
                );
            } else {
                throw error;
            }
        }


        
        //perform the update
        //manually check if any of the fields are present in the networkUpdate object
        //if the are, update the corresponding field in the network object
        //if the field is not present, do not update it

        if (networkUpdate.newNetworkCode) {
            //check if the new networkCode already exists
            throwConflictIfFound(
                await this.networkRepo.find({ where: { networkCode: networkUpdate.newNetworkCode } }),
                () => true,
                `Network with networkCode '${networkUpdate.newNetworkCode}' already exists, it is not possible to update the networkCode`
            );
            network.networkCode = networkUpdate.newNetworkCode;
        }

        if (networkUpdate.newNetworkName) {
            network.networkName = networkUpdate.newNetworkName;
        }

        if (networkUpdate.newNetworkDescription) {
            network.networkDescription = networkUpdate.newNetworkDescription;
        }

        //save the updated network
        return this.networkRepo.save(network);
    }


    /**
     * @inheritdoc
     */
    async deleteNetwork(networkCode: string): Promise<void> {
        
        const deleteResult: DeleteResult = await this.networkRepo.delete({ networkCode: networkCode });

        //check if the network was found and deleted
        //if network was deleted, rowsAffected will be 1 -> 1 row deleted from networks table
        //if network was not found, rowsAffected will be 0
        if (deleteResult.affected === 0) {
            throw new NotFoundError(
                `Network with networkCode '${networkCode}' not found, it is not possible to delete the network`
            );
        }
    }


    


}
