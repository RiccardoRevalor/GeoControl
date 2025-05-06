import { NetworkRepository, GatewayRepository } from "@repositories/index";
import {
    initializeTestDataSource,
    closeTestDataSource,
    TestDataSource
  } from "@test/setup/test-datasource";
import { NetworkDAO, GatewayDAO } from "@dao/index";
import { NotFoundError } from "@models/errors/NotFoundError";
import { ConflictError } from "@models/errors/ConflictError";

const alreadyCreatedNetwork = {
    networkCode: "networkCode",
    networkName: "networkName",
    networkDescription: "networkDescription",
};

beforeAll(async () => {
    await initializeTestDataSource();
});

afterAll(async () => {
    await closeTestDataSource();
});

beforeEach(async () => {
    await TestDataSource.getRepository(GatewayDAO).clear();
    await TestDataSource.getRepository(NetworkDAO).clear();

    //Create a network to be used in the tests
    const networkRepo = new NetworkRepository();
    const savedNetwork = await networkRepo.createNetwork(
        alreadyCreatedNetwork.networkCode,
        alreadyCreatedNetwork.networkName,
        alreadyCreatedNetwork.networkDescription
    );

    expect(savedNetwork).toBeDefined();
    expect(savedNetwork.networkCode).toBe(alreadyCreatedNetwork.networkCode);
    expect(savedNetwork.networkName).toBe(alreadyCreatedNetwork.networkName);
    expect(savedNetwork.networkDescription).toBe(alreadyCreatedNetwork.networkDescription);

});

describe("GatewayRepository - SQLite in memory", () => {

    const repo = new GatewayRepository();

    it("create a gateway", async () => {

        //create a new gateway belonging to the network created in the beforeEach
        const newGateway = await repo.createGateway(
            alreadyCreatedNetwork.networkCode,
            "gatewayMac",
            "gatewayName",
            "gatewayDescription"
        );

        expect(newGateway).toBeDefined();
        expect(newGateway.gatewayMac).toBe("gatewayMac");
        expect(newGateway.gatewayName).toBe("gatewayName");
        expect(newGateway.gatewayDescription).toBe("gatewayDescription");
        
        //check if the gateway is linked to the network
        expect(newGateway.network).toBeDefined();
        expect(newGateway.network.networkCode).toBe(alreadyCreatedNetwork.networkCode);
        expect(newGateway.network.networkName).toBe(alreadyCreatedNetwork.networkName);
        expect(newGateway.network.networkDescription).toBe(alreadyCreatedNetwork.networkDescription);

        //for now the gateway has no sensors, so the array of sensors should be undefined when the gateway is created
        //later on, TypeORM will set it to an empty array when the gateway is saved in the database
        expect(newGateway.sensors).toBeUndefined();


        //now check if the gateway is saved in the database
        //try to search it by gatewayMac
        //just for testing purposes, load also the network relation (upper relation) to check if it is correct
        const foundGateway = await repo.getGatewayByGatewayMac(newGateway.gatewayMac, true);
        expect(foundGateway).toBeDefined();
        expect(foundGateway.gatewayMac).toBe(newGateway.gatewayMac);
        expect(foundGateway.gatewayName).toBe(newGateway.gatewayName);
        expect(foundGateway.gatewayDescription).toBe(newGateway.gatewayDescription);

        //check if the gateway is linked to the network
        expect(foundGateway.network).toBeDefined();
        expect(foundGateway.network.networkCode).toBe(alreadyCreatedNetwork.networkCode);
        expect(foundGateway.network.networkName).toBe(alreadyCreatedNetwork.networkName);
        expect(foundGateway.network.networkDescription).toBe(alreadyCreatedNetwork.networkDescription);

        //for now the gateway has no sensors, so the array of sensors should be empty
        expect(foundGateway.sensors).toBeDefined();
        expect(foundGateway.sensors.length).toBe(0);

    });

    it("create a gateway - consflict error", async () => {
        //create a new gateway belonging to the network created in the beforeEach
        const newGateway = await repo.createGateway(
            alreadyCreatedNetwork.networkCode,
            "gatewayMac",
            "gatewayName",
            "gatewayDescription"
        );

        expect(newGateway).toBeDefined();
        expect(newGateway.gatewayMac).toBe("gatewayMac");
        expect(newGateway.gatewayName).toBe("gatewayName");
        expect(newGateway.gatewayDescription).toBe("gatewayDescription");

        //try to create a new gateway with the same getwayMac as newGateway, it should throw a ConflictError
        await expect(async () => {
            await repo.createGateway(
                alreadyCreatedNetwork.networkCode,
                "gatewayMac",
                "otherGatewayName",
                "otherGatewayDescription"
            );
        }).rejects.toThrow(ConflictError);

        //search the gateway by gatewayMac to check if it is still there and has the original name and description
        const foundGateway = await repo.getGatewayByGatewayMac(newGateway.gatewayMac);
        expect(foundGateway).toBeDefined();
        expect(foundGateway.gatewayMac).toBe(newGateway.gatewayMac);
        expect(foundGateway.gatewayName).toBe(newGateway.gatewayName);
        expect(foundGateway.gatewayDescription).toBe(newGateway.gatewayDescription);


    });

    it("create a gateway - not found error", async () => {
        //try to create a new gateway with a networkCode that does not exist, it should throw a NotFoundError
        //since the networkCode is not found, the gateway cannot be created
        await expect(async () => {
            await repo.createGateway(
                "nonExistentNetworkCode", //this networkCode does not exist in the database!!
                "gatewayMac",
                "gatewayName",
                "gatewayDescription"
            );
        }).rejects.toThrow(NotFoundError);
    });

    it("get all gateways by networkCode", async () => {

        //create two sample gateways belonging to the network created in the beforeEach
        const newGateway1 = await repo.createGateway(
            alreadyCreatedNetwork.networkCode,
            "gatewayMac1",
            "gatewayName1",
            "gatewayDescription1"
        );
        const newGateway2 = await repo.createGateway(
            alreadyCreatedNetwork.networkCode,
            "gatewayMac2",
            "gatewayName2",
            "gatewayDescription2"
        );

        expect(newGateway1).toBeDefined();
        expect(newGateway1.gatewayMac).toBe("gatewayMac1");
        expect(newGateway1.gatewayName).toBe("gatewayName1");
        expect(newGateway1.gatewayDescription).toBe("gatewayDescription1");

        expect(newGateway2).toBeDefined();
        expect(newGateway2.gatewayMac).toBe("gatewayMac2");
        expect(newGateway2.gatewayName).toBe("gatewayName2");
        expect(newGateway2.gatewayDescription).toBe("gatewayDescription2");

        //check if the gateways are linked to the network
        expect(newGateway1.network).toBeDefined();
        expect(newGateway1.network.networkCode).toBe(alreadyCreatedNetwork.networkCode);

        expect(newGateway2.network).toBeDefined();
        expect(newGateway2.network.networkCode).toBe(alreadyCreatedNetwork.networkCode);

        //not get all the gateways
        const foundGateways = await repo.getAllGatewaysByNetworkCode(alreadyCreatedNetwork.networkCode);
        expect(foundGateways).toBeDefined();
        expect(foundGateways.length).toBe(2);
        

    });


});