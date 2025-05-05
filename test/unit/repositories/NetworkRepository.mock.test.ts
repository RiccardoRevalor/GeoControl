import { NetworkRepository } from "@repositories/NetworkRepository";
import { NetworkDAO } from "@dao/NetworkDAO";
import { NotFoundError } from "@models/errors/NotFoundError";
import { ConflictError } from "@models/errors/ConflictError";
import { mock } from "node:test";


const mockFind = jest.fn();
const mockSave = jest.fn();
const mockRemove = jest.fn();

jest.mock("@database", () => ({
  AppDataSource: {
    getRepository: () => ({
      find: mockFind,
      save: mockSave,
      remove: mockRemove
    })
  }
}));



describe("NetworkRepository: mocked database", () => {

    const repo = new NetworkRepository();

    beforeEach(() => {
        jest.clearAllMocks();
    });


    it("create network", async () => {
        //Mock the find method to return an empty array, no conflict with network to be created
        mockFind.mockResolvedValue([]);

        const savedNet = new NetworkDAO();
        //"networkCode1", "Network Name", "Description 1"
        savedNet.networkCode = "networkCode1";
        savedNet.networkName = "Network Name";
        savedNet.networkDescription = "Description 1";

        //Mock the save method to return the saved network
        mockSave.mockResolvedValue(savedNet);

        const savedNetReal = await repo.createNetwork("networkCode1", "Network Name", "Description 1");

        //Now check that the saved network is the same as the one we created
        expect(savedNetReal).toBeDefined();
        expect(savedNetReal).toBeInstanceOf(NetworkDAO);
        //check params
        expect(savedNetReal.networkCode).toBe("networkCode1");
        expect(savedNetReal.networkName).toBe("Network Name");
        expect(savedNetReal.networkDescription).toBe("Description 1");


        //Check that the mockSave has been called with the correct parameters
        expect(mockSave).toHaveBeenCalledWith({
            networkCode: "networkCode1",
            networkName: "Network Name",
            networkDescription: "Description 1"
        });

    });


    it("create network with existing networkCode - ConflictError thrown", async () => {

        //Now simulate a net with the same networkCode already in the database
        const alreadyPresentNet = new NetworkDAO();
        alreadyPresentNet.networkCode = "networkCode1";
        alreadyPresentNet.networkName = "Network Name";
        alreadyPresentNet.networkDescription = "Description 1";

        mockFind.mockResolvedValue([alreadyPresentNet]);

        //Now try to create a new network inserting the same networkCode
        //A ConflictError should be thrown

        await expect(repo.createNetwork("networkCode1", "Network Name", "Description 1")).rejects.toThrow(ConflictError);
    });

    it("get network by networkCode", async () => {
        const foundNet = new NetworkDAO();
        foundNet.networkCode = "networkCode1";
        foundNet.networkName = "Network Name";
        foundNet.networkDescription = "Description 1";

        mockFind.mockResolvedValue([foundNet]);

        //find the network by networkCode

        const foundNetReal = await repo.getNetworkByNetworkCode("networkCode1");
        expect(foundNetReal).toBeDefined();
        expect(foundNetReal.networkCode).toBe("networkCode1");
        expect(foundNetReal.networkName).toBe("Network Name");
        expect(foundNetReal.networkDescription).toBe("Description 1");


    });


    it("get network by networkCode: not found", async () => {
        //simulate netowkr not found in the db providing an unextisting networkCode
        //it's expected to throw a NotFoundError
        mockFind.mockResolvedValue([]);
        await expect(repo.getNetworkByNetworkCode("ghost")).rejects.toThrow(NotFoundError);

        //Check that the mockFind has been called with the correct parameters
        expect(mockFind).toHaveBeenCalledWith({
            where: {
                networkCode: "ghost"
            }
        });

    });


    it("get all networks", async () => {
        const existingNet1 = new NetworkDAO();
        existingNet1.networkCode = "networkCode1";
        existingNet1.networkName = "Network Name";
        existingNet1.networkDescription = "Description 1";

        const existingNet2 = new NetworkDAO();
        existingNet2.networkCode = "networkCode2";
        existingNet2.networkName = "Network Name 2";
        existingNet2.networkDescription = "Description 2";

        const findRes = [existingNet1, existingNet2];

        mockFind.mockResolvedValue(findRes);


        const allNetsReal = await repo.getAllNetworks();
        //check they correspond to the ones we created before
        expect(allNetsReal).toBeDefined();
        expect(allNetsReal.length).toBe(2);
        expect(allNetsReal[0].networkCode).toBe("networkCode1");
        expect(allNetsReal[0].networkName).toBe("Network Name");
        expect(allNetsReal[0].networkDescription).toBe("Description 1");

        expect(allNetsReal[1].networkCode).toBe("networkCode2");
        expect(allNetsReal[1].networkName).toBe("Network Name 2");
        expect(allNetsReal[1].networkDescription).toBe("Description 2");


    });


    it("get all networks: empty list", async () => {
        //suppose there are no networks in the db
        //the find method should return an empty array
        mockFind.mockResolvedValue([]);


        const allNetsReal = await repo.getAllNetworks();
        //check they correspond to the ones we created before
        expect(allNetsReal).toBeDefined();
        expect(allNetsReal.length).toBe(0);
        expect(allNetsReal).toEqual([]);

    });

});