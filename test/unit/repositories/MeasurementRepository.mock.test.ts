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
import { UpdateResult, DeleteResult } from "typeorm";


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

    it("get measurements by network and sensors", async () => {
    
        // Simulate an existing network
        const existingNet = new NetworkDAO();
        existingNet.networkCode = "networkCode1";
        existingNet.networkName = "Network Name";
        existingNet.networkDescription = "Description 1";

        // Simulate two gateways linked to that network
        const gateway1 = new GatewayDAO();
        gateway1.gatewayMac = "11:11:11:11:11:11";
        gateway1.gatewayName = "Gateway Name 1";
        gateway1.gatewayDescription = "G Description 1";
        gateway1.network = existingNet;

        const gateway2 = new GatewayDAO();
        gateway2.gatewayMac = "22:22:22:22:22:22";
        gateway2.gatewayName = "Gateway Name 2";
        gateway2.gatewayDescription = "G Description 2";
        gateway2.network = existingNet;

        // Simulate two sensors linked to the first gateway
        const sensor1 = new SensorDAO();
        sensor1.sensorMac = "33:33:33:33:33:33";
        sensor1.sensorName = "Sensor Name 1";
        sensor1.sensorDescription = "Sensor Description 1";
        sensor1.sensorVariable = "Temperature";
        sensor1.sensorUnit = "Celsius";
        sensor1.gateway = gateway1;

        const sensor2 = new SensorDAO();
        sensor2.sensorMac = "44:44:44:44:44:44";
        sensor2.sensorName = "Sensor Name 2";
        sensor2.sensorDescription = "Sensor Description 2";
        sensor2.sensorVariable = "Humidity";
        sensor2.sensorUnit = "Percentage";
        sensor2.gateway = gateway1;

        // Simulate two measurements for the first sensor
        const measurement1 = new MeasurementDAO();
        measurement1.createdAt = new Date("2025-05-01T10:00:00Z");
        measurement1.value = 25.5;
        measurement1.sensor = sensor1;
        
        const measurement2 = new MeasurementDAO();
        measurement2.createdAt = new Date("2025-05-01T11:00:00Z");
        measurement2.value = 26.0;
        measurement2.sensor = sensor1;

        const findRes = [measurement1, measurement2];

        mockFind.mockResolvedValue(findRes);



    });

});