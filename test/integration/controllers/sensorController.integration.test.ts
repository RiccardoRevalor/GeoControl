/**
 * sensorController.integration.test.ts
 * Creation date: 2025-05-18
 * Last revision date: 2025-05-18
 * SWE Group 54
 */

import * as sensorController from "@controllers/sensorController";
import { Gateway as GatewayDTO, Sensor as SensorDTO } from "@dto/index";
import { GatewayDAO, SensorDAO } from "@models/dao";
import { SensorRepository } from "@repositories/SensorRepository";
import { mock } from 'node:test';

//mock the SensorRepository
jest.mock("@repositories/SensorRepository");

describe("Sensorontroller integration", () => {

    it("getAllSensorsByNetworkCodeGatewayMac: successful mapping - mapperService integration", async () => {
        
        
        // Fake SensorDAO list
        const fakeSensorDAO0: SensorDAO = {
            sensorMac: "00:00:00:00:00:01",
            sensorName: "Temperature Sensor",
            sensorDescription: "Measures temperature",
            sensorVariable: "temperature",
            sensorUnit: "Celsius",
            gateway: null, // not eagerly loaded
            measurements: [] //no measurement attached to the sensor
        };

        const fakeSensorDAO1: SensorDAO = {
            sensorMac: "00:00:00:00:00:02",
            sensorName: null,
            sensorDescription: null,
            sensorVariable: null,
            sensorUnit: null,
            gateway: null, // not eagerly loaded
            measurements: [] //no measurement attached to the sensor
        };

        // Mock the repository method
        (SensorRepository as jest.Mock).mockImplementation(() => ({
            getAllSensorsByNetworkCodeGatewayMac: jest.fn().mockResolvedValue([fakeSensorDAO0, fakeSensorDAO1])
        }));

        // Expected mapped SensorDTOs
        const expectedDTO0: SensorDTO = {
            macAddress: fakeSensorDAO0.sensorMac,
            name: fakeSensorDAO0.sensorName,
            description: fakeSensorDAO0.sensorDescription,
            variable: fakeSensorDAO0.sensorVariable,
            unit: fakeSensorDAO0.sensorUnit
        };

        const expectedDTO1: SensorDTO = {
            macAddress: fakeSensorDAO1.sensorMac,
            // name, description, variable, unir are null — should be excluded
            //variable: fakeSensorDAO1.sensorVariable,
            //unit: fakeSensorDAO1.sensorUnit
        };

        // Call the controller
        const result = await sensorController.getAllSensorsByNetworkCodeGatewayMac("net001", "00:00:00:00:00:FF");

        const expectedResult: SensorDTO[] = [expectedDTO0, expectedDTO1];
        // Verify result
        expect(result).toHaveLength(expectedResult.length);
        expect(result).toEqual(expectedResult);
        expect(result[0]).not.toHaveProperty("variable");
        expect(result[1]).not.toHaveProperty("variable");
        expect(result[1]).not.toHaveProperty("name");
        expect(result[1]).not.toHaveProperty("description");
        expect(result[1]).not.toHaveProperty("unit");
    });

});