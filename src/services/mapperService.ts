import { Token as TokenDTO } from "@dto/Token";
import { User as UserDTO, Sensor as SensorDTO } from "@dto/index";
import { UserDAO } from "@models/dao/UserDAO";
import { ErrorDTO } from "@models/dto/ErrorDTO";
import { UserType } from "@models/UserType";
import { SensorDAO } from "@dao/index";
import { Sensor } from '../models/dto/Sensor';

export function createErrorDTO(
  code: number,
  message?: string,
  name?: string
): ErrorDTO {
  return removeNullAttributes({
    code,
    name,
    message
  }) as ErrorDTO;
}

export function createTokenDTO(token: string): TokenDTO {
  return removeNullAttributes({
    token: token
  }) as TokenDTO;
}

export function createUserDTO(
  username: string,
  type: UserType,
  password?: string
): UserDTO {
  return removeNullAttributes({
    username,
    type,
    password
  }) as UserDTO;
}

export function mapUserDAOToDTO(userDAO: UserDAO): UserDTO {
  return createUserDTO(userDAO.username, userDAO.type);
}

export function createSensorDTO(
  sensorMac: string,
  sensorName: string,
  sensorDescription: string,
  sensorVariable: string,
  sensorUnit: string
): SensorDTO {
  return {
    macAddress: sensorMac,
    name: sensorName,
    description: sensorDescription,
    variable: sensorVariable,
    unit: sensorUnit
   } as SensorDTO;
}

export function mapSensorDAOToDTO(sensorDAO: SensorDAO): SensorDTO {
  return createSensorDTO(
    sensorDAO.sensorMac,
    sensorDAO.sensorName,
    sensorDAO.sensorDescription,
    sensorDAO.sensorVariable,
    sensorDAO.sensorUnit
  );
}

export function createSensorPartialDAO(
  sensorMac?: string,
  sensorName?: string,
  sensorDescription?: string,
  sensorVariable?: string,
  sensorUnit?: string
): Partial<SensorDAO> {
  return removeNullAttributes({
    sensorMac,
    sensorName,
    sensorDescription,
    sensorVariable,
    sensorUnit
  }) as Partial<SensorDAO>;
}

export function mapSensorDTOToPartialDAO(sensorDTO: SensorDTO): Partial<SensorDAO> {
  return createSensorPartialDAO(
    sensorDTO.macAddress,
    sensorDTO.name,
    sensorDTO.description,
    sensorDTO.variable,
    sensorDTO.unit
  );
}

function removeNullAttributes<T>(dto: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(dto).filter(
      ([_, value]) =>
        value !== null &&
        value !== undefined &&
        (!Array.isArray(value) || value.length > 0)
    )
  ) as Partial<T>;
}
