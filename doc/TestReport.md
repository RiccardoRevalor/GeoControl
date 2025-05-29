# Test Report

<The goal of this document is to explain how the application was tested, detailing how the test cases were defined and what they cover>

# Contents

- [Test Report](#test-report)
- [Contents](#contents)
- [Dependency graph](#dependency-graph)
- [Integration approach](#integration-approach)
- [Tests](#tests)
- [Coverage](#coverage)
  - [Coverage of FR](#coverage-of-fr)
  - [Coverage white box](#coverage-white-box)

# Dependency graph
1) A summarized, easy to read and top-down version of the dependency graph is this:
![alt text](./assets/GeoControl_depgraph_topdown_shortest.drawio.png)

2) A more complete version of the dependency graph is this one:
![alt text](./assets/GeoControl_depgraph_short.drawio.png)

# Integration approach

    <Write here the integration sequence you adopted, in general terms (top down, bottom up, mixed) and as sequence

    (ex: step1: unit A, step 2: unit A+B, step 3: unit A+B+C, etc)>

    <Some steps may  correspond to unit testing (ex step1 in ex above)>

    <One step will  correspond to API testing, or testing unit route.js>

In order to test the GeoControl API, we primarily adopted a **bottom up approach**. So, by looking at the first depedency graph we provided, which briefly illustrates the layers hierarchy, we started from the bottom and climbed the stack all the way up. The reason behind this is that this approach gave us the opportunity to perform **early defect detection**, so, start testing immediately after we wrote the DAOs and Repositories, and so on climbing up the stack. In other words, whenever we finished writing the code of a unit, we almost immediately tested it, before proceding with other units. The primary perk of this procedure is that it **improves product quality and reduces avoidable rework**. Acknowledging the potential for a slower development pace, we accepted this trade-off as we prioritize the robustness and quality of the GeoControl API over sheer overall development speed.<br>
While during each developmnent phase we also used some informal testing approaches along the way, here we represent and detail mainly the formalized tests. <br>
More in details, the testing sequence we adopted is composed of these steps: <br>
- **1: Repositories**
  - Approach: Unit testing $\rightarrow$ tested **R**
  - Description: At this level, we tested the Repositories. We both tested them using a real data source generated for the specific units tests (in our case it was a *Sqlite* database, interfaced and managed by our object relational mapper, TypeORM. The database lived in *RAM* and was deleted shortly after each test suite execution), and mocking the database in order to test the Repositories logic in a isolated way. 

- **2: Controllers and Controller Services (Mapper Service and Stats Service)**
  - Approach: Integration testing $\rightarrow$ integrated **C** + **S_ctrl**, with **R** mocked
  - Description: At this level we integrated and tested the Mapper and Stats Services with the Controllers. During these tests, the Repository layer was mocked. The main purpose of these tests was to verify the correct interaction, data flow, and contract adherence between the Controllers and Services. This ensures that business logic within Services is correctly invoked and handled by Controllers, independent of the actual database implementation.

- **3: Middlewares Services (Error Service and Auth Service)**
  - Approach: Unit testing $\rightarrow$ tested **S_mid**
  - Description: in this phase indivual services like the Error and the Auth one were unit tested. These two services are separated from the other as they are not used by the Controllers, but they are closely related to the Middlewares employed at the higher levels. So, we felt it was the right choice to test them during this step as they can be drawn at this level in the stack, as the first dependency graph clearly shows. <br>
  Here we verified the core business logic of each service. For Auth Service, for example, this included testing token generation and token processing.

- **4: Middlewares**
  - Approach: Unit testing $\rightarrow$ tested **M**, with **S_mid** mocked
  - Description: here we tested Individual middleware components, such as the Auth Middleware. This involved mocking the Services, tested in the previous steps, and testing the Middlewares' own logic. So, in this case the final goal was to ensure each Middleware worked in isolation, properly interacted with the Services it relies on (even if mocked), and correctly managed the request-response cycle.

- **5: Routes**
  - Approach: API testing $\rightarrow$ tested **Rt**, with **C**, **M** mocked
  - Description: in this step we Integrated and tested the routes endpoints of our server, which  which utilize the previously tested Middlewares and Controllers. So, Middlewares such the Auth Middleware, and all the Controllers, were mocked to conduct these tests. The main goal was to ensure that incoming API requests were correctly routed, that the routes function were able to exctract valid DTOs from the JSON body of the requests, and were also able to call the Auth Middleware and the Controller functions passing the right arguments. In addition, we tested that each route endpoint was able to correctly propagate the errors received either from the Auth Middleware, either from the lower units of the stack, to the Error Middleware.

- **6: Full System End To End (Routes + Middlewares + Services + Controllers + Repositories)**
  - Approach: End To End Testing $\rightarrow$ tested **Rt + C + M + S_ctrl + S_mid + R**
  - Description: in these final tests carried out tests to all the application stack as a whole, meaning we tested the real components, not mocking anything. We also interacted with a real database, generated the same way we did the the Repository tests at the step 1. These tests were crucial: we checked the complete system functionality and ensured all previously integrated components worked together harmoniously in a production-like environment. This verified that data flowed correctly through all layers from the API endpoint to the database and back, and that the system met the overall requirements
  


# Tests

<in the table below list the test cases defined For each test report the object tested, the test level (API, integration, unit) and the technique used to define the test case (BB/ eq partitioning, BB/ boundary, WB/ statement coverage, etc)> <split the table if needed>

| Test case name | Object(s) tested | Test level | Technique used |
| :------------: | :--------------: | :--------: | :------------: |
| Get all sensors of a gateway - Admin             | Sensors DTO               | API        | BB / EQ Partitioning, Role-based Access                 |
| Get all sensors of a gateway - Operator          | Sensors DTO               | API        | BB / EQ Partitioning, Role-based Access                 |
| Get all sensors of a gateway - Viewer            | Sensors DTO               | API        | BB / EQ Partitioning, Role-based Access                 |
| Get all sensors of a gateway - Unauthorized      | Auth Middleware           | API        | BB / EQ Partitioning (authorized vs unauthorized)       |
| Get all sensors of a gateway - Invalid Token     | Auth Middleware           | API        | BB / EQ Partitioning (valid vs invalid token)           |
| Get all sensors of a gateway - 404 NetworkCode   | Network Existence Check   | API        | BB / EQ Partitioning (valid vs invalid network)         |
| Get all sensors of a gateway - 404 GatewayMac    | Gateway Existence Check   | API        | BB / EQ Partitioning (valid vs invalid gateway)         |
| Get all sensors of a gateway - empty gateway     | Sensors DTO (empty array) | API        | BB / EQ Partitioning, Empty State Handling              |
| Get specific sensor - Admin                      | Sensor DTO                | API        | BB / EQ Partitioning, Role-based Access                 |
| Get specific sensor - Operator                   | Sensor DTO                | API        | BB / EQ Partitioning, Role-based Access                 |
| Get specific sensor - Viewer                     | Sensor DTO                | API        | BB / EQ Partitioning, Role-based Access                 |
| Get specific sensor - Unauthorized               | Auth Middleware           | API        | BB / EQ Partitioning (authorized vs unauthorized)       |
| Get specific sensor - Invalid Token              | Auth Middleware           | API        | BB / EQ Partitioning (valid vs invalid token)           |
| Get specific sensor - 404 NetworkCode            | Network Existence Check   | API        | BB / EQ Partitioning (valid vs invalid network)         |
| Get specific sensor - 404 GatewayMac             | Gateway Existence Check   | API        | BB / EQ Partitioning (valid vs invalid gateway)         |
| Get specific sensor - 404 SensorMac              | Sensor Existence Check    | API        | BB / EQ Partitioning (valid vs invalid sensor)          |
| Get specific sensor - 404 All Path Params Wrong  | Entity Lookup Failure     | API        | BB / EQ Partitioning (invalid network, gateway, sensor) |
| Create sensor - Admin                            | Sensor DTO              | API       | BB / EQ Partitioning, Role-based Access                    |
| Create sensor - Operator                         | Sensor DTO              | API       | BB / EQ Partitioning, Role-based Access                    |
| Create sensor - Viewer (forbidden)               | Auth Middleware         | API       | BB / EQ Partitioning, Role-based Access                    |
| Create sensor - Nullable fields                  | Sensor DTO              | API       | BB / EQ Partitioning, Optional Field Handling              |
| Create sensor - Unauthorized (no token)          | Auth Middleware         | API       | BB / EQ Partitioning (authorized vs unauthorized)          |
| Create sensor - Unauthorized (invalid token)     | Auth Middleware         | API       | BB / EQ Partitioning (valid vs invalid token)              |
| Create sensor - Invalid input (missing field)    | Request Payload         | API       | BB / Input Validation, Required Field Enforcement          |
| Create sensor - Invalid input (wrong types)      | Request Payload         | API       | BB / Input Validation, Type Mismatch                       |
| Create sensor - Invalid input (empty body)       | Request Payload         | API       | BB / Input Validation, Empty State                         |
| Create sensor - Not found (invalid network)      | Network Existence       | API       | BB / EQ Partitioning (existing vs non-existing ID)         |
| Create sensor - Not found (invalid gateway)      | Gateway Existence       | API       | BB / EQ Partitioning (existing vs non-existing ID)         |
| Create sensor - Conflict (duplicate MAC address) | Uniqueness Constraint   | API       | BB / EQ Partitioning (unique vs duplicate)                 |
| Update a sensor - Admin                      | Sensor DTO                   | API   | BB / EQ Partitioning, Role-based Access      |
| Update a sensor - Operator                   | Sensor DTO                   | API   | BB / EQ Partitioning, Role-based Access      |
| Update a sensor - Viewer - 403 Insufficient Rights | Auth Middleware             | API   | BB / EQ Partitioning, Role-based Access (forbidden roles) |
| Update a sensor - 400 Bad Request (invalid fields) | Request Payload             | API   | BB / Input Validation, Type Mismatch, Required Field Enforcement |
| Update a sensor - 401 Unauthorized (invalid token) | Auth Middleware             | API   | BB / EQ Partitioning (valid vs invalid token) |
| Update a sensor - 404 Not Found (invalid network/gateway/sensor) | Entity Existence Check      | API   | BB / EQ Partitioning (existing vs non-existing ID) |
| Update a sensor - 409 Conflict (duplicate MAC address) | Uniqueness Constraint       | API   | BB / EQ Partitioning (unique vs duplicate)  |
| Delete a sensor - Admin            | None (204 No Content)       | API   | BB / EQ Partitioning, Role-based Access     |
| Delete a sensor - Operator         | None (204 No Content)       | API   | BB / EQ Partitioning, Role-based Access     |
| Delete a sensor - 403 Insufficient rights | Auth Middleware          | API   | BB / EQ Partitioning, Role-based Access (forbidden role) |
| Delete a sensor - 401 Unauthorized | Auth Middleware             | API   | BB / EQ Partitioning (missing or invalid token) |
| Delete a sensor - 404 Not Found    | Entity Existence Check      | API   | BB / EQ Partitioning (non-existing network/gateway/sensor) |
| Get gateways and nested sensors - Admin    | Gateway DTO    | API   | BB / EQ Partitioning, Role-based Access (Admin)       |
| Get gateways and nested sensors - Operator | Gateway DTO    | API   | BB / EQ Partitioning, Role-based Access (Operator)    |
| Get gateways and nested sensors - Viewer   | Gateway DTO    | API   | BB / EQ Partitioning, Role-based Access (Viewer)      |
| Get gateways and nested sensors - Unauthorized | Auth Middleware | API   | BB / EQ Partitioning (no or invalid token)             |
| Get gateways and nested sensors - 404 Not Found | Gateway DTO    | API   | BB / EQ Partitioning (non-existing network code)       |
| Get gateways and nested sensors - Empty network | Gateway DTO    | API   | BB / EQ Partitioning (network with no gateways)        |
| Get a gateway and its nested sensors (0 sensors) - Admin       | Gateway DTO  | API             | BB / EQ Partitioning, Gateway without sensors          |
| Get a gateway and its nested sensors - Operator                | Gateway DTO  | API             | BB / EQ Partitioning, Gateway with nested sensors (3)  |
| Get a gateway and its nested sensors - Viewer                  | Gateway DTO  | API             | BB / EQ Partitioning, Gateway with nested sensors (3)  |
| Get a gateway and its nested sensors - Unauthorized            | Auth Middleware | API          | BB / EQ Partitioning, No or invalid token               |
| Get a gateway and its nested sensors - 404 Not Found           | Gateway DTO  | API             | BB / EQ Partitioning, Non-existing network or gateway   |
| Create gateway - Admin            | Gateway DTO                           | API   | BB / EQ Partitioning, Role-based Access       |
| Create gateway - Operator         | Gateway DTO  | API   | BB / EQ Partitioning, Role-based Access       |
| Create gateway - Nullable fields  | Gateway DTO                           | API   | BB / Boundary Testing, Input Format Validation|
| Get network - Admin   | Network DTO      | API   | BB / EQ Partitioning, Role-based Access |
| Get network - Operator| Network DTO      | API   | BB / EQ Partitioning, Role-based Access |
| Get network - Viewer  | Network DTO      | API   | BB / EQ Partitioning, Role-based Access |
| Create network - Admin         | Network DTO     | API   | BB / EQ Partitioning, Role-based Access            |
| Create network - Operator      | Network DTO     | API   | BB / EQ Partitioning, Role-based Access            |
| Create network - Viewer (403)  | Auth Middleware | API   | BB / Role-based Access (forbidden role)            |
| Create network - Invalid input | Request Payload | API   | BB / Boundary Testing, Input Format Validation      |
| Create network - Unauthorized  | Auth Middleware | API   | BB / Auth Testing (invalid/expired token)           |
| Create network - Conflict (409)| Network Existence | API | BB / EQ Partitioning (duplicate resource)           |
| Get network (Admin)                  | Network DTO        | API   | BB / EQ Partitioning, Role-based Access              |
| Get network (Operator)               | Network DTO        | API   | BB / EQ Partitioning, Role-based Access              |
| Get network (Viewer)                 | Network DTO        | API   | BB / EQ Partitioning, Role-based Access              |
| Get network - nested gateways (Admin)| Network + Gateways DTO | API | BB / Nested Resources, Structure Validation          |
| Get network - nullable fields (Admin)| Network DTO       | API   | BB / Nullable Fields Handling                         |
| Get network - 401 Unauthorized (Admin)| Auth Middleware  | API   | BB / Auth Testing (invalid/expired token)             |
| Get network - 404 Not Found (Admin) | Network Existence  | API   | BB / EQ Partitioning (non-existing resource)          |
| Get all networks (Admin)          | Network DTO        | API   | BB / EQ Partitioning, Role-based Access       |
| Get all networks (Operator)       | Network DTO        | API   | BB / EQ Partitioning, Role-based Access       |
| Get all networks (Viewer)         | Network DTO        | API   | BB / EQ Partitioning, Role-based Access       |
| Get all networks - 401 Unauthorized (Admin) | Auth Middleware | API | BB / Auth Testing (invalid/expired token)     |
| Update a network - name, description (Admin)   | Network DTO         | API   | BB / EQ Partitioning, Role-based Access (Admin can update) |
| Update a network - name, description (Operator)| Network DTO         | API   | BB / EQ Partitioning, Role-based Access (Operator can update) |
| Update a network - name, description (Viewer)  | Authorization       | API   | BB / Role-based Access (Viewer forbidden - 403)         |
| Update a network - networkCode (Admin)          | Network DTO         | API   | BB / Unique constraints, Update primary key (code)       |
| Update a network - 400 Bad Request (Admin)      | Validation          | API   | BB / Input validation (invalid types)                     |
| Update a network - 401 Unauthorized (Admin)     | Authorization       | API   | BB / Auth invalid token (401)                             |
| Update a network - 404 Not Found (Admin)         | Data access         | API   | BB / Non-existing resource (404)                          |
| Update a network - 409 Conflict (Admin)          | Data integrity      | API   | BB / Unique constraint violation (code already exists)   |
| Delete a network (Admin)       | Network DTO   | API   | BB / Role-based Access (Admin can delete)               |
| Delete a network (Operator)    | Network DTO   | API   | BB / Role-based Access (Operator can delete)            |
| Delete a network (Viewer)      | Authorization    | API   | BB / Role-based Access (Viewer forbidden - 403)         |
| Delete a network - 401 Unauthorized (Admin) | Authorization    | API   | BB / Auth invalid token (401)                            |
| Delete a network - 404 Not Found (Admin) | Data access      | API   | BB / Resource not found (already deleted or missing)    |
| Get measurements for a network - Admin                   | Measurements DTO            | API        | BB / EQ Partitioning, Role-based Access          |
| Get measurements for a network - Operator                | Measurements DTO            | API        | BB / EQ Partitioning, Role-based Access          |
| Get measurements for a network - Viewer                  | Measurements DTO            | API        | BB / EQ Partitioning, Empty State Handling       |
| Get measurements for a network - invalid input data      | Query Parameter Validation  | API        | BB / Boundary Testing, Input Validation          |
| Get measurements for a network - Unauthorized            | Authorization Middleware    | API        | BB / EQ Partitioning (authorized vs unauthorized)|
| Get measurements for a network - 404 Not Found           | Network Existence Check     | API        | BB / EQ Partitioning (valid vs invalid ID)       |
| Get measurements for a network - Empty Network           | Measurements DTO (Empty)    | API        | BB / EQ Partitioning, Empty State Handling       |
| Get stats for network - Admin                           | Stats DTO            | API        | BB / EQ Partitioning, Role-based Access             |
| Get stats for network - Operator                        | Stats DTO            | API        | BB / EQ Partitioning, Role-based Access             |
| Get stats for network - Viewer                          | Stats DTO            | API        | BB / EQ Partitioning, Role-based Access             |
| Get stats for network - invalid input data (startDate)  | Query Parameter      | API        | BB / Boundary Testing, Input Format Validation      |
| Get stats for network - invalid input data (endDate)    | Query Parameter      | API        | BB / Boundary Testing, Input Format Validation      |
| Get stats for network - Unauthorized (no token)         | Auth Middleware      | API        | BB / EQ Partitioning (authorized vs unauthorized)   |
| Get stats for network - Unauthorized (invalid token)    | Auth Middleware      | API        | BB / EQ Partitioning (valid vs invalid token)       |
| Get stats for network - 404 Not Found                   | Network Existence    | API        | BB / EQ Partitioning (existing vs non-existing ID)  |
| Get stats for network - empty network (no measurements) | Stats DTO (Empty)    | API        | BB / EQ Partitioning, Empty State Handling          |
| Get outlier measurements - Admin                          | Measurement DTO     | API        | BB / EQ Partitioning, Role-based Access            |
| Get outlier measurements - Operator                       | Measurement DTO     | API        | BB / EQ Partitioning, Role-based Access            |
| Get outlier measurements - Viewer                         | Measurement DTO     | API        | BB / EQ Partitioning, Role-based Access            |
| Get outlier measurements - invalid input data (startDate)| Query Parameter     | API        | BB / Boundary Testing, Input Format Validation     |
| Get outlier measurements - Unauthorized (no token)       | Auth Middleware     | API        | BB / EQ Partitioning (authorized vs unauthorized)  |
| Get outlier measurements - Unauthorized (invalid token)  | Auth Middleware     | API        | BB / EQ Partitioning (valid vs invalid token)      |
| Get outlier measurements - 404 Not Found                  | Network Existence   | API        | BB / EQ Partitioning (existing vs non-existing ID) |
| Get outlier measurements - empty network                  | Measurement DTO (Empty) | API     | BB / EQ Partitioning, Empty State Handling          |
| Store measurement - Admin                     | Measurement DTO       | API        | BB / EQ Partitioning, Role-based Access             |
| Store measurement - Operator                  | Measurement DTO       | API        | BB / EQ Partitioning, Role-based Access             |
| Store measurement - Viewer (forbidden)       | Auth Middleware       | API        | BB / EQ Partitioning, Role-based Access             |
| Store measurement - Unauthorized (no token) | Auth Middleware       | API        | BB / EQ Partitioning (authorized vs unauthorized)   |
| Store measurement - Invalid input data       | Request Payload       | API        | BB / Boundary Testing, Input Format Validation      |
| Store measurement - Not found (invalid network) | Network Existence  | API        | BB / EQ Partitioning (existing vs non-existing ID)  |
| Store measurement - Not found (invalid gateway) | Gateway Existence  | API        | BB / EQ Partitioning (existing vs non-existing ID)  |
| Store measurement - Not found (invalid sensor) | Sensor Existence    | API        | BB / EQ Partitioning (existing vs non-existing ID)  |
| Get measurements for a sensor - Admin            | Measurements DTO       | API        | BB / EQ Partitioning, Role-based Access             |
| Get measurements for a sensor - Operator         | Measurements DTO       | API        | BB / EQ Partitioning, Role-based Access             |
| Get measurements for a sensor - Viewer           | Measurements DTO       | API        | BB / EQ Partitioning, Role-based Access             |
| Get measurements - invalid startDate format      | Query Parameter        | API        | BB / Boundary Testing, Input Format Validation      |
| Get measurements - unauthorized (no token)       | Auth Middleware        | API        | BB / EQ Partitioning (authorized vs unauthorized)   |
| Get measurements - unauthorized (invalid token)  | Auth Middleware        | API        | BB / EQ Partitioning (valid vs invalid token)       |
| Get measurements - 404 sensor/gateway/network not found | Entity Existence | API        | BB / EQ Partitioning (existing vs non-existing ID)  |
| Get measurements - empty sensor (no measurements) | Measurements DTO (Empty) | API      | BB / EQ Partitioning, Empty State Handling          |
| Get stats for sensor - Admin                      | Stats DTO              | API        | BB / EQ Partitioning, Role-based Access             |
| Get stats for sensor - Operator                   | Stats DTO              | API        | BB / EQ Partitioning, Role-based Access             |
| Get stats for sensor - Viewer                     | Stats DTO              | API        | BB / EQ Partitioning, Role-based Access             |
| Get stats for sensor - invalid startDate         | Query Parameter        | API        | BB / Boundary Testing, Input Format Validation      |
| Get stats for sensor - invalid endDate           | Query Parameter        | API        | BB / Boundary Testing, Input Format Validation      |
| Get stats for sensor - Unauthorized (no token)   | Auth Middleware        | API        | BB / EQ Partitioning (authorized vs unauthorized)   |
| Get stats for sensor - Unauthorized (bad token)  | Auth Middleware        | API        | BB / EQ Partitioning (valid vs invalid token)       |
| Get stats for sensor - Not Found                  | Entity Existence       | API        | BB / EQ Partitioning (existing vs non-existing ID)  |
| Get stats for sensor - empty sensor (no measurements) | Stats DTO (Empty)  | API        | BB / EQ Partitioning, Empty State Handling          |
| Get outliers for sensor - Admin     | Measurements DTO        | API        | BB / EQ Partitioning, Role-based Access                 |
| Get outliers for sensor - Operator  | Measurements DTO        | API        | BB / EQ Partitioning, Role-based Access                 |
| Get outliers for sensor - Viewer    | Measurements DTO        | API        | BB / EQ Partitioning, Role-based Access                 |
| Get outliers - invalid startDate    | Query Parameter         | API        | BB / Input Validation, Boundary Testing                 |
| Get outliers - invalid endDate      | Query Parameter         | API        | BB / Input Validation, Boundary Testing                 |
| Get outliers - Unauthorized (no token)       | Auth Middleware          | API        | BB / EQ Partitioning (authorized vs unauthorized)       |
| Get outliers - Unauthorized (invalid token)  | Auth Middleware          | API        | BB / EQ Partitioning (valid vs invalid token)           |
| Get outliers - Not Found            | Entity Existence        | API        | BB / EQ Partitioning (existing vs non-existing)         |
| Get outliers - sensor with no outliers | Measurements DTO (empty) | API        | BB / EQ Partitioning, Empty State Handling               |
| get measurements for network - empty network       | Measurements DTO (empty array) | API        | BB / EQ Partitioning, Empty State Handling           |
| get measurements for network - not empty network   | Measurements DTO (array)       | API        | BB / EQ Partitioning                                  |
| get measurements for network - specify sensorMacs  | Measurements DTO (filtered array) | API      | BB / EQ Partitioning, Data Validation (stats calc)  |
| get measurements for network - empty query param sensorMacs | Query Parameter           | API        | BB / Input Validation, Boundary Testing               |

# Coverage

## Coverage of FR

<Report in the following table the coverage of functional requirements and scenarios(from official requirements) >

| Functional Requirement or scenario | Test(s) |
| :--------------------------------: | :-----: |
|                FRx                 |         |
|                FRy                 |         |
|                ...                 |         |

## Coverage white box

Report here the screenshot of coverage values obtained with jest-- coverage
![alt text](./assets/jest_whitebox.PNG)