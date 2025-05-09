import { NetworkRepository } from "@repositories/NetworkRepository";
import { GatewayRepository } from "@repositories/GatewayRepository";
import { SensorRepository } from "@repositories/SensorRepository";
import { MeasurementRepository } from "@repositories/MeasurementRepository";
import { NetworkDAO } from "@dao/NetworkDAO";
import { GatewayDAO } from "@dao/GatewayDAO";
import { SensorDAO } from "@dao/SensorDAO";
import { MeasurementDAO } from "@dao/MeasurementDAO";
import { NotFoundError } from "@models/errors/NotFoundError";
import { ConflictError } from "@models/errors/ConflictError";
import { mock } from "node:test";
import { UpdateResult, DeleteResult, Entity, EntityNotFoundError } from "typeorm";
import e from "express";


const mockFind = jest.fn();
const mockSave = jest.fn();
const mockUpdate = jest.fn();
const mockDelete = jest.fn();
const mockFindOne = jest.fn();

jest.mock("@database", () => ({
  AppDataSource: {
    getRepository: () => ({
      find: mockFind,
      findOne: mockFindOne,
      save: mockSave,
      update: mockUpdate,
      delete: mockDelete,
    })
  }
}));


describe("MeasurementRepository: mocked database", () => {

    const repo = new MeasurementRepository();

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it("create measurement", async () => {
        // Simulate an existing sensor
        const existingSensor = new SensorDAO();
        existingSensor.sensorMac = "33:33:33:33:33:33";
        existingSensor.sensorName = "Sensor Name 1";
        existingSensor.sensorDescription = "Sensor Description 1";
        existingSensor.sensorVariable = "Temperature";
        existingSensor.sensorUnit = "Celsius";
        existingSensor.gateway = new GatewayDAO();
        existingSensor.gateway.gatewayMac = "11:11:11:11:11:11";
        existingSensor.gateway.gatewayName = "Gateway Name 1";
        existingSensor.gateway.gatewayDescription = "G Description 1";
        existingSensor.gateway.network = new NetworkDAO();
        existingSensor.gateway.network.networkCode = "networkCode1";
        existingSensor.gateway.network.networkName = "Network Name";
        existingSensor.gateway.network.networkDescription = "Description 1";
        mockFindOne.mockResolvedValue(existingSensor);

        // Simulate a new measurement
        const newMeasurement = new MeasurementDAO();
        newMeasurement.createdAt = new Date("2025-05-01T10:00:00Z");
        newMeasurement.value = 25.5;
        newMeasurement.sensor = existingSensor;
        mockSave.mockResolvedValue(newMeasurement);
        const result = await repo.createMeasurement("networkCode1", "11:11:11:11:11:11", "33:33:33:33:33:33", new Date("2025-05-01T10:00:00Z"), 25.5);

        //Now check that the saved measurement is the same as the one we created
        expect(result).toBeDefined();
        expect(result).toBeInstanceOf(MeasurementDAO);
        expect(result.createdAt).toEqual(new Date("2025-05-01T10:00:00Z"));
        expect(result.value).toEqual(25.5);
        expect(result.sensor.sensorMac).toEqual("33:33:33:33:33:33");
        expect(result.sensor.sensorName).toEqual("Sensor Name 1");
        expect(result.sensor.sensorDescription).toEqual("Sensor Description 1");
        expect(result.sensor.sensorVariable).toEqual("Temperature");
        expect(result.sensor.sensorUnit).toEqual("Celsius");
        expect(result.sensor.gateway.gatewayMac).toEqual("11:11:11:11:11:11");
        expect(result.sensor.gateway.gatewayName).toEqual("Gateway Name 1");
        expect(result.sensor.gateway.gatewayDescription).toEqual("G Description 1");
        expect(result.sensor.gateway.network.networkCode).toEqual("networkCode1");
        expect(result.sensor.gateway.network.networkName).toEqual("Network Name");
        expect(result.sensor.gateway.network.networkDescription).toEqual("Description 1");

        expect(mockFindOne).toHaveBeenCalledWith({
            where: {
                sensorMac: "33:33:33:33:33:33",
                
            },     
            relations: ["gateway", "gateway.network"]
        });

    });

    it("create measurement: sensor not found - EntityNotFoundError thrown", async () => {

        //Simulate a sensor not present in the database
        mockFindOne.mockResolvedValue(undefined);

        //Now try to create a new measurement inserting a sensorMac not present in the database
        //A EntityNotFoundError should be thrown
        await expect(repo.createMeasurement("networkCode1", "11:11:11:11:11:11", "33:33:33:33:33:33", new Date("2025-05-01T10:00:00Z"), 25.5)).rejects.toThrow(EntityNotFoundError);


        expect(mockFindOne).toHaveBeenCalledWith({
            where: {
                sensorMac: "33:33:33:33:33:33",
                
            },     
            relations: ["gateway", "gateway.network"]
        });

    });

    it("create measurement: incorrect gatewayMac  - NotFoundError thrown", async () => {
        // Simulate an existing sensor
        const existingSensor = new SensorDAO();
        existingSensor.sensorMac = "33:33:33:33:33:33";
        existingSensor.sensorName = "Sensor Name 1";
        existingSensor.sensorDescription = "Sensor Description 1";
        existingSensor.sensorVariable = "Temperature";
        existingSensor.sensorUnit = "Celsius";

        existingSensor.gateway = new GatewayDAO();
        existingSensor.gateway.gatewayMac = "11:11:11:11:11:11";
        existingSensor.gateway.gatewayName = "Gateway Name 1";
        existingSensor.gateway.gatewayDescription = "G Description 1";

        existingSensor.gateway.network = new NetworkDAO();
        existingSensor.gateway.network.networkCode = "networkCode1";
        existingSensor.gateway.network.networkName = "Network Name";
        existingSensor.gateway.network.networkDescription = "Description 1";
        mockFindOne.mockResolvedValue(existingSensor);


        //Now try to create a new measurement inserting a gatewayMac different from the one linked to the sensor
        //A NotFoundError should be thrown
        await expect(repo.createMeasurement("networkCode1", "22:22:22:22:22:22", "33:33:33:33:33:33", new Date("2025-05-01T10:00:00Z"), 25.5)).rejects.toThrow(NotFoundError);


        expect(mockFindOne).toHaveBeenCalledWith({
            where: {
                sensorMac: "33:33:33:33:33:33",
                
            },     
            relations: ["gateway", "gateway.network"]
        });

    });

    it("create measurement: incorrect networkCode  - NotFoundError thrown", async () => {
        // Simulate an existing sensor
        const existingSensor = new SensorDAO();
        existingSensor.sensorMac = "33:33:33:33:33:33";
        existingSensor.sensorName = "Sensor Name 1";
        existingSensor.sensorDescription = "Sensor Description 1";
        existingSensor.sensorVariable = "Temperature";
        existingSensor.sensorUnit = "Celsius";

        existingSensor.gateway = new GatewayDAO();
        existingSensor.gateway.gatewayMac = "11:11:11:11:11:11";
        existingSensor.gateway.gatewayName = "Gateway Name 1";
        existingSensor.gateway.gatewayDescription = "G Description 1";

        existingSensor.gateway.network = new NetworkDAO();
        existingSensor.gateway.network.networkCode = "networkCode1";
        existingSensor.gateway.network.networkName = "Network Name";
        existingSensor.gateway.network.networkDescription = "Description 1";
        mockFindOne.mockResolvedValue(existingSensor);


        //Now try to create a new measurement inserting a networkCode different from the one linked to the sensor
        //A NotFoundError should be thrown
        await expect(repo.createMeasurement("wrongCode", "11:11:11:11:11:11", "33:33:33:33:33:33", new Date("2025-05-01T10:00:00Z"), 25.5)).rejects.toThrow(NotFoundError);


        expect(mockFindOne).toHaveBeenCalledWith({
            where: {
                sensorMac: "33:33:33:33:33:33",
                
            },     
            relations: ["gateway", "gateway.network"]
        });

    });

    it("getMeasurementsBySensor without starDate or endDate", async () => {
        // Set up the measurement sensor & network hierarchy
        const sensor = new SensorDAO();
        sensor.sensorMac = "33:33:33:33:33:33";
        sensor.sensorName = "Sensor Name 1";
        sensor.sensorDescription = "Sensor Description 1";
        sensor.sensorVariable = "Temperature";
        sensor.sensorUnit = "Celsius";
    
        sensor.gateway = new GatewayDAO();
        sensor.gateway.gatewayMac = "11:11:11:11:11:11";
        sensor.gateway.gatewayName = "Gateway Name 1";
        sensor.gateway.gatewayDescription = "G Description 1";
    
        sensor.gateway.network = new NetworkDAO();
        sensor.gateway.network.networkCode = "networkCode1";
        sensor.gateway.network.networkName = "Network Name";
        sensor.gateway.network.networkDescription = "Description 1";
    
        // Measurements
        const measurement1 = new MeasurementDAO();
        measurement1.createdAt = new Date("2025-05-01T10:00:00Z");
        measurement1.value = 25.5;
        measurement1.sensor = sensor;
    
        const measurement2 = new MeasurementDAO();
        measurement2.createdAt = new Date("2025-05-01T11:00:00Z");
        measurement2.value = 26.0;
        measurement2.sensor = sensor;
    
        const mockMeasurements = [measurement1, measurement2];
    
        // Fully mocked QueryBuilder with method chaining
        const mockQueryBuilder = {
            leftJoinAndSelect: jest.fn().mockReturnThis(),
            where: jest.fn().mockReturnThis(),
            andWhere: jest.fn().mockReturnThis(),
            getMany: jest.fn().mockResolvedValue(mockMeasurements),
          };
          
          // Inject mock repo directly into private field
          (repo as any).MeasurementRepo = {
            createQueryBuilder: jest.fn().mockReturnValue(mockQueryBuilder),
          };
          
        const result = await repo.getMeasurementsBySensor("networkCode1", "11:11:11:11:11:11", "33:33:33:33:33:33");
    
        expect(result).toBeDefined();
        expect(result.length).toBe(2);
        expect(result[0].value).toBe(25.5);
        expect(result[1].value).toBe(26.0);
        expect(result[0].sensor.sensorMac).toBe("33:33:33:33:33:33");
    
        // Verify chaining was called properly
        expect(mockQueryBuilder.leftJoinAndSelect).toHaveBeenCalledWith("measurement.sensor", "sensor");
        expect(mockQueryBuilder.leftJoinAndSelect).toHaveBeenCalledWith("sensor.gateway", "gateway");
        expect(mockQueryBuilder.leftJoinAndSelect).toHaveBeenCalledWith("gateway.network", "network");
        expect(mockQueryBuilder.where).toHaveBeenCalledWith("network.networkCode = :networkCode", { networkCode: "networkCode1" });
        expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith("gateway.gatewayMac = :gatewayMac", { gatewayMac: "11:11:11:11:11:11" });
        expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith("sensor.sensorMac = :sensorMac", { sensorMac: "33:33:33:33:33:33" });
        expect(mockQueryBuilder.getMany).toHaveBeenCalled();

    });
    
    it("getMeasurementsBySensor with startDate and endDate", async () => {
        // Set up the measurement sensor & network hierarchy
        const sensor = new SensorDAO();
        sensor.sensorMac = "33:33:33:33:33:33";
        sensor.sensorName = "Sensor Name 1";
        sensor.sensorDescription = "Sensor Description 1";
        sensor.sensorVariable = "Temperature";
        sensor.sensorUnit = "Celsius";
    
        sensor.gateway = new GatewayDAO();
        sensor.gateway.gatewayMac = "11:11:11:11:11:11";
        sensor.gateway.gatewayName = "Gateway Name 1";
        sensor.gateway.gatewayDescription = "G Description 1";
    
        sensor.gateway.network = new NetworkDAO();
        sensor.gateway.network.networkCode = "networkCode1";
        sensor.gateway.network.networkName = "Network Name";
        sensor.gateway.network.networkDescription = "Description 1";
    
        // Define time range
        const startDate = new Date("2025-05-01T00:00:00Z");
        const endDate = new Date("2025-05-02T00:00:00Z");
    
        // Measurements
        const measurement1 = new MeasurementDAO();
        measurement1.createdAt = new Date("2025-05-01T10:00:00Z");
        measurement1.value = 25.5;
        measurement1.sensor = sensor;
    
        const measurement2 = new MeasurementDAO();
        measurement2.createdAt = new Date("2025-05-01T11:00:00Z");
        measurement2.value = 26.0;
        measurement2.sensor = sensor;
    
        const mockMeasurements = [measurement1, measurement2];
    
        // Fully mocked QueryBuilder with method chaining
        const mockQueryBuilder = {
            leftJoinAndSelect: jest.fn().mockReturnThis(),
            where: jest.fn().mockReturnThis(),
            andWhere: jest.fn().mockReturnThis(),
            getMany: jest.fn().mockResolvedValue(mockMeasurements),
        };
    
        // Inject mock repo directly into private field
        (repo as any).MeasurementRepo = {
            createQueryBuilder: jest.fn().mockReturnValue(mockQueryBuilder),
        };
    
        // Call the method with date filters
        const result = await repo.getMeasurementsBySensor("networkCode1", "11:11:11:11:11:11", "33:33:33:33:33:33", startDate, endDate);
    
        expect(result).toBeDefined();
        expect(result.length).toBe(2);
    
        // Validate that all expected chaining happened
        expect(mockQueryBuilder.leftJoinAndSelect).toHaveBeenCalledWith("measurement.sensor", "sensor");
        expect(mockQueryBuilder.leftJoinAndSelect).toHaveBeenCalledWith("sensor.gateway", "gateway");
        expect(mockQueryBuilder.leftJoinAndSelect).toHaveBeenCalledWith("gateway.network", "network");
    
        expect(mockQueryBuilder.where).toHaveBeenCalledWith("network.networkCode = :networkCode", { networkCode: "networkCode1" });
        expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith("gateway.gatewayMac = :gatewayMac", { gatewayMac: "11:11:11:11:11:11" });
        expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith("sensor.sensorMac = :sensorMac", { sensorMac: "33:33:33:33:33:33" });
    
        // Check that the date filters were applied
        expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith("measurement.createdAt >= :startDate", { startDate: startDate });
        expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith("measurement.createdAt <= :endDate", { endDate: endDate });
    
        expect(mockQueryBuilder.getMany).toHaveBeenCalled();
    });

    it("getMeasurementsBySensor with startDate and endDate that return no data", async () => {
        // Set up the sensor and its hierarchy
        const sensor = new SensorDAO();
        sensor.sensorMac = "33:33:33:33:33:33";
        sensor.sensorName = "Sensor Name 1";
        sensor.sensorDescription = "Sensor Description 1";
        sensor.sensorVariable = "Temperature";
        sensor.sensorUnit = "Celsius";

        sensor.gateway = new GatewayDAO();
        sensor.gateway.gatewayMac = "11:11:11:11:11:11";
        sensor.gateway.gatewayName = "Gateway Name 1";
        sensor.gateway.gatewayDescription = "G Description 1";

        sensor.gateway.network = new NetworkDAO();
        sensor.gateway.network.networkCode = "networkCode1";
        sensor.gateway.network.networkName = "Network Name";
        sensor.gateway.network.networkDescription = "Description 1";


        // Measurements
        const measurement1 = new MeasurementDAO();
        measurement1.createdAt = new Date("2025-05-02T10:00:00Z");
        measurement1.value = 25.5;
        measurement1.sensor = sensor;
    
        const measurement2 = new MeasurementDAO();
        measurement2.createdAt = new Date("2025-05-02T11:00:00Z");
        measurement2.value = 26.0;
        measurement2.sensor = sensor;

        // Define time range outside of any real measurements
        const startDate = new Date("2024-01-01T00:00:00Z");
        const endDate = new Date("2024-01-01T00:00:00Z");

        // Mock QueryBuilder that returns no results
        const mockQueryBuilder = {
            leftJoinAndSelect: jest.fn().mockReturnThis(),
            where: jest.fn().mockReturnThis(),
            andWhere: jest.fn().mockReturnThis(),
            getMany: jest.fn().mockResolvedValue([]), // Simulate no results found
        };

        // Inject mock into private repo field
        (repo as any).MeasurementRepo = {
            createQueryBuilder: jest.fn().mockReturnValue(mockQueryBuilder),
        };

        // Expect the call to throw EntityNotFoundError
        await expect(repo.getMeasurementsBySensor("networkCode1", "11:11:11:11:11:11", "33:33:33:33:33:33", startDate, endDate)).rejects.toThrow(EntityNotFoundError);

        // Verify query builder behavior
        expect(mockQueryBuilder.leftJoinAndSelect).toHaveBeenCalledWith("measurement.sensor", "sensor");
        expect(mockQueryBuilder.leftJoinAndSelect).toHaveBeenCalledWith("sensor.gateway", "gateway");
        expect(mockQueryBuilder.leftJoinAndSelect).toHaveBeenCalledWith("gateway.network", "network");

        expect(mockQueryBuilder.where).toHaveBeenCalledWith("network.networkCode = :networkCode", { networkCode: "networkCode1" });
        expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith("gateway.gatewayMac = :gatewayMac", { gatewayMac: "11:11:11:11:11:11" });
        expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith("sensor.sensorMac = :sensorMac", { sensorMac: "33:33:33:33:33:33" });

        expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith("measurement.createdAt >= :startDate", { startDate: startDate });
        expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith("measurement.createdAt <= :endDate", { endDate: endDate });

        expect(mockQueryBuilder.getMany).toHaveBeenCalled();
    });

    it("getMeasurementsBySensor: throws EntityNotFoundError when no sensor matches network/gateway/sensor", async () => {
        
        const mockQueryBuilder = {
            leftJoinAndSelect: jest.fn().mockReturnThis(),
            where: jest.fn().mockReturnThis(),
            andWhere: jest.fn().mockReturnThis(),
            getMany: jest.fn().mockResolvedValue([]), // Simulate no match
        };
    
        (repo as any).MeasurementRepo = {
            createQueryBuilder: jest.fn().mockReturnValue(mockQueryBuilder),
        };
    
        await expect(repo.getMeasurementsBySensor("invalidNetworkCode", "invalidGatewayMac", "invalidSensorMac")).rejects.toThrow(EntityNotFoundError);
    
        expect(mockQueryBuilder.getMany).toHaveBeenCalled();
    });

    it("getMeasurementsBySensor: throws EntityNotFoundError for invalid date range (startDate > endDate)", async () => {
        const mockQueryBuilder = {
            leftJoinAndSelect: jest.fn().mockReturnThis(),
            where: jest.fn().mockReturnThis(),
            andWhere: jest.fn().mockReturnThis(),
            getMany: jest.fn().mockResolvedValue([]), // Simulate empty result
        };
    
        (repo as any).MeasurementRepo = {
            createQueryBuilder: jest.fn().mockReturnValue(mockQueryBuilder),
        };
    
        const startDate = new Date("2025-05-10T00:00:00Z");
        const endDate = new Date("2025-05-01T00:00:00Z");
    
        await expect(repo.getMeasurementsBySensor("networkCode1", "11:11:11:11:11:11", "33:33:33:33:33:33", startDate, endDate)).rejects.toThrow(EntityNotFoundError);
    
        expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith("measurement.createdAt >= :startDate",{ startDate: startDate });
        expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith("measurement.createdAt <= :endDate",{ endDate: endDate });
        expect(mockQueryBuilder.getMany).toHaveBeenCalled();
    });

    it("getMeasurementsByNetworkAndSensors without optional fields", async () => {
        // Sensor & network hierarchy
        const sensor = new SensorDAO();
        sensor.sensorMac = "33:33:33:33:33:33";
        sensor.sensorName = "Sensor Name 1";
        sensor.sensorVariable = "Temperature";
        sensor.sensorUnit = "Celsius";
    
        sensor.gateway = new GatewayDAO();
        sensor.gateway.gatewayMac = "11:11:11:11:11:11";
        sensor.gateway.gatewayName = "Gateway Name 1";
        sensor.gateway.gatewayDescription = "G Description 1";
    
        sensor.gateway.network = new NetworkDAO();
        sensor.gateway.network.networkCode = "networkCode1";
        sensor.gateway.network.networkName = "Network Name";
        sensor.gateway.network.networkDescription = "Description 1";
    
        // Measurements
        const measurement1 = new MeasurementDAO();
        measurement1.createdAt = new Date("2025-05-05T10:00:00Z");
        measurement1.value = 22.0;
        measurement1.sensor = sensor;
    
        const measurement2 = new MeasurementDAO();
        measurement2.createdAt = new Date("2025-05-05T12:00:00Z");
        measurement2.value = 23.5;
        measurement2.sensor = sensor;
    
        const mockMeasurements = [measurement1, measurement2];
    
        // Mock QueryBuilder
        const mockQueryBuilder = {
            leftJoinAndSelect: jest.fn().mockReturnThis(),
            where: jest.fn().mockReturnThis(),
            andWhere: jest.fn().mockReturnThis(),
            getMany: jest.fn().mockResolvedValue(mockMeasurements),
        };
    
        (repo as any).MeasurementRepo = {
            createQueryBuilder: jest.fn().mockReturnValue(mockQueryBuilder),
        };

    
        const result = await repo.getMeasurementsByNetworkAndSensors("networkCode1");
    
        expect(result).toBeDefined();
        expect(result.length).toBe(2);
        expect(result[0].value).toBe(22.0);
        expect(result[1].value).toBe(23.5);
        expect(result[0].sensor.sensorMac).toBe("33:33:33:33:33:33");
    
        // Verify correct query construction
        expect(mockQueryBuilder.leftJoinAndSelect).toHaveBeenCalledWith("measurement.sensor", "sensor");
        expect(mockQueryBuilder.leftJoinAndSelect).toHaveBeenCalledWith("sensor.gateway", "gateway");
        expect(mockQueryBuilder.leftJoinAndSelect).toHaveBeenCalledWith("gateway.network", "network");
        expect(mockQueryBuilder.where).toHaveBeenCalledWith("network.networkCode = :networkCode", { networkCode: "networkCode1" });
        
        expect(mockQueryBuilder.andWhere).not.toHaveBeenCalledWith(
            "sensor.sensorMac IN (:...sensorMacs)",
            expect.anything()
        );
        
        expect(mockQueryBuilder.getMany).toHaveBeenCalled();
    });
     
    it("getMeasurementsByNetworkAndSensors with all optional fields", async () => {
        // Sensor & network hierarchy
        const sensor = new SensorDAO();
        sensor.sensorMac = "33:33:33:33:33:33";
        sensor.sensorName = "Sensor Name 1";
        sensor.sensorVariable = "Temperature";
        sensor.sensorUnit = "Celsius";
    
        sensor.gateway = new GatewayDAO();
        sensor.gateway.gatewayMac = "11:11:11:11:11:11";
        sensor.gateway.gatewayName = "Gateway Name 1";
        sensor.gateway.gatewayDescription = "G Description 1";
    
        sensor.gateway.network = new NetworkDAO();
        sensor.gateway.network.networkCode = "networkCode1";
        sensor.gateway.network.networkName = "Network Name";
        sensor.gateway.network.networkDescription = "Description 1";
    
        // Measurements
        const measurement1 = new MeasurementDAO();
        measurement1.createdAt = new Date("2025-05-05T10:00:00Z");
        measurement1.value = 22.0;
        measurement1.sensor = sensor;
    
        const measurement2 = new MeasurementDAO();
        measurement2.createdAt = new Date("2025-05-05T12:00:00Z");
        measurement2.value = 23.5;
        measurement2.sensor = sensor;
    
        const mockMeasurements = [measurement1, measurement2];
    
        // Mock QueryBuilder
        const mockQueryBuilder = {
            leftJoinAndSelect: jest.fn().mockReturnThis(),
            where: jest.fn().mockReturnThis(),
            andWhere: jest.fn().mockReturnThis(),
            getMany: jest.fn().mockResolvedValue(mockMeasurements),
        };
    
        (repo as any).MeasurementRepo = {
            createQueryBuilder: jest.fn().mockReturnValue(mockQueryBuilder),
        };
    
        const startDate = new Date("2025-05-01T00:00:00Z");
        const endDate = new Date("2025-05-10T00:00:00Z");
    
        const result = await repo.getMeasurementsByNetworkAndSensors("networkCode1", ["33:33:33:33:33:33"], startDate, endDate);
    
        expect(result).toBeDefined();
        expect(result.length).toBe(2);
        expect(result[0].value).toBe(22.0);
        expect(result[1].value).toBe(23.5);
        expect(result[0].sensor.sensorMac).toBe("33:33:33:33:33:33");
    
        // Verify correct query construction
        expect(mockQueryBuilder.leftJoinAndSelect).toHaveBeenCalledWith("measurement.sensor", "sensor");
        expect(mockQueryBuilder.leftJoinAndSelect).toHaveBeenCalledWith("sensor.gateway", "gateway");
        expect(mockQueryBuilder.leftJoinAndSelect).toHaveBeenCalledWith("gateway.network", "network");
        expect(mockQueryBuilder.where).toHaveBeenCalledWith("network.networkCode = :networkCode", { networkCode: "networkCode1" });
        expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith("sensor.sensorMac IN (:...sensorMacs)", { sensorMacs: ["33:33:33:33:33:33"] });
        
        expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith("measurement.createdAt >= :startDate", { startDate: startDate });
        expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith("measurement.createdAt <= :endDate", { endDate: endDate });
        
        expect(mockQueryBuilder.getMany).toHaveBeenCalled();
    });

    it("getMeasurementsByNetworkAndSensors: wrong networkCode and sensorMacs - throws EntityNotFoundError", async () => {
        const mockQueryBuilder = {
            leftJoinAndSelect: jest.fn().mockReturnThis(),
            where: jest.fn().mockReturnThis(),
            andWhere: jest.fn().mockReturnThis(),
            getMany: jest.fn().mockResolvedValue([]), // Simulate no results
        };
    
        (repo as any).MeasurementRepo = {
            createQueryBuilder: jest.fn().mockReturnValue(mockQueryBuilder),
        };
    
        const sensorMacs = ["33:33:33:33:33:33"];
        const networkCode = "networkCode1";
    
        await expect(repo.getMeasurementsByNetworkAndSensors(networkCode, sensorMacs)).rejects.toThrow(EntityNotFoundError);
    
        // Ensure proper query was built
        expect(mockQueryBuilder.where).toHaveBeenCalledWith("network.networkCode = :networkCode", { networkCode });
        expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith("sensor.sensorMac IN (:...sensorMacs)", { sensorMacs });

        expect(mockQueryBuilder.getMany).toHaveBeenCalled();
    });
    
    it("getMeasurementsByNetworkAndSensors: wrong networkCode - throws EntityNotFoundError", async () => {
        const mockQueryBuilder = {
            leftJoinAndSelect: jest.fn().mockReturnThis(),
            where: jest.fn().mockReturnThis(),
            andWhere: jest.fn().mockReturnThis(),
            getMany: jest.fn().mockResolvedValue([]), // Simulate no results
        };
    
        (repo as any).MeasurementRepo = {
            createQueryBuilder: jest.fn().mockReturnValue(mockQueryBuilder),
        };
    
        const networkCode = "networkCode1";
    
        await expect(repo.getMeasurementsByNetworkAndSensors(networkCode)).rejects.toThrow(EntityNotFoundError);
    
        // Ensure proper query was built
        expect(mockQueryBuilder.where).toHaveBeenCalledWith("network.networkCode = :networkCode", { networkCode });
        expect(mockQueryBuilder.andWhere).not.toHaveBeenCalledWith(
            "sensor.sensorMac IN (:...sensorMacs)",
            expect.anything()
        );

        expect(mockQueryBuilder.getMany).toHaveBeenCalled();
    });
    

});