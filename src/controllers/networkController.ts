import { NetworkDAO } from "@models/dao";
import { Network } from "@models/dto";
import { NetworkRepository } from "@repositories/NetworkRepository";
import { mapNetworkDAOToDTO } from "@services/mapperService";

export async function getAllNetworks(): Promise<Network[]>{
    const networkRepo = new NetworkRepository();
    return (await networkRepo.getAllNetworks()).map((network: NetworkDAO) => {
        return mapNetworkDAOToDTO(network); 
    })
}

export async function getNetworkByNetworkCode(networkCode: string): Promise<Network> {
    const networkRepo = new NetworkRepository();

    return mapNetworkDAOToDTO(await networkRepo.getNetworkByNetworkCode(networkCode));
}

export async function createNetwork(networkDto: Network): Promise<void> {
    const networkRepo = new NetworkRepository();
    await networkRepo.createNetwork(networkDto.code, networkDto.name, networkDto.description);
}


//need to figure this out
export async function updateNetwork(oldnetworkCode: string, networkUpdate: Network): Promise<void> {
    const networkRepo = new NetworkRepository();
    const x = map
    await networkRepo.updateNetwork(oldnetworkCode, networkUpdate);
}


export async function deleteNetwork(networkCode: string): Promise<void> {
    const networkRepo = new NetworkRepository();
    await networkRepo.deleteNetwork(networkCode);
}