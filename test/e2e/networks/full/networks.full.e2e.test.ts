/**
 * Networks.full.e2e.test.ts
 * Creation date: 2025-05-15
 * Last revision date: 2025-05-16
 * SWE Group 54
 */

import request from "supertest";
import { app } from "@app"; //this is the REAL express server
import { generateToken } from "@services/authService";
import { beforeAllE2e, afterAllE2e, TEST_USERS, TEST_NETWORKS } from "@test/e2e/lifecycle";
import { CONFIG } from "@config";


describe(`POST - ${CONFIG.ROUTES.V1_NETWORKS} (e2e)`, () => {
    //generate tokens for the test users
    let tokenAdmin: string;
    let tokenOperator: string;
    let tokenViewer: string;

    beforeAll(async () => {
        await beforeAllE2e();
        tokenAdmin = generateToken(TEST_USERS.admin);
        tokenOperator = generateToken(TEST_USERS.operator);
        tokenViewer = generateToken(TEST_USERS.viewer);
    });

    afterAll(async () => {
        await afterAllE2e();
    });

    it("create a network (Admin)", async () => {
        //url is /api/v1/networks
        //request params are empty
        //request body is {code: "testNetworkCode", name: "Test Network", description: "Test Description"}
        //since admin can create a network, the request should be successful

        const testReqBody = {
            code: "testNetworkCode_fulle2e",
            name: "Test Network_fulle2e",
            description: "Test Description_fulle2e"
        };

        const res = await request(app)
            .post(CONFIG.ROUTES.V1_NETWORKS)
            .set("Authorization", `Bearer ${tokenAdmin}`)
            .send(testReqBody);


        //res should return status 201 and no body
        expect(res.status).toBe(201);
        expect(res.body).toEqual({});

    });

    it("create a network (Operator)", async () => {
        //url is /api/v1/networks
        //request params are empty
        //request body is {code: "testNetworkCode", name: "Test Network", description: "Test Description"}
        //since operator can create a network, the request should be successful

        const testReqBody = {
            code: "testNetworkCode2_fulle2e",
            name: "Test Network2_fulle2e",
            description: "Test Description2_fulle2e"
        };

        const res = await request(app)
            .post(CONFIG.ROUTES.V1_NETWORKS)
            .set("Authorization", `Bearer ${tokenOperator}`)
            .send(testReqBody);


        //res should return status 201 and no body
        expect(res.status).toBe(201);
        expect(res.body).toEqual({});

    });

    it("create a network (Viewer)", async () => {
        //url is /api/v1/networks
        //request params are empty
        //request body is {code: "testNetworkCode", name: "Test Network", description: "Test Description"}
        //since viewer CANNOT create a network, the request should fail with 403

        const testReqBody = {
            code: "testNetworkCode3_fulle2e",
            name: "Test Network3_fulle2e",
            description: "Test Description3_fulle2e"
        };

        const res = await request(app)
            .post(CONFIG.ROUTES.V1_NETWORKS)
            .set("Authorization", `Bearer ${tokenViewer}`)
            .send(testReqBody);

        //res should return status 403 and no body
        expect(res.status).toBe(403);
        expect(res.body).toBeDefined();
        expect(res.body.message).toMatch(/Forbidden: Insufficient rights/);
        expect(res.body.name).toBe("InsufficientRightsError");
        expect(res.body.code).toBe(403);

    });

});


describe(`GET - ${CONFIG.ROUTES.V1_NETWORKS} (e2e)`, () => {
    //generate tokens for the test users
    let tokenAdmin: string;
    let tokenOperator: string;
    let tokenViewer: string;

    beforeAll(async () => {
        await beforeAllE2e();
        tokenAdmin = generateToken(TEST_USERS.admin);
        tokenOperator = generateToken(TEST_USERS.operator);
        tokenViewer = generateToken(TEST_USERS.viewer);

        //create a network for the tests
        const testReqBody = {
            code: "testNetworkCode2_fulle2e",
            name: "Test Network2_fulle2e",
            description: "Test Description2_fulle2e"
        };
        const res = await request(app)
            .post(CONFIG.ROUTES.V1_NETWORKS)
            .set("Authorization", `Bearer ${tokenAdmin}`)
            .send(testReqBody);
        //res should return status 201 and no body
        expect(res.status).toBe(201);
        expect(res.body).toEqual({});
    });

    afterAll(async () => {
        await afterAllE2e();
    });

    it("get network (Admin)", async () => {

        const testReqBody = {
            code: "testNetworkCode2_fulle2e",
            name: "Test Network2_fulle2e",
            description: "Test Description2_fulle2e"
        };

        //now try to get the network
        const resGet = await request(app)
            .get(`${CONFIG.ROUTES.V1_NETWORKS}/${testReqBody.code}`)
            .set("Authorization", `Bearer ${tokenAdmin}`);

        //res should return status 200 and the network
        expect(resGet.status).toBe(200);
        //res body should be a JSON constructed from the NetworkDTO
        //check on all fields + overall structure (i.e. no other fields, just the ones in the DTO)
        expect(resGet.body).toBeDefined();
        expect(resGet.body).toEqual(testReqBody);
        //manual check on all fields 
        expect(resGet.body.code).toBeDefined();
        expect(resGet.body.code).toBe(testReqBody.code);
        expect(resGet.body.name).toBeDefined();
        expect(resGet.body.name).toBe(testReqBody.name);
        expect(resGet.body.description).toBeDefined();
        expect(resGet.body.description).toBe(testReqBody.description);
    });

    it("get network (Operator)", async () => {

        const testReqBody = {
            code: "testNetworkCode2_fulle2e",
            name: "Test Network2_fulle2e",
            description: "Test Description2_fulle2e"
        };

        //now try to get the network
        const resGet = await request(app)
            .get(`${CONFIG.ROUTES.V1_NETWORKS}/${testReqBody.code}`)
            .set("Authorization", `Bearer ${tokenOperator}`);

        //res should return status 200 and the network
        expect(resGet.status).toBe(200);
        //res body should be a JSON constructed from the NetworkDTO
        //check on all fields + overall structure (i.e. no other fields, just the ones in the DTO)
        expect(resGet.body).toBeDefined();
        expect(resGet.body).toEqual(testReqBody);
        //manual check on all fields 
        expect(resGet.body.code).toBeDefined();
        expect(resGet.body.code).toBe(testReqBody.code);
        expect(resGet.body.name).toBeDefined();
        expect(resGet.body.name).toBe(testReqBody.name);
        expect(resGet.body.description).toBeDefined();
        expect(resGet.body.description).toBe(testReqBody.description);
    });

    it("get network (Viewer)", async () => {

        const testReqBody = {
            code: "testNetworkCode2_fulle2e",
            name: "Test Network2_fulle2e",
            description: "Test Description2_fulle2e"
        };

        //now try to get the network
        const resGet = await request(app)
            .get(`${CONFIG.ROUTES.V1_NETWORKS}/${testReqBody.code}`)
            .set("Authorization", `Bearer ${tokenViewer}`);

        //res should return status 200 and the network
        expect(resGet.status).toBe(200);
        //res body should be a JSON constructed from the NetworkDTO
        //check on all fields + overall structure (i.e. no other fields, just the ones in the DTO)
        expect(resGet.body).toBeDefined();
        expect(resGet.body).toEqual(testReqBody);
        //manual check on all fields 
        expect(resGet.body.code).toBeDefined();
        expect(resGet.body.code).toBe(testReqBody.code);
        expect(resGet.body.name).toBeDefined();
        expect(resGet.body.name).toBe(testReqBody.name);
        expect(resGet.body.description).toBeDefined();
        expect(resGet.body.description).toBe(testReqBody.description);
    });

});


describe(`GET  (e2e)`, () => {

    //generate tokens for the test users
    let tokenAdmin: string;
    let tokenOperator: string;
    let tokenViewer: string;

    beforeAll(async () => {
        await beforeAllE2e();
        tokenAdmin = generateToken(TEST_USERS.admin);
        tokenOperator = generateToken(TEST_USERS.operator);
        tokenViewer = generateToken(TEST_USERS.viewer);

        //create a network for the tests
        const testReqBody = {
            code: "testNetworkCode2_fulle2e",
            name: "Test Network2_fulle2e",
            description: "Test Description2_fulle2e"
        };
        const res = await request(app)
            .post(CONFIG.ROUTES.V1_NETWORKS)
            .set("Authorization", `Bearer ${tokenAdmin}`)
            .send(testReqBody);
        //res should return status 201 and no body
        expect(res.status).toBe(201);
        expect(res.body).toEqual({});

        //create another network for the tests
        const testReqBody2 = {
            code: "testNetworkCode3_fulle2e",
            name: "Test Network3_fulle2e",
            description: "Test Description3_fulle2e"
        };
        const res2 = await request(app)
            .post(CONFIG.ROUTES.V1_NETWORKS)
            .set("Authorization", `Bearer ${tokenAdmin}`)
            .send(testReqBody2);
        //res should return status 201 and no body
        expect(res2.status).toBe(201);
        expect(res2.body).toEqual({});
    });

    afterAll(async () => {
        await afterAllE2e();
    });


    it("get all networks (Admin)", async () => {
        //url is /api/v1/networks
        //request params are empty
        //request body is empty
        //since admin can get all networks, the request should be successful

        const resGet = await request(app)
            .get(CONFIG.ROUTES.V1_NETWORKS)
            .set("Authorization", `Bearer ${tokenAdmin}`);

        //res should return status 200 and the networks
        expect(resGet.status).toBe(200);
        //res body should be a JSON constructed from the NetworkDTO
        //check on all fields + overall structure (i.e. no other fields, just the ones in the DTO)
        expect(resGet.body).toBeDefined();
        expect(resGet.body.length).toBe(TEST_NETWORKS.length + 2); //THIS WILL NEED TO BE CHANGED WHEN DOING BASE E2E TEST WITH PRELOADED ENTITIIES IN THE CONFIG
        expect(resGet.body[TEST_NETWORKS.length].code).toBeDefined();
        expect(resGet.body[TEST_NETWORKS.length].code).toBe("testNetworkCode2_fulle2e");
        expect(resGet.body[TEST_NETWORKS.length].name).toBeDefined();
        expect(resGet.body[TEST_NETWORKS.length].name).toBe("Test Network2_fulle2e");
        expect(resGet.body[TEST_NETWORKS.length].description).toBeDefined();
        expect(resGet.body[TEST_NETWORKS.length].description).toBe("Test Description2_fulle2e");
        expect(resGet.body[TEST_NETWORKS.length + 1].code).toBeDefined();
        expect(resGet.body[TEST_NETWORKS.length + 1].code).toBe("testNetworkCode3_fulle2e");
        expect(resGet.body[TEST_NETWORKS.length + 1].name).toBeDefined();
        expect(resGet.body[TEST_NETWORKS.length + 1].name).toBe("Test Network3_fulle2e");
        expect(resGet.body[TEST_NETWORKS.length + 1].description).toBeDefined();
        expect(resGet.body[TEST_NETWORKS.length + 1].description).toBe("Test Description3_fulle2e");

    });

    it("get all networks (Operator)", async () => {
        //url is /api/v1/networks
        //request params are empty
        //request body is empty
        //since operator can get all networks, the request should be successful

        const resGet = await request(app)
            .get(CONFIG.ROUTES.V1_NETWORKS)
            .set("Authorization", `Bearer ${tokenOperator}`);

        //res should return status 200 and the networks
        expect(resGet.status).toBe(200);
        //res body should be a JSON constructed from the NetworkDTO
        //check on all fields + overall structure (i.e. no other fields, just the ones in the DTO)
        expect(resGet.body).toBeDefined();
        expect(resGet.body.length).toBe(TEST_NETWORKS.length + 2);
        expect(resGet.body[TEST_NETWORKS.length].code).toBeDefined();
        expect(resGet.body[TEST_NETWORKS.length].code).toBe("testNetworkCode2_fulle2e");
        expect(resGet.body[TEST_NETWORKS.length].name).toBeDefined();
        expect(resGet.body[TEST_NETWORKS.length].name).toBe("Test Network2_fulle2e");
        expect(resGet.body[TEST_NETWORKS.length].description).toBeDefined();
        expect(resGet.body[TEST_NETWORKS.length].description).toBe("Test Description2_fulle2e");
        expect(resGet.body[TEST_NETWORKS.length + 1].code).toBeDefined();
        expect(resGet.body[TEST_NETWORKS.length + 1].code).toBe("testNetworkCode3_fulle2e");
        expect(resGet.body[TEST_NETWORKS.length + 1].name).toBeDefined();
        expect(resGet.body[TEST_NETWORKS.length + 1].name).toBe("Test Network3_fulle2e");
        expect(resGet.body[TEST_NETWORKS.length + 1].description).toBeDefined();
        expect(resGet.body[TEST_NETWORKS.length + 1].description).toBe("Test Description3_fulle2e");

    });


    it("get all networks (Viewer)", async () => {
        //url is /api/v1/networks
        //request params are empty
        //request body is empty
        //since viewer can get all networks, the request should be successful

        const resGet = await request(app)
            .get(CONFIG.ROUTES.V1_NETWORKS)
            .set("Authorization", `Bearer ${tokenViewer}`);

        //res should return status 200 and the networks
        expect(resGet.status).toBe(200);
        //res body should be a JSON constructed from the NetworkDTO
        //check on all fields + overall structure (i.e. no other fields, just the ones in the DTO)
        expect(resGet.body).toBeDefined();
        expect(resGet.body.length).toBe(TEST_NETWORKS.length + 2);
        expect(resGet.body[TEST_NETWORKS.length].code).toBeDefined();
        expect(resGet.body[TEST_NETWORKS.length].code).toBe("testNetworkCode2_fulle2e");
        expect(resGet.body[TEST_NETWORKS.length].name).toBeDefined();
        expect(resGet.body[TEST_NETWORKS.length].name).toBe("Test Network2_fulle2e");
        expect(resGet.body[TEST_NETWORKS.length].description).toBeDefined();
        expect(resGet.body[TEST_NETWORKS.length].description).toBe("Test Description2_fulle2e");
        expect(resGet.body[TEST_NETWORKS.length+1].code).toBeDefined();
        expect(resGet.body[TEST_NETWORKS.length+1].code).toBe("testNetworkCode3_fulle2e");
        expect(resGet.body[TEST_NETWORKS.length+1].name).toBeDefined();
        expect(resGet.body[TEST_NETWORKS.length+1].name).toBe("Test Network3_fulle2e");
        expect(resGet.body[TEST_NETWORKS.length+1].description).toBeDefined();
        expect(resGet.body[TEST_NETWORKS.length+1].description).toBe("Test Description3_fulle2e");
    });

});

describe(`PATCH - ${CONFIG.ROUTES.V1_NETWORKS} (e2e)`, () => {
    //generate tokens for the test users
    let tokenAdmin: string;
    let tokenOperator: string;
    let tokenViewer: string;

    beforeAll(async () => {
        await beforeAllE2e();
        tokenAdmin = generateToken(TEST_USERS.admin);
        tokenOperator = generateToken(TEST_USERS.operator);
        tokenViewer = generateToken(TEST_USERS.viewer);

        //create a network for the tests
        const testReqBody = {
            code: "testNetworkCode2_fulle2e",
            name: "Test Network2_fulle2e",
            description: "Test Description2_fulle2e"
        };
        const res = await request(app)
            .post(CONFIG.ROUTES.V1_NETWORKS)
            .set("Authorization", `Bearer ${tokenAdmin}`)
            .send(testReqBody);
        //res should return status 201 and no body
        expect(res.status).toBe(201);
        expect(res.body).toEqual({});
    });

    afterAll(async () => {
        await afterAllE2e();
    });

    it("update a network - name, description (Admin)", async () => {
        //url is /api/v1/networks/testNetworkCode2_fulle2e
        //request params are empty
        //request body is {name: "Test Network2 Updated", description: "Test Description2 Updated"}
        //since admin can update a network, the request should be successful

        const testReqBody = {
            code: "testNetworkCode2_fulle2e",
            name: "Test Network2 Updated_fulle2e",
            description: "Test Description2 Updated_fulle2e"
        };

        const res = await request(app)
            .patch(`${CONFIG.ROUTES.V1_NETWORKS}/${testReqBody.code}`)
            .set("Authorization", `Bearer ${tokenAdmin}`)
            .send(testReqBody);

        //res should return status 204 and no body
        expect(res.status).toBe(204);
        expect(res.body).toEqual({});
        //now try to get the network, use the same code as above
        const resGet = await request(app)
            .get(`${CONFIG.ROUTES.V1_NETWORKS}/${testReqBody.code}`)
            .set("Authorization", `Bearer ${tokenAdmin}`);

        //res should return status 200 and the network
        expect(resGet.status).toBe(200);
        //res body should be a JSON constructed from the NetworkDTO
        //check on all fields + overall structure (i.e. no other fields, just the ones in the DTO)
        expect(resGet.body).toBeDefined();
        expect(resGet.body).toEqual(testReqBody);
        //manual check on all fields
        expect(resGet.body.code).toBeDefined();
        expect(resGet.body.code).toBe(testReqBody.code);
        expect(resGet.body.name).toBeDefined();
        expect(resGet.body.name).toBe(testReqBody.name);
        expect(resGet.body.description).toBeDefined();
        expect(resGet.body.description).toBe(testReqBody.description);
    });

    it("update a network - name, description (Operator)", async () => {
        //url is /api/v1/networks/testNetworkCode2_fulle2e
        //request params are empty
        //request body is {name: "Test Network2 Updated", description: "Test Description2 Updated"}
        //since operator can update a network, the request should be successful

        const testReqBody = {
            code: "testNetworkCode2_fulle2e",
            name: "Test Network2 Updated_fulle2e",
            description: "Test Description2 Updated_fulle2e"
        };

        const res = await request(app)
            .patch(`${CONFIG.ROUTES.V1_NETWORKS}/${testReqBody.code}`)
            .set("Authorization", `Bearer ${tokenOperator}`)
            .send(testReqBody);

        //res should return status 204 and no body
        expect(res.status).toBe(204);
        expect(res.body).toEqual({});
        //now try to get the network, use the same code as above
        const resGet = await request(app)
            .get(`${CONFIG.ROUTES.V1_NETWORKS}/${testReqBody.code}`)
            .set("Authorization", `Bearer ${tokenOperator}`);

        //res should return status 200 and the network
        expect(resGet.status).toBe(200);
        //res body should be a JSON constructed from the NetworkDTO
        //check on all fields + overall structure (i.e. no other fields, just the ones in the DTO)
        expect(resGet.body).toBeDefined();
        expect(resGet.body).toEqual(testReqBody);
        //manual check on all fields
        expect(resGet.body.code).toBeDefined();
        expect(resGet.body.code).toBe(testReqBody.code);
        expect(resGet.body.name).toBeDefined();
        expect(resGet.body.name).toBe(testReqBody.name);
        expect(resGet.body.description).toBeDefined();
        expect(resGet.body.description).toBe(testReqBody.description);
    });

    it("update a network - name, description (Viewer)", async () => {
        //url is /api/v1/networks/testNetworkCode2_fulle2e
        //request params are empty
        //request body is {name: "Test Network2 Updated", description: "Test Description2 Updated"}
        //since viewer CANNOT update a network, the request should fail with 403

        const testReqBody = {
            code: "testNetworkCode2_fulle2e",
            name: "Test Network2 Updated_fulle2e",
            description: "Test Description2 Updated_fulle2e"
        };

        const res = await request(app)
            .patch(`${CONFIG.ROUTES.V1_NETWORKS}/${testReqBody.code}`)
            .set("Authorization", `Bearer ${tokenViewer}`)
            .send(testReqBody);

        //res should return status 403 and no body
        expect(res.status).toBe(403);
        expect(res.body).toBeDefined();
        expect(res.body.message).toMatch(/Forbidden: Insufficient rights/);
        expect(res.body.name).toBe("InsufficientRightsError");
        expect(res.body.code).toBe(403);

    });

    it("update a network - networkCode (Admin)", async () => {
        //url is /api/v1/networks/testNetworkCode2_fulle2e
        //request params are empty
        //request body is {code: "testNetworkCode2 Updated"}
        //since admin can update a network, the request should be successful

        const testReqBody = {
            code: "testNetworkCode2 Updated_fulle2e",
            name: "Test Network2_fulle2e",
            description: "Test Description2_fulle2e"
        };

        const res = await request(app)
            .patch(`${CONFIG.ROUTES.V1_NETWORKS}/testNetworkCode2_fulle2e`)
            .set("Authorization", `Bearer ${tokenAdmin}`)
            .send(testReqBody);

        //res should return status 204 and no body
        expect(res.status).toBe(204);
        expect(res.body).toEqual({});
        //now try to get the network, use the same code as above
        const resGet = await request(app)
            .get(`${CONFIG.ROUTES.V1_NETWORKS}/${testReqBody.code}`)
            .set("Authorization", `Bearer ${tokenAdmin}`);

        //res should return status 200 and the network
        expect(resGet.status).toBe(200);
        //res body should be a JSON constructed from the NetworkDTO
        //check on all fields + overall structure (i.e. no other fields, just the ones in the DTO)
        expect(resGet.body).toBeDefined();
        expect(resGet.body).toEqual(testReqBody);
        //manual check on all fields
        expect(resGet.body.code).toBeDefined();
        expect(resGet.body.code).toBe(testReqBody.code);
        expect(resGet.body.name).toBeDefined();
        expect(resGet.body.name).toBe(testReqBody.name);
        expect(resGet.body.description).toBeDefined();
        expect(resGet.body.description).toBe(testReqBody.description);

        //now expect the old code to NOT exist anymore
        const resGetOld = await request(app)
            .get(`${CONFIG.ROUTES.V1_NETWORKS}/testNetworkCode2_fulle2e`)
            .set("Authorization", `Bearer ${tokenAdmin}`);
        //res should return status 404 and no body
        expect(resGetOld.status).toBe(404);
        expect(resGetOld.body).toBeDefined();
    });
        
});

describe(`DELETE - ${CONFIG.ROUTES.V1_NETWORKS} (e2e)`, () => {
    //generate tokens for the test users
    let tokenAdmin: string;
    let tokenOperator: string;
    let tokenViewer: string;

    beforeAll(async () => {
        await beforeAllE2e();
        tokenAdmin = generateToken(TEST_USERS.admin);
        tokenOperator = generateToken(TEST_USERS.operator);
        tokenViewer = generateToken(TEST_USERS.viewer);

        //create a network for the tests
        const testReqBody = {
            code: "testNetworkCode2_fulle2e",
            name: "Test Network2_fulle2e",
            description: "Test Description2_fulle2e"
        };
        const res = await request(app)
            .post(CONFIG.ROUTES.V1_NETWORKS)
            .set("Authorization", `Bearer ${tokenAdmin}`)
            .send(testReqBody);
        //res should return status 201 and no body
        expect(res.status).toBe(201);
        expect(res.body).toEqual({});
    });

    afterAll(async () => {
        await afterAllE2e();
    });

    it("delete a network (Admin)", async () => {
        //url is /api/v1/networks/testNetworkCode2_fulle2e
        //request params are empty
        //request body is empty
        //since admin can delete a network, the request should be successful

        const res = await request(app)
            .delete(`${CONFIG.ROUTES.V1_NETWORKS}/testNetworkCode2_fulle2e`)
            .set("Authorization", `Bearer ${tokenAdmin}`);

        //res should return status 204 and no body
        expect(res.status).toBe(204);
        expect(res.body).toEqual({});

        //now try to get the network, use the same code as above
        const resGet = await request(app)
            .get(`${CONFIG.ROUTES.V1_NETWORKS}/testNetworkCode2_fulle2e`)
            .set("Authorization", `Bearer ${tokenAdmin}`);

        //res should return status 404 and no body
        expect(resGet.status).toBe(404);
        expect(resGet.body).toBeDefined();
    });

    it("delete a network (Operator)", async () => {
        //url is /api/v1/networks/testNetworkCode2_fulle2e
        //request params are empty
        //request body is empty
        //since operator can delete a network, the request should be successful

        const res = await request(app)
            .delete(`${CONFIG.ROUTES.V1_NETWORKS}/testNetworkCode2_fulle2e`)
            .set("Authorization", `Bearer ${tokenOperator}`);

        //since the network was already deleted by the admin, the request should fail with 404
        expect(res.status).toBe(404);
        expect(res.body).toBeDefined();
    });

    it("delete a network (Viewer)", async () => {
        //url is /api/v1/networks/testNetworkCode2_fulle2e
        //request params are empty
        //request body is empty
        //since viewer CANNOT delete a network, the request should fail with 403

        const res = await request(app)
            .delete(`${CONFIG.ROUTES.V1_NETWORKS}/testNetworkCode2_fulle2e`)
            .set("Authorization", `Bearer ${tokenViewer}`);

        //res should return status 403 and no body
        expect(res.status).toBe(403);
        expect(res.body).toBeDefined();
        expect(res.body.message).toMatch(/Forbidden: Insufficient rights/);
        expect(res.body.name).toBe("InsufficientRightsError");
        expect(res.body.code).toBe(403);

    });

    it("delete a network (Admin) - not found", async () => {
        //url is /api/v1/networks/testNetworkCode2_fulle2e
        //request params are empty
        //request body is empty
        //since admin can delete a network, the request should be successful

        const res = await request(app)
            .delete(`${CONFIG.ROUTES.V1_NETWORKS}/testNetworkCode2_fulle2e`)
            .set("Authorization", `Bearer ${tokenAdmin}`);

        //not found, since the network was already deleted
        expect(res.status).toBe(404);
        expect(res.body).toBeDefined();
    });

});