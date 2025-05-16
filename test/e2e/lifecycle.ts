import {
  initializeTestDataSource,
  closeTestDataSource
} from "@test/setup/test-datasource";
import { UserRepository, NetworkRepository } from "@repositories/index";
import { UserType } from "@models/UserType";
import { NetworkDAO } from '../../src/models/dao/NetworkDAO';

export const TEST_USERS = {
  admin: { username: "admin", password: "adminpass", type: UserType.Admin },
  operator: {
    username: "operator",
    password: "operatorpass",
    type: UserType.Operator
  },
  viewer: { username: "viewer", password: "viewerpass", type: UserType.Viewer }
};

//networks for e2e tests
export const TEST_NETWORKS = {
  network1: {
    networkCode: "NET01",
    networkName: "Network 1",
    networkDescription: "LoRaWAN network",
  },
  network2: {
    networkCode: "NET02",
    networkName: "Network 2",
    networkDescription: "zigbee network",
  },
  length: 2,
};

export async function beforeAllE2e() {
  await initializeTestDataSource();
  const repo = new UserRepository();
  await repo.createUser(
    TEST_USERS.admin.username,
    TEST_USERS.admin.password,
    TEST_USERS.admin.type
  );
  await repo.createUser(
    TEST_USERS.operator.username,
    TEST_USERS.operator.password,
    TEST_USERS.operator.type
  );
  await repo.createUser(
    TEST_USERS.viewer.username,
    TEST_USERS.viewer.password,
    TEST_USERS.viewer.type
  );
  const networkRepo = new NetworkRepository();
  const net1: NetworkDAO = await networkRepo.createNetwork(
    TEST_NETWORKS.network1.networkCode,
    TEST_NETWORKS.network1.networkName,
    TEST_NETWORKS.network1.networkDescription
  );
  await networkRepo.createNetwork(
    TEST_NETWORKS.network2.networkCode,
    TEST_NETWORKS.network2.networkName,
    TEST_NETWORKS.network2.networkDescription
  );
}
export async function afterAllE2e() {
  await closeTestDataSource();
}

