/**
 * measurementController.integration.test.ts
 * Creation date: 2025-05-19
 * Last revision date: 2025-05-20
 * SWE Group 54
 */

import * as measurementController from "@controllers/measurementController";
import { MeasurementDAO } from "@dao/MeasurementDAO";
import { Measurements as MeasurementsDTO } from "@dto/Measurements";
import { Stats } from "@models/dto/Stats";
import { Measurement } from "@dto/Measurement";
import { MeasurementRepository } from "@repositories/MeasurementRepository";

// mock the MeasurementRepository
jest.mock("@repositories/MeasurementRepository");

describe("MeasurementController integration", () => {

  it("getMeasurementsByNetwork - no measurements", async () => {
    const mockGet = jest.fn().mockResolvedValue([]);
    (MeasurementRepository as jest.Mock).mockImplementation(() => ({
      getMeasurementsByNetworkAndSensors: mockGet
    }));

    const result = await measurementController.getMeasurementsByNetwork("net1", false, [], undefined, undefined);

    expect(mockGet).toHaveBeenCalledWith("net1", [], undefined, undefined);
    expect(result).toBeDefined();
    expect(result).toHaveLength(0);
  });

  it("getMeasurementsByNetwork - groups by two different sensors", async () => {
    const now = new Date("2025-05-20T00:00:00.000Z");
    const daoA: MeasurementDAO = {
      id: 1,
      createdAt: now,
      value: 5,
      sensor: { sensorMac: "A" }
    } as any;
    const daoB: MeasurementDAO = {
      id: 2,
      createdAt: now,
      value: 7,
      sensor: { sensorMac: "B" }
    } as any;

    const mockGet = jest.fn().mockResolvedValue([daoA, daoB]);
    (MeasurementRepository as jest.Mock).mockImplementation(() => ({
      getMeasurementsByNetworkAndSensors: mockGet
    }));

    const result = await measurementController.getMeasurementsByNetwork(
      "netX",
      false,
      undefined,
      undefined,
      undefined
    );

    expect(mockGet).toHaveBeenCalledWith("netX", undefined, undefined, undefined);
    const macs = result.map(g => g.sensorMacAddress).sort();
    expect(macs).toEqual(["A", "B"]);
    expect(result.find(g => g.sensorMacAddress === "A")!.measurements[0].value).toBe(5);
    expect(result.find(g => g.sensorMacAddress === "B")!.measurements[0].value).toBe(7);
  });

  it("getMeasurementsByNetwork - filters out non-outliers when onlyOutliers=true", async () => {
    const date = new Date("2025-05-20T00:00:00.000Z");
    const normal: MeasurementDAO = {
      id: 1,
      createdAt: date,
      value: 10,
      sensor: { sensorMac: "sensorA" }
    } as any;
    const outlier: MeasurementDAO = {
      id: 2,
      createdAt: date,
      value: 999,
      sensor: { sensorMac: "sensorA" }
    } as any;

    const mockGet = jest.fn().mockResolvedValue([normal, outlier]);
    (MeasurementRepository as jest.Mock).mockImplementation(() => ({
      getMeasurementsByNetworkAndSensors: mockGet
    }));

    const result = await measurementController.getMeasurementsByNetwork(
      "netX",
      true,
      ["sensorA"],
      date,
      date
    );

    expect(mockGet).toHaveBeenCalledWith("netX", ["sensorA"], date, date);
    expect(result).toHaveLength(1);
    expect(result[0].measurements).toHaveLength(1);
    expect(result[0].measurements[0].value).toBe(999);
  });

  it("getStatsbyNetwork - no stats", async () => {
    const mockGet = jest.fn().mockResolvedValue([]);
    (MeasurementRepository as jest.Mock).mockImplementation(() => ({
      getMeasurementsByNetworkAndSensors: mockGet
    }));

    const result = await measurementController.getStatsbyNetwork("net1", [], undefined, undefined);

    expect(mockGet).toHaveBeenCalledWith("net1", [], undefined, undefined);
    expect(result).toBeDefined();
    expect(result).toHaveLength(0);
  });

  it("getStatsbyNetwork - with stats for one sensor", async () => {
    const date1 = new Date("2025-05-15T10:00:00.000Z");
    const dao: MeasurementDAO = {
      id: 1,
      createdAt: date1,
      value: 5,
      sensor: { sensorMac: "sensorB" }
    } as any;

    const mockGet = jest.fn().mockResolvedValue([dao]);
    (MeasurementRepository as jest.Mock).mockImplementation(() => ({
      getMeasurementsByNetworkAndSensors: mockGet
    }));

    const result = await measurementController.getStatsbyNetwork(
      "net1",
      ["sensorB"],
      date1,
      date1
    );

    expect(result).toHaveLength(1);
    const stats: Stats = result[0];
    expect(stats.mean).toEqual(5);
    expect(stats.variance).toEqual(0);
    expect(stats.lowerThreshold).toEqual(5);
    expect(stats.upperThreshold).toEqual(5);
  });

  it("getMeasurementsBySensor - no measurements", async () => {
    const mockGet = jest.fn().mockResolvedValue([]);
    (MeasurementRepository as jest.Mock).mockImplementation(() => ({
      getMeasurementsBySensor: mockGet
    }));

    const result = await measurementController.getMeasurementsBySensor(
      "sensorX",
      "gwX",
      "netX",
      false,
      undefined,
      undefined
    );

    expect(mockGet).toHaveBeenCalledWith("netX", "gwX", "sensorX", undefined, undefined);
    expect(result).toBeDefined();
    expect(result.measurements).toHaveLength(0);
  });

  it("getMeasurementsBySensor - returns measurements when onlyOutliers=false", async () => {
    const date1 = new Date("2025-05-16T12:00:00.000Z");
    const dao1: MeasurementDAO = {
      id: 1,
      createdAt: date1,
      value: 100,
      sensor: { sensorMac: "sensorY" }
    } as any;
    const dao2: MeasurementDAO = {
      id: 2,
      createdAt: date1,
      value: 200,
      sensor: { sensorMac: "sensorY" }
    } as any;

    const mockGet = jest.fn().mockResolvedValue([dao1, dao2]);
    (MeasurementRepository as jest.Mock).mockImplementation(() => ({
      getMeasurementsBySensor: mockGet
    }));

    const result = await measurementController.getMeasurementsBySensor(
      "sensorY",
      "gwY",
      "netY",
      false,
      date1,
      date1
    );

    expect(result.measurements).toHaveLength(2);
    expect(result.measurements.map(m => m.value)).toEqual([100, 200]);
  });

  it("getMeasurementsBySensor - filters out non-outliers when onlyOutliers=true", async () => {
    const date1 = new Date("2025-05-16T12:00:00.000Z");
    const dao1: MeasurementDAO = {
      id: 1,
      createdAt: date1,
      value: 100,
      sensor: { sensorMac: "sensorY" }
    } as any;

    const mockGet = jest.fn().mockResolvedValue([dao1]);
    (MeasurementRepository as jest.Mock).mockImplementation(() => ({
      getMeasurementsBySensor: mockGet
    }));

    const result = await measurementController.getMeasurementsBySensor(
      "sensorY",
      "gwY",
      "netY",
      true,
      date1,
      date1
    );

    expect(result.measurements).toHaveLength(0);
  });

  it("getStatsBySensor - no stats", async () => {
    const mockGet = jest.fn().mockResolvedValue([]);
    (MeasurementRepository as jest.Mock).mockImplementation(() => ({
      getMeasurementsBySensor: mockGet
    }));

    const result = await measurementController.getStatsBySensor(
      "sensorZ",
      "gwZ",
      "netZ",
      undefined,
      undefined
    );

    expect(mockGet).toHaveBeenCalledWith("netZ", "gwZ", "sensorZ", undefined, undefined);
    expect(result.mean).toEqual(0);
    expect(result.variance).toEqual(0);
    expect(result.lowerThreshold).toEqual(0);
    expect(result.upperThreshold).toEqual(0);
  });

  it("getStatsBySensor - with one measurement", async () => {
    const date1 = new Date("2025-05-17T14:00:00.000Z");
    const dao: MeasurementDAO = {
      id: 1,
      createdAt: date1,
      value: 50,
      sensor: { sensorMac: "sensorW" }
    } as any;

    const mockGet = jest.fn().mockResolvedValue([dao]);
    (MeasurementRepository as jest.Mock).mockImplementation(() => ({
      getMeasurementsBySensor: mockGet
    }));

    const result = await measurementController.getStatsBySensor(
      "sensorW",
      "gwW",
      "netW",
      date1,
      date1
    );

    expect(result.mean).toEqual(50);
    expect(result.variance).toEqual(0);
    expect(result.lowerThreshold).toEqual(50);
    expect(result.upperThreshold).toEqual(50);
  });

  it("storeMeasurement - calls repository correctly", async () => {
    const fakeMeasurement: Measurement = {
      createdAt: new Date("2025-05-18T15:00:00.000Z"),
      value: 75,
      isOutlier: false
    };

    const mockCreate = jest.fn();
    (MeasurementRepository as jest.Mock).mockImplementation(() => ({
      createMeasurement: mockCreate
    }));

    await measurementController.storeMeasurement(
      "sensorM",
      "gwM",
      "netM",
      fakeMeasurement
    );

    expect(mockCreate).toHaveBeenCalledWith(
      "netM",
      "gwM",
      "sensorM",
      fakeMeasurement.createdAt,
      fakeMeasurement.value
    );
  });

});
