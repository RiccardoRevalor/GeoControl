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

## End-to-end
|ID | Test case name | Object(s) tested | Test level | Technique used |
|---| :------------: | :--------------: | :--------: | :------------: |
| 1  | Get all sensors of a gateway - Admin                       | Sensors DTO                | API        | BB / EQ Partitioning, Role-based Access                        |
| 2  | Get all sensors of a gateway - Operator                    | Sensors DTO                | API        | BB / EQ Partitioning, Role-based Access                        |
| 3  | Get all sensors of a gateway - Viewer                      | Sensors DTO                | API        | BB / EQ Partitioning, Role-based Access                        |
| 4  | Get all sensors of a gateway - Unauthorized                | Auth Middleware            | API        | BB / EQ Partitioning (authorized vs unauthorized)              |
| 5  | Get all sensors of a gateway - Invalid Token               | Auth Middleware            | API        | BB / EQ Partitioning (valid vs invalid token)                  |
| 6  | Get all sensors of a gateway - 404 NetworkCode             | Network Existence Check    | API        | BB / EQ Partitioning (valid vs invalid network)                |
| 7  | Get all sensors of a gateway - 404 GatewayMac              | Gateway Existence Check    | API        | BB / EQ Partitioning (valid vs invalid gateway)                |
| 8  | Get all sensors of a gateway - empty gateway               | Sensors DTO (empty array)  | API        | BB / EQ Partitioning, Empty State Handling                     |
| 9  | Get specific sensor - Admin                                | Sensor DTO                 | API        | BB / EQ Partitioning, Role-based Access                        |
| 10 | Get specific sensor - Operator                             | Sensor DTO                 | API        | BB / EQ Partitioning, Role-based Access                        |
| 11 | Get specific sensor - Viewer                               | Sensor DTO                 | API        | BB / EQ Partitioning, Role-based Access                        |
| 12 | Get specific sensor - Unauthorized                         | Auth Middleware            | API        | BB / EQ Partitioning (authorized vs unauthorized)              |
| 13 | Get specific sensor - Invalid Token                        | Auth Middleware            | API        | BB / EQ Partitioning (valid vs invalid token)                  |
| 14 | Get specific sensor - 404 NetworkCode                      | Network Existence Check    | API        | BB / EQ Partitioning (valid vs invalid network)                |
| 15 | Get specific sensor - 404 GatewayMac                       | Gateway Existence Check    | API        | BB / EQ Partitioning (valid vs invalid gateway)                |
| 16 | Get specific sensor - 404 SensorMac                        | Sensor Existence Check     | API        | BB / EQ Partitioning (valid vs invalid sensor)                 |
| 17 | Get specific sensor - 404 All Path Params Wrong            | Entity Lookup Failure      | API        | BB / EQ Partitioning (invalid network, gateway, sensor)        |
| 18 | Create sensor - Admin                                      | Sensor DTO                 | API        | BB / EQ Partitioning, Role-based Access                        |
| 19 | Create sensor - Operator                                   | Sensor DTO                 | API        | BB / EQ Partitioning, Role-based Access                        |
| 20 | Create sensor - Viewer (forbidden)                         | Auth Middleware            | API        | BB / EQ Partitioning, Role-based Access                        |
| 21 | Create sensor - Nullable fields                            | Sensor DTO                 | API        | BB / EQ Partitioning, Optional Field Handling                  |
| 22 | Create sensor - Unauthorized (no token)                    | Auth Middleware            | API        | BB / EQ Partitioning (authorized vs unauthorized)              |
| 23 | Create sensor - Unauthorized (invalid token)               | Auth Middleware            | API        | BB / EQ Partitioning (valid vs invalid token)                  |
| 24 | Create sensor - Invalid input (missing field)              | Request Payload            | API        | BB / Input Validation, Required Field Enforcement              |
| 25 | Create sensor - Invalid input (wrong types)                | Request Payload            | API        | BB / Input Validation, Type Mismatch                           |
| 26 | Create sensor - Invalid input (empty body)                 | Request Payload            | API        | BB / Input Validation, Empty State                             |
| 27 | Create sensor - Not found (invalid network)                | Network Existence          | API        | BB / EQ Partitioning (existing vs non-existing ID)             |
| 28 | Create sensor - Not found (invalid gateway)                | Gateway Existence          | API        | BB / EQ Partitioning (existing vs non-existing ID)             |
| 29 | Create sensor - Conflict (duplicate MAC address)           | Uniqueness Constraint      | API        | BB / EQ Partitioning (unique vs duplicate)                     |
| 30 | Update a sensor - Admin                                    | Sensor DTO                 | API        | BB / EQ Partitioning, Role-based Access                        |
| 31 | Update a sensor - Operator                                 | Sensor DTO                 | API        | BB / EQ Partitioning, Role-based Access                        |
| 32 | Update a sensor - Viewer - 403 Insufficient Rights         | Auth Middleware            | API        | BB / EQ Partitioning, Role-based Access (forbidden roles)      |
| 33 | Update a sensor - 400 Bad Request (invalid fields)         | Request Payload            | API        | BB / Input Validation, Type Mismatch, Required Field Enforcement |
| 34 | Update a sensor - 401 Unauthorized (invalid token)         | Auth Middleware            | API        | BB / EQ Partitioning (valid vs invalid token)                  |
| 35 | Update a sensor - 404 Not Found (invalid network/gateway/sensor) | Entity Existence Check | API        | BB / EQ Partitioning (existing vs non-existing ID)             |
| 36 | Update a sensor - 409 Conflict (duplicate MAC address)     | Uniqueness Constraint      | API        | BB / EQ Partitioning (unique vs duplicate)                     |
| 37 | Delete a sensor - Admin                                    | None (204 No Content)      | API        | BB / EQ Partitioning, Role-based Access                        |
| 38 | Delete a sensor - Operator                                 | None (204 No Content)      | API        | BB / EQ Partitioning, Role-based Access                        |
| 39 | Delete a sensor - 403 Insufficient rights                  | Auth Middleware            | API        | BB / EQ Partitioning, Role-based Access (forbidden role)       |
| 40 | Delete a sensor - 401 Unauthorized                         | Auth Middleware            | API        | BB / EQ Partitioning (missing or invalid token)                |
| 41 | Delete a sensor - 404 Not Found                            | Entity Existence Check     | API        | BB / EQ Partitioning (non-existing network/gateway/sensor)     |
| 42 | Get gateways and nested sensors - Admin                       | Gateway DTO      | API    | BB / EQ Partitioning, Role-based Access (Admin)               |
| 43 | Get gateways and nested sensors - Operator                    | Gateway DTO      | API    | BB / EQ Partitioning, Role-based Access (Operator)            |
| 44 | Get gateways and nested sensors - Viewer                      | Gateway DTO      | API    | BB / EQ Partitioning, Role-based Access (Viewer)              |
| 45 | Get gateways and nested sensors - Unauthorized                | Auth Middleware  | API    | BB / EQ Partitioning (no or invalid token)                    |
| 46 | Get gateways and nested sensors - 404 Not Found               | Gateway DTO      | API    | BB / EQ Partitioning (non-existing network code)              |
| 47 | Get gateways and nested sensors - Empty network               | Gateway DTO      | API    | BB / EQ Partitioning (network with no gateways)               |
| 48 | Get a gateway and its nested sensors (0 sensors) - Admin      | Gateway DTO      | API    | BB / EQ Partitioning, Gateway without sensors                 |
| 49 | Get a gateway and its nested sensors - Operator               | Gateway DTO      | API    | BB / EQ Partitioning, Gateway with nested sensors (3)         |
| 50 | Get a gateway and its nested sensors - Viewer                 | Gateway DTO      | API    | BB / EQ Partitioning, Gateway with nested sensors (3)         |
| 51 | Get a gateway and its nested sensors - Unauthorized           | Auth Middleware  | API    | BB / EQ Partitioning, No or invalid token                     |
| 52 | Get a gateway and its nested sensors - 404 Not Found          | Gateway DTO      | API    | BB / EQ Partitioning, Non-existing network or gateway         |
| 53 | create a new gateway - Admin                           | Gateway DTO       | API            | BB / EQ Partitioning, Role-based Access (Admin)                  |
| 54 | create a new gateway - Operator                        | Gateway DTO       | API            | BB / EQ Partitioning, Nested Ignored Fields                      |
| 55 | create a new gateway - same mac address of an already existing sensor | Validation        | API            | BB / Unique Constraint (Sensor/Gateway MAC conflict - 409)       |
| 56 | create a new gateway - test nullable fields            | Gateway DTO       | API            | BB / Optional Fields Handling                                    |
| 57 | create a new gateway - Viewer                          | Auth Middleware   | API            | BB / Role-based Access (Viewer forbidden - 403)                  |
| 58 | create a new gateway - 400 Bad Request                 | Request Payload   | API            | BB / Input Validation (400 Bad Request)                          |
| 59 | create a new gateway - 401 Unauthorized                | Auth Middleware   | API            | BB / Auth Testing (no token, expired/invalid token - 401)        |
| 60 | create a new gateway - 403 Insufficient rights         | Auth Middleware   | API            | BB / Role-based Access (Viewer forbidden - 403)                  |
| 61 | create a new gateway - 404 Not Found                    | Network Existence | API            | BB / EQ Partitioning (non-existing network - 404)                |
| 62 | create a new gateway - 409 Conflict                     | Gateway Existence | API            | BB / Unique Constraint Violation (gateway MAC already exists - 409) |
| 63 | update a gateway - 409 Conflict - mac address used by a sensor | Validation        | API            | BB / Unique Constraint (Sensor/Gateway MAC conflict on PATCH - 409) |
| 64   | Get network - Admin                                     | Network DTO                 | API   | BB / EQ Partitioning, Role-based Access                        |
| 65   | Get network - Operator                                  | Network DTO                 | API   | BB / EQ Partitioning, Role-based Access                        |
| 66   | Get network - Viewer                                    | Network DTO                 | API   | BB / EQ Partitioning, Role-based Access                        |
| 67   | Create network - Admin                                  | Network DTO                 | API   | BB / EQ Partitioning, Role-based Access                        |
| 68   | Create network - Operator                               | Network DTO                 | API   | BB / EQ Partitioning, Role-based Access                        |
| 69   | Create network - Viewer (403)                           | Auth Middleware             | API   | BB / Role-based Access (forbidden role)                        |
| 70   | Create network - Invalid input                          | Request Payload             | API   | BB / Boundary Testing, Input Format Validation                 |
| 71   | Create network - Unauthorized                           | Auth Middleware             | API   | BB / Auth Testing (invalid/expired token)                      |
| 72   | Create network - Conflict (409)                         | Network Existence           | API   | BB / EQ Partitioning (duplicate resource)                      |
| 73   | Get network (Admin)                                     | Network DTO                 | API   | BB / EQ Partitioning, Role-based Access                        |
| 74   | Get network (Operator)                                  | Network DTO                 | API   | BB / EQ Partitioning, Role-based Access                        |
| 75   | Get network (Viewer)                                    | Network DTO                 | API   | BB / EQ Partitioning, Role-based Access                        |
| 76   | Get network - nested gateways (Admin)                   | Network + Gateways DTO      | API   | BB / Nested Resources, Structure Validation                    |
| 77   | Get network - nullable fields (Admin)                   | Network DTO                 | API   | BB / Nullable Fields Handling                                  |
| 78   | Get network - 401 Unauthorized (Admin)                  | Auth Middleware             | API   | BB / Auth Testing (invalid/expired token)                      |
| 79   | Get network - 404 Not Found (Admin)                     | Network Existence           | API   | BB / EQ Partitioning (non-existing resource)                   |
| 80   | Get all networks (Admin)                                | Network DTO                 | API   | BB / EQ Partitioning, Role-based Access                        |
| 81   | Get all networks (Operator)                             | Network DTO                 | API   | BB / EQ Partitioning, Role-based Access                        |
| 82   | Get all networks (Viewer)                               | Network DTO                 | API   | BB / EQ Partitioning, Role-based Access                        |
| 83   | Get all networks - 401 Unauthorized (Admin)             | Auth Middleware             | API   | BB / Auth Testing (invalid/expired token)                      |
| 84   | Update a network - name, description (Admin)            | Network DTO                 | API   | BB / EQ Partitioning, Role-based Access (Admin can update)     |
| 85   | Update a network - name, description (Operator)         | Network DTO                 | API   | BB / EQ Partitioning, Role-based Access (Operator can update)  |
| 86   | Update a network - name, description (Viewer)           | Authorization              | API   | BB / Role-based Access (Viewer forbidden - 403)                |
| 87   | Update a network - networkCode (Admin)                  | Network DTO                 | API   | BB / Unique constraints, Update primary key (code)             |
| 88   | Update a network - 400 Bad Request (Admin)              | Validation                 | API   | BB / Input validation (invalid types)                          |
| 89   | Update a network - 401 Unauthorized (Admin)             | Authorization              | API   | BB / Auth invalid token (401)                                  |
| 90   | Update a network - 404 Not Found (Admin)                | Data access                | API   | BB / Non-existing resource (404)                               |
| 91   | Update a network - 409 Conflict (Admin)                 | Data integrity             | API   | BB / Unique constraint violation (code already exists)         |
| 92   | Delete a network (Admin)                                | Network DTO                 | API   | BB / Role-based Access (Admin can delete)                      |
| 93   | Delete a network (Operator)                             | Network DTO                 | API   | BB / Role-based Access (Operator can delete)                   |
| 94   | Delete a network (Viewer)                               | Authorization              | API   | BB / Role-based Access (Viewer forbidden - 403)                |
| 95   | Delete a network - 401 Unauthorized (Admin)             | Authorization              | API   | BB / Auth invalid token (401)                                  |
| 96   | Delete a network - 404 Not Found (Admin)                | Data access                | API   | BB / Resource not found (already deleted or missing)           |
| 97   | Get measurements for a network - Admin                 | Measurements DTO            | API   | BB / EQ Partitioning, Role-based Access                        |
| 98   | Get measurements for a network - Operator              | Measurements DTO            | API   | BB / EQ Partitioning, Role-based Access                        |
| 99   | Get measurements for a network - Viewer                | Measurements DTO            | API   | BB / EQ Partitioning, Empty State Handling                     |
| 100  | Get measurements for a network - invalid input data    | Query Parameter Validation  | API   | BB / Boundary Testing, Input Validation                        |
| 101  | Get measurements for a network - Unauthorized          | Authorization Middleware    | API   | BB / EQ Partitioning (authorized vs unauthorized)             |
| 102  | Get measurements for a network - 404 Not Found         | Network Existence Check     | API   | BB / EQ Partitioning (valid vs invalid ID)                     |
| 103  | Get measurements for a network - Empty Network         | Measurements DTO (Empty)    | API   | BB / EQ Partitioning, Empty State Handling                     |
| 104  | Get stats for network - Admin                           | Stats DTO                  | API   | BB / EQ Partitioning, Role-based Access                        |
| 105  | Get stats for network - Operator                        | Stats DTO                  | API   | BB / EQ Partitioning, Role-based Access                        |
| 106  | Get stats for network - Viewer                          | Stats DTO                  | API   | BB / EQ Partitioning, Role-based Access                        |
| 107  | Get stats for network - invalid input data (startDate) | Query Parameter            | API   | BB / Boundary Testing, Input Format Validation                 |
| 108  | Get stats for network - invalid input data (endDate)   | Query Parameter            | API   | BB / Boundary Testing, Input Format Validation                 |
| 109  | Get stats for network - Unauthorized (no token)        | Auth Middleware            | API   | BB / EQ Partitioning (authorized vs unauthorized)             |
| 110  | Get stats for network - Unauthorized (invalid token)   | Auth Middleware            | API   | BB / EQ Partitioning (valid vs invalid token)                 |
| 111  | Get stats for network - 404 Not Found                   | Network Existence          | API   | BB / EQ Partitioning (existing vs non-existing ID)            |
| 112  | Get stats for network - empty network (no measurements) | Stats DTO (Empty)          | API   | BB / EQ Partitioning, Empty State Handling                     |
| 113  | Get outlier measurements - Admin                        | Measurement DTO            | API   | BB / EQ Partitioning, Role-based Access                        |
| 114  | Get outlier measurements - Operator                     | Measurement DTO            | API   | BB / EQ Partitioning, Role-based Access                        |
| 115  | Get outlier measurements - Viewer                       | Measurement DTO            | API   | BB / EQ Partitioning, Role-based Access                        |
| 116  | Get outlier measurements - invalid input data (startDate) | Query Parameter          | API   | BB / Boundary Testing, Input Format Validation                 |
| 117  | Get outlier measurements - Unauthorized (no token)     | Auth Middleware            | API   | BB / EQ Partitioning (authorized vs unauthorized)             |
| 118  | Get outlier measurements - Unauthorized (invalid token) | Auth Middleware           | API   | BB / EQ Partitioning (valid vs invalid token)                 |
| 119  | Get outlier measurements - 404 Not Found                | Network Existence          | API   | BB / EQ Partitioning (existing vs non-existing ID)            |
| 120  | Get outlier measurements - empty network                | Measurement DTO (Empty)    | API   | BB / EQ Partitioning, Empty State Handling                     |
| 121  | Store measurement - Admin                               | Measurement DTO            | API   | BB / EQ Partitioning, Role-based Access                        |
| 122  | Store measurement - Operator                            | Measurement DTO            | API   | BB / EQ Partitioning, Role-based Access                        |
| 123  | Store measurement - Viewer (forbidden)                 | Auth Middleware            | API   | BB / EQ Partitioning, Role-based Access                        |
| 124  | Store measurement - Unauthorized (no token)            | Auth Middleware            | API   | BB / EQ Partitioning (authorized vs unauthorized)             |
| 125  | Store measurement - Invalid input data                 | Request Payload            | API   | BB / Boundary Testing, Input Format Validation                 |
| 126  | Store measurement - Not found (invalid network)        | Network Existence          | API   | BB / EQ Partitioning (existing vs non-existing ID)            |
| 127  | Store measurement - Not found (invalid gateway)        | Gateway Existence          | API   | BB / EQ Partitioning (existing vs non-existing ID)            |
| 128  | Store measurement - Not found (invalid sensor)         | Sensor Existence           | API   | BB / EQ Partitioning (existing vs non-existing ID)            |
| 129  | Get measurements for a sensor - Admin                   | Measurements DTO           | API   | BB / EQ Partitioning, Role-based Access                        |
| 130  | Get measurements for a sensor - Operator                | Measurements DTO           | API   | BB / EQ Partitioning, Role-based Access                        |
| 131  | Get measurements for a sensor - Viewer                  | Measurements DTO           | API   | BB / EQ Partitioning, Role-based Access                        |
| 132  | Get measurements - invalid startDate format             | Query Parameter            | API   | BB / Boundary Testing, Input Format Validation                 |
| 133  | Get measurements - unauthorized (no token)              | Auth Middleware            | API   | BB / EQ Partitioning (authorized vs unauthorized)             |
| 134  | Get measurements - unauthorized (invalid token)         | Auth Middleware            | API   | BB / EQ Partitioning (valid vs invalid token)                 |
| 135  | Get measurements - 404 sensor/gateway/network not found | Entity Existence           | API   | BB / EQ Partitioning (existing vs non-existing ID)            |
| 136  | Get measurements - empty sensor (no measurements)       | Measurements DTO (Empty)   | API   | BB / EQ Partitioning, Empty State Handling                     |
| 137  | Get stats for sensor - Admin                             | Stats DTO                  | API   | BB / EQ Partitioning, Role-based Access                        |
| 138  | Get stats for sensor - Operator                          | Stats DTO                  | API   | BB / EQ Partitioning, Role-based Access                        |
| 139  | Get stats for sensor - Viewer                            | Stats DTO                  | API   | BB / EQ Partitioning, Role-based Access                        |
| 140  | Get stats for sensor - invalid startDate                | Query Parameter            | API   | BB / Boundary Testing, Input Format Validation                 |
| 141  | Get stats for sensor - invalid endDate                  | Query Parameter            | API   | BB / Boundary Testing, Input Format Validation                 |
| 142  | Get stats for sensor - Unauthorized (no token)          | Auth Middleware            | API   | BB / EQ Partitioning (authorized vs unauthorized)             |
| 143  | Get stats for sensor - Unauthorized (bad token)         | Auth Middleware            | API   | BB / EQ Partitioning (valid vs invalid token)                 |
| 144  | Get stats for sensor - Not Found                         | Entity Existence           | API   | BB / EQ Partitioning (existing vs non-existing ID)            |
| 145  | Get stats for sensor - empty sensor (no measurements)   | Stats DTO (Empty)          | API   | BB / EQ Partitioning, Empty State Handling                     |
| 146  | Get outliers for sensor - Admin                          | Measurements DTO           | API   | BB / EQ Partitioning, Role-based Access                        |
| 147  | Get outliers for sensor - Operator                       | Measurements DTO           | API   | BB / EQ Partitioning, Role-based Access                        |
| 148  | Get outliers for sensor - Viewer                         | Measurements DTO           | API   | BB / EQ Partitioning, Role-based Access                        |
| 149  | Get outliers - invalid startDate                         | Query Parameter            | API   | BB / Input Validation, Boundary Testing                        |
| 150  | Get outliers - invalid endDate                           | Query Parameter            | API   | BB / Input Validation, Boundary Testing                        |
| 151  | Get outliers - Unauthorized (no token)                  | Auth Middleware            | API   | BB / EQ Partitioning (authorized vs unauthorized)             |
| 152  | Get outliers - Unauthorized (invalid token)             | Auth Middleware            | API   | BB / EQ Partitioning (valid vs invalid token)                 |
| 153  | Get outliers - Not Found                                 | Entity Existence           | API   | BB / EQ Partitioning (existing vs non-existing)               |
| 154  | Get outliers - sensor with no outliers                   | Measurements DTO (empty)   | API   | BB / EQ Partitioning, Empty State Handling                     |
| 155  | get measurements for network - empty network               | Measurements DTO (empty array) | API | BB / EQ Partitioning, Empty State Handling                     |
| 156  | get measurements for network - not empty network           | Measurements DTO (array)     | API   | BB / EQ Partitioning                                           |
| 157  | get measurements for network - specify sensorMacs          | Measurements DTO (filtered array) | API | BB / EQ Partitioning, Data Validation (stats calc)           |
| 158  | get measurements for network - empty query param sensorMacs| Query Parameter             | API   | BB / Input Validation, Boundary Testing                        |


## Unit - Repositories - Mock

|ID | Test case name | Object(s) tested | Test level | Technique used |
|---| :------------: | :--------------: | :--------: | :------------: |
| 1 | Create network                           | NetworkRepository / DAO | Unit       | WB / Statement Coverage, BB / EQ Partitioning |
| 2 | Create network with existing networkCode | NetworkRepository / DAO | Unit       | BB / EQ Partitioning (conflict detection)     |
| 3 | Get network by networkCode               | NetworkRepository / DAO | Unit       | WB / Statement Coverage                       |
| 4 | Get network by networkCode: not found   | NetworkRepository / DAO | Unit       | BB / EQ Partitioning (not found path)         |
| 5 | Get all networks                         | NetworkRepository / DAO | Unit       | BB / EQ Partitioning (non-empty path), WB / Statement Coverage      |
| 6 | Get all networks - empty list            | NetworkRepository / DAO | Unit       | BB / Empty State Handling |
| 7 | Update network                           | NetworkRepository / DAO | Unit       | WB / Statement Coverage    |
| 8 | Update network: not found               | NetworkRepository / DAO | Unit       | BB / EQ Partitioning (not found path)         |
| 9 | Update network: conflict error          | NetworkRepository / DAO | Unit       | BB / EQ Partitioning (conflict path)          |
| 10 | Delete network                           | NetworkRepository / DAO | Unit       | WB / Statement Coverage        |
| 11 | Delete network; not found               | NetworkRepository / DAO | Unit       | BB / EQ Partitioning (not found path)         |
| 12 | Create gateway                                            | GatewayRepository / DAO | Unit       | WB / Statement Coverage, BB / EQ Partitioning    |
| 13 | Create gateway with existing gatewayMac - ConflictError thrown                  | GatewayRepository / DAO | Unit       | BB / EQ Partitioning (conflict detection)        |
| 14 | Create gateway without existing networkCode - NotFoundError thrown            | GatewayRepository / DAO | Unit       | BB / EQ Partitioning (not found path)            |
| 15 | Get all gateways                                         | GatewayRepository / DAO | Unit       | WB / Statement Coverage, BB / EQ Partitioning    |
| 16 | Get all gateways - without loading network                | GatewayRepository / DAO | Unit       | BB / EQ Partitioning (optional relation loading) |
| 17 | Get all gateways: empty list                             | GatewayRepository / DAO | Unit       | BB / Empty State Handling                        |
| 18 | Get all gateways by networkCode                           | GatewayRepository / DAO | Unit       | WB / Statement Coverage, BB / EQ Partitioning    |
| 19 | Get all gateways by networkCode - without loading network| GatewayRepository / DAO | Unit       | BB / EQ Partitioning (optional relation loading) |
| 20 | Get all gateways by networkCode: empty list                         | GatewayRepository / DAO | Unit       | BB / Empty State Handling                        |
| 21 | Get all gateways by networkCode: empty list  - without loading network                        | GatewayRepository / DAO | Unit       | BB / Empty State Handling                        |
| 22 | Get all gateways by non-existing networkCode - NotFoundError thrown           | GatewayRepository / DAO | Unit       | BB / EQ Partitioning (not found path)            |
| 23 | Get gateway by networkCode and gatewayMac                            | GatewayRepository / DAO | Unit       | WB / Statement Coverage, BB / EQ Partitioning    |
| 24 | Get gateway by networkCode and gatewayMac - without loading network  | GatewayRepository / DAO | Unit       | BB / EQ Partitioning (optional relation loading) |
| 25 | Get gateway by networkCode and gatewayMac- uses default loadNetwork=false| GatewayRepository / DAO | Unit       | WB / Statement Coverage                         |
| 26 | Get gateway by non-existing network code and existing gateway mac - NotFoundError thrown | GatewayRepository / DAO | Unit       | BB / EQ Partitioning (not found path)            |
| 27 | Get gateway by non-existing network code and existing gateway mac - NotFoundError thrown  - without loading network | GatewayRepository / DAO | Unit       | BB / EQ Partitioning (not found path)            |
| 28 | Get gateway by existing networkCode but non-existing gatewayMac - NotFoundError thrown  | GatewayRepository / DAO | Unit       | BB / EQ Partitioning (not found path)            |
| 29 | Get gateway by existing networkCode but non-existing gatewayMac - NotFoundError thrown  - without loading network | GatewayRepository / DAO | Unit       | BB / EQ Partitioning (not found path)            |
| 30 | Update gateway                                                       | GatewayRepository / DAO | Unit       | WB / Statement Coverage, BB / EQ Partitioning    |
| 31 | Update gateway: conflict error                                      | GatewayRepository / DAO | Unit       | BB / EQ Partitioning (conflict detection)        |
| 32 | Update gateway - no gateway found to update, NotFoundError thrown                    | GatewayRepository / DAO | Unit       | BB / EQ Partitioning (not found path)            |
| 33 | Delete gateway                                                       | GatewayRepository / DAO | Unit       | WB / Statement Coverage                          |
| 34 | Delete gateway: not found                                           | GatewayRepository / DAO | Unit       | BB / EQ Partitioning (not found path)            |
| 35 | Create sensor                                                     | SensorRepository / DAO | Unit       | WB / Statement Coverage, BB / EQ Partitioning                             |
| 36 | Create sensor with existing sensorMac - ConflictError thrown      | SensorRepository / DAO | Unit       | BB / EQ Partitioning (conflict detection)                                 |
| 37 | Create sensor without existing networkCode - NotFoundError thrown | SensorRepository / DAO | Unit       | BB / EQ Partitioning (not found path)                                     |
| 38 | Create sensor without existing gatewayMac - NotFoundError thrown  | SensorRepository / DAO | Unit       | BB / EQ Partitioning (not found path)                                     |
| 39 | Get all sensors                                                   | SensorRepository / DAO | Unit       | WB / Statement Coverage, BB / EQ Partitioning                             |
| 40 | Get all sensors - without loading  gateway                         | SensorRepository / DAO | Unit       | BB / EQ Partitioning (optional relation loading) |
| 41 | Get all sensors: empty list | SensorRepository / DAO | Unit | BB / Empty State Handling |            
| 42 | Get sensors by networkCode and gatewayMac | SensorRepository / DAO | Unit | WB / Statement Coverage, BB / EQ Partitioning |
| 43 | Get sensors by network code and gateway mac - uses default loadGateway=false  | SensorRepository / DAO | Unit | WB / Statement Coverage                         |
| 44 | Get sensors by non-existing network code and existing gateway mac - NotFoundError thrown| SensorRepository / DAO | Unit | BB / EQ Partitioning (not found path)            |
| 45 | Get sensors by existing network code but non-existing gateway mac - NotFoundError thrown| SensorRepository / DAO | Unit | BB / EQ Partitioning (not found path)            |
| 46 | Get sensors by network code and gateway mac: empty list | SensorRepository / DAO | Unit | BB / Empty State Handling |    
| 47 | Get sensor by network code and gateway mac and sensor mac | SensorRepository / DAO | Unit | WB / Statement Coverage, BB / EQ Partitioning | 
| 48 | Get sensor by network code and gateway mac and sensor mac - uses default loadGateway=false| SensorRepository / DAO | Unit | WB / Statement Coverage                    |
| 49 | Get sensor by non-existing network code and existing gateway mac and sensor mac - NotFoundError thrown| SensorRepository / DAO | Unit | BB / EQ Partitioning (not found path)            |
| 50 | Get sensor by existing network code and non-existing gateway mac and existing sensor mac - NotFoundError thrown| SensorRepository / DAO | Unit | BB / EQ Partitioning (not found path)            |
| 51 | Get sensor by existing network code and existing gateway mac and non-existing sensor mac - NotFoundError thrown| SensorRepository / DAO | Unit | BB / EQ Partitioning (not found path)            |
| 52 | Update sensor | SensorRepository / DAO | Unit | WB / Statement Coverage, BB / EQ Partitioning |
| 53 | Update sensor - ConflictError thrown      | SensorRepository / DAO | Unit       | BB / EQ Partitioning (conflict detection)                                 |
| 54 | Update sensor - no sensor found to update, NotFoundError thrown | SensorRepository / DAO | Unit | BB / EQ Partitioning (not found path) |
| 55 | Update sensor - no gateway found to update, NotFoundError thrown | SensorRepository / DAO | Unit | BB / EQ Partitioning (not found path) |
| 56 | Delete sensor | SensorRepository / DAO | Unit | WB / Statement Coverage, BB / EQ Partitioning |
| 57 | Delete sensor: not found | SensorRepository / DAO | Unit | BB / EQ Partitioning (not found path) |
| 58 | Delete sensor: gateway not found | SensorRepository / DAO | Unit | BB / EQ Partitioning (not found path) |
| 59 | Create measurement                            | MeasurementRepository / DAO  | Unit       | WB / Statement Coverage, BB / EQ Partitioning |
| 60 | Create measurement: sensor not found - NotFoundError thrown                                                     | MeasurementRepository / DAO  | Unit       | BB / EQ Partitioning (not found path)         |
| 61 | Create measurement: incorrect gatewayMac - NotFoundError thrown                                                 | MeasurementRepository / DAO  | Unit       | BB / EQ Partitioning (not found path)         |
| 62 | Create measurement: incorrect networkCode - NotFoundError thrown                                                | MeasurementRepository / DAO  | Unit       | BB / EQ Partitioning (not found path)         |
| 63 | getMeasurementsBySensor without starDate or endDate                                                             | MeasurementRepository / DAO  | Unit       | WB / Statement Coverage, BB / EQ Partitioning |
| 64 | getMeasurementsBySensor with startDate and endDate                                                              | MeasurementRepository / DAO  | Unit       | WB / Statement Coverage, BB / EQ Partitioning |
| 65 | getMeasurementsBySensor with startDate and endDate that return no data                                          | MeasurementRepository / DAO  | Unit       | WB / Statement Coverage, BB / EQ Partitioning |
| 66 | getMeasurementsBySensor - test just one date (startDate only and endDate only)                   | MeasurementRepository / DAO | Unit      | WB / Statement Coverage, BB / EQ Partitioning |
| 67 | getMeasurementsByNetworkAndSensors without optional fields                                       | MeasurementRepository / DAO | Unit      | WB / Statement Coverage, BB / EQ Partitioning |
| 68 | getMeasurementsByNetworkAndSensors with all optional fields | MeasurementRepository / DAO | Unit      | WB / Statement Coverage, BB / EQ Partitioning |
| 69 | getMeasurementsByNetworkAndSensors: wrong networkCode - throws EntityNotFoundError                     | MeasurementRepository / DAO | Unit      |  BB / EQ Partitioning (not found)       |
| 70 | getMeasurementsByNetworkAndSensors: wrong sensorMac - throws  EntityNotFoundError                     | MeasurementRepository / DAO | Unit      |  BB / EQ Partitioning (not found)       |
| 71 | getMeasurementsByNetworkAndSensors: tests dates                      | MeasurementRepository / DAO | Unit      | WB / Statement Coverage, BB / EQ Partitioning |
| 72 | getMeasurementsByNetworkAndSensors - just one date             | MeasurementRepository / DAO | Unit      | WB / Statement Coverage, BB / EQ Partitioning |
| 73  | Get all users                                           | UserRepository / DAO    | Unit       | WB / Statement Coverage, BB / EQ Partitioning                  |
| 74  | Create user                                             | UserRepository / DAO    | Unit       | WB / Statement Coverage, BB / EQ Partitioning                  |
| 75  | Create user: conflict  | UserRepository / DAO    | Unit       | BB / EQ Partitioning (conflict detection)                      |
| 76  | Find user by username                                   | UserRepository / DAO    | Unit       | WB / Statement Coverage, BB / EQ Partitioning                  |
| 77  | Find user by username: not found - NotFoundError thrown | UserRepository / DAO    | Unit       | BB / EQ Partitioning (not found path)                          |
| 78  | Delete user                                             | UserRepository / DAO    | Unit       | WB / Statement Coverage, BB / EQ Partitioning                  |



## Unit - Repositories - DB

|ID | Test case name | Object(s) tested | Test level | Technique used |
|---| :------------: | :--------------: | :--------: | :------------: |
| 1  | Create network                                                  | NetworkRepository                    | Unit       | WB / Statement Coverage                   |
| 2  | Create network with existing networkCode - ConflictError thrown | NetworkRepository                    | Unit       | BB / EQ Partitioning (conflict detection)                      |
| 3  | Create a network - test nullable fields                         | NetworkRepository                    | Unit       | WB / Statement Coverage                   |
| 4  | Get network by networkCode                                      | NetworkRepository                    | Unit       | WB / Statement Coverage                   |
| 5  | Get network by networkCode: not found                           | NetworkRepository                    | Unit       | BB / EQ Partitioning (not found)       |
| 6  | Get all networks                                                | NetworkRepository                    | Unit       | WB / Statement Coverage                   |
| 7  | Get all networks: empty list                                    | NetworkRepository                    | Unit       | BB / Empty State Handling |    
| 8  | Update network                                                  | NetworkRepository                    | Unit       | WB / Statement Coverage                   |
| 9  | Update network: not found                                       | NetworkRepository                    | Unit       | BB / EQ Partitioning (not found)       |
| 10 | Update network: conflict                                        | NetworkRepository                    | Unit       | BB / EQ Partitioning (conflict detection)                      |
| 11 | Update network: update gateways networkCode on cascade          | NetworkRepository, GatewayRepository | Unit       | WB / Statement Coverage, Integration Test |
| 12 | Delete network                                                  | NetworkRepository                    | Unit       | WB / Statement Coverage                   |
| 13 | Delete network: not found                                       | NetworkRepository                    | Unit       | BB / EQ Partitioning (not found)       |
| 14 | Delete network: delete gateways on cascade                      | NetworkRepository, GatewayRepository | Unit       | WB / Statement Coverage, Integration Test |
| 15 | Create a  gateway                                                      | GatewayRepository | Unit       | WB / Statement Coverage                   |
| 16 | Create a gateway - test nullable fields                               | GatewayRepository | Unit       | WB / Statement Coverage                   |
| 17 | Create a gateway - conflict error                                     | GatewayRepository | Unit       | BB / EQ Partitioning (conflict detection) |
| 18 | Create gateway - not found error                                    | GatewayRepository | Unit       | BB / EQ Partitioning (not found)          |
| 19 | Get all gateways by networkCode                                     | GatewayRepository | Unit       | WB / Statement Coverage                   |
| 20 | Get all gateways by networkCode - not found error                   | GatewayRepository | Unit       | BB / EQ Partitioning (not found)          |
| 21 | Get all gateways by networkCode - empty array                       | GatewayRepository | Unit       | BB / Empty State Handling                 |
| 22 | Get all gateways of all networks                                    | GatewayRepository | Unit       | WB / Statement Coverage                   |
| 23 | Get all gateways of all networks - empty array                      | GatewayRepository | Unit       | BB / Empty State Handling                 |
| 24 | Get gateway by networkCode and gatewayMac                           | GatewayRepository | Unit       | WB / Statement Coverage                   |
| 25 | Get gateway by networkCode and gatewayMac - not found error (non existing gatewayMac) | GatewayRepository | Unit       | BB / EQ Partitioning (not found)          |
| 26 | Get gateway by networkCode and gatewayMac - not found error (non existing networkCode) | GatewayRepository | Unit       | BB / EQ Partitioning (not found)          |
| 27 | Update gateway                                                      | GatewayRepository | Unit       | WB / Statement Coverage                   |
| 28 | Update gateway - conflict error                             | GatewayRepository                   | Unit       | BB / EQ Partitioning (conflict detection) |
| 29 | Update gateway - not found error (non existing networkCode) | GatewayRepository                   | Unit       | BB / EQ Partitioning (not found)          |
| 30 | Update gateway - not found error (non existing gatewayMac)  | GatewayRepository                   | Unit       | BB / EQ Partitioning (not found)          |
| 31 | Update gateway - not found error (both network and gateway exist, but network has not the specified gateway)  | GatewayRepository                   | Unit       | BB / EQ Partitioning (not found)          |
| 32 | Update gateway - update sensors gatewayMac on cascade       | GatewayRepository, SensorRepository | Unit       | WB / Statement Coverage, Integration Test |
| 33 | Delete gateway                                              | GatewayRepository                   | Unit       | WB / Statement Coverage                   |
| 34 | Delete gateway - not found error (non existing networkCode) | GatewayRepository                   | Unit       | BB / EQ Partitioning (not found)          |
| 35 | Delete gateway - not found error (non existing gatewayMac)  | GatewayRepository                   | Unit       | BB / EQ Partitioning (not found)          |
| 36 | Delete gateway - delete sensors on cascade                  | GatewayRepository, SensorRepository | Unit       | WB / Statement Coverage, Integration Test |
| 37  | Create a sensor                                                    | SensorRepository                   | Unit       | WB / Statement Coverage                         |
| 38  | Create a sensor - test nullable fields                            | SensorRepository                   | Unit       | WB / Statement Coverage                         |
| 39  | Create a sensor - conflict error                                  | SensorRepository                   | Unit       | BB / EQ Partitioning (conflict detection)      |
| 40  | Create a sensor - not found error (gateway not found)     | SensorRepository                   | Unit       | BB / EQ Partitioning (not found)                |
| 41  | Create a sensor - not found error (network not found)     | SensorRepository                   | Unit       | BB / EQ Partitioning (not found)                |
| 42  | Get SensorByNetworkCodeGatewayMacSensorMac                                 | SensorRepository                   | Unit       | WB / Statement Coverage                         |
| 43  | Get SensorByNetworkCodeGatewayMacSensorMac - not found error (sensorMac not found)                      | SensorRepository                   | Unit       | BB / EQ Partitioning (not found)                |
| 44  | Get SensorByNetworkCodeGatewayMacSensorMac - not found error (gatewayMac not found)                      | SensorRepository                   | Unit       | BB / EQ Partitioning (not found)                |
| 45  | Get SensorByNetworkCodeGatewayMacSensorMac - not found error (networkCode not found)                      | SensorRepository                   | Unit       | BB / EQ Partitioning (not found)                |
| 46  | Get all sensors by networkCode and gatewayMac                    | SensorRepository                   | Unit       | WB / Statement Coverage                         |
| 47  | Get all sensors by networkCode and gatewayMac - not found error (gatewayMac not found)                 | SensorRepository                   | Unit       | BB / EQ Partitioning (not found)                |
| 48  | Get all sensors by networkCode and gatewayMac - not found error (networkCode not found)                 | SensorRepository                   | Unit       | BB / EQ Partitioning (not found)                |
| 47  | Get all sensor              | SensorRepository                   | Unit       | WB / Statement Coverage                         |
| 48  | Get all sensors - empty list      | SensorRepository | Unit       | BB / Empty State Handling                 |
| 49  | Update sensor                                                  | SensorRepository                   | Unit       | WB / Statement Coverage                         |
| 50  | Update sensor - conflict error                                 | SensorRepository                   | Unit       | BB / EQ Partitioning (conflict detection)      |
| 51  | Update sensor - not found error (sensorMac not found)             | SensorRepository                   | Unit       | BB / EQ Partitioning (not found)                |
| 52  | Update sensor - not found error (gatewayMac not found)             | SensorRepository                   | Unit       | BB / EQ Partitioning (not found)                |
| 53  | Update sensor - not found error (networkCode not found)             | SensorRepository                   | Unit       | BB / EQ Partitioning (not found)                |
| 54 | Update sensor - everything found but sensor doesn't belong to gateway  | SensorRepository                   | Unit       | BB / EQ Partitioning (ownership mismatch)                |
| 55 | Update sensor - everything found but gateway doesn't belong to network  | SensorRepository                   | Unit       | BB / EQ Partitioning (ownership mismatch)                |
| 56  | Delete sensor                                                  | SensorRepository                   | Unit       | WB / Statement Coverage                         |
| 57  | Delete sensor - not found error (sensorMac not found)               | SensorRepository                   | Unit       | BB / EQ Partitioning (not found)                |
| 58  | Delete sensor - not found error (gatewayMac not found)               | SensorRepository                   | Unit       | BB / EQ Partitioning (not found)                |
| 59  | Delete sensor - not found error (networkCode not found)               | SensorRepository                   | Unit       | BB / EQ Partitioning (not found)                |
| 60 | Delete sensor - everything found but sensor doesn't belong to gateway  | SensorRepository                   | Unit       | BB / EQ Partitioning (ownership mismatch)                |
| 61 | Delete sensor - everything found but sensor doesn't belong to network  | SensorRepository                   | Unit       | BB / EQ Partitioning (ownership mismatch)                |
| 62 | Create measurement  | MeasurementRepository                   | Unit       | WB / Statement Coverage                         |
| 63 | Create measurement: not found (non-existing sensor) | MeasurementRepository                   | Unit       |  BB / EQ Partitioning (not found)            |
| 64 | Create measurement: not found (non-existing gateway) | MeasurementRepository                   | Unit       |  BB / EQ Partitioning (not found)            |
| 65 | Create measurement: not found (non-existing network) | MeasurementRepository                   | Unit       |  BB / EQ Partitioning (not found)            |
| 66 | getMeasurementsByNetworkAndSensors: filter by sensorMacs | MeasurementRepository                   | Unit       |  WB / Statement Coverage                         |
| 67 | getMeasurementsByNetworkAndSensors: filter by startDate and endDate | MeasurementRepository                   | Unit       |  WB / Statement Coverage                         |
| 68 | getMeasurementsByNetworkAndSensors: empty result with filters | MeasurementRepository                   | Unit       |  BB / Empty State Handling                 |
| 69 | Get measurements by network and sensors - not found | MeasurementRepository                   | Unit       |  BB / EQ Partitioning (not found)            |
| 70 | getMeasurementsByNetworkAndSensors: no sensorMacs parameter returns all sensors' measurements | MeasurementRepository                   | Unit       |  BB / EQ Partitioning (Optional Parameter Handling)            |
| 71 | Get measurements by sensor - not found | MeasurementRepository                   | Unit       |  BB / EQ Partitioning (not found)            |
| 72 | getMeasurementsBySensor: filters by date range | MeasurementRepository                   | Unit       |  WB / Statement Coverage                         |
| 73 | getMeasurementsBySensor: throws if no measurements found | MeasurementRepository                   | Unit       |  BB / EQ Partitioning (not found)            |
| 74 | Create user - should create a new user successfully and return the created user                          | UserRepository   | Unit       | WB / Statement Coverage                   |
| 75 | Create user - should throw ConflictError if a user with the same username already exists | UserRepository   | Unit       | BB / EQ Partitioning (conflict detection) |
| 76 | getUserByUsername -  should return the user if found                  | UserRepository   | Unit       | WB / Statement Coverage                   |
| 77 | getUserByUsername - should throw NotFoundError if the user does not exist | UserRepository   | Unit       | BB / EQ Partitioning (not found)          |
| 78 | getAllUsers - should return an empty array when no users exist           | UserRepository   | Unit       | BB / Empty State Handling                 |
| 79 | getAllUsers - should return all users when users exist       | UserRepository   | Unit       | WB / Statement Coverage                   |
| 80 | deleteUser - should delete an existing user successfully              | UserRepository   | Unit       | WB / Statement Coverage                   |
| 81 | deleteUser - should throw NotFoundError when trying to delete a user that does not exist       | UserRepository   | Unit       | BB / EQ Partitioning (not found)          |




## Unit - Services
| ID | Test Case Name                                                                     | Object(s) Tested | Test Level | Technique Used                         |
| -- | ---------------------------------------------------------------------------------- | ---------------- | ---------- | -------------------------------------- |
| 1  | generateToken - should generate a JWT token with correct parameters                                    | generateToken  | Unit       | WB / Statement Coverage                |
| 2  | processToken - should resolve if token is valid, user exists, and no roles are required                      | processToken   | Unit       | WB / Statement Coverage                |
| 3  | processToken - should resolve if token is valid, user exists, and user role is in allowedRoles                 | processToken  | Unit       | WB / Statement Coverage                |
| 4  | processToken, with allowedRoles not specified, test if assigned [] by the function                  |  processToken    | Unit       | WB / Statement Coverage                |
| 5  | processToken - should throw InsufficientRightsError if user role is not in allowedRoles              |  processToken    | Unit       | BB / EQ Partitioning (role mismatch)   |
| 6  | processToken - should throw UnauthorizedError if authHeader is missing                              |  processToken    | Unit       | BB / EQ Partitioning (missing input)   |
| 7  | processToken - should throw UnauthorizedError if authHeader is malformed (not Bearer)          |  processToken    | Unit       | BB / EQ Partitioning (malformed input) |
| 8  | processToken - should throw UnauthorizedError if jwt.verify throws an error (e.g., invalid/expired token)|  processToken    | Unit       | BB / EQ Partitioning (token invalid)   |
| 9  | processToken - should throw UnauthorizedError with specific message if userRepo.getUserByUsername throws (e.g., user not found)                        |  processToken    | Unit       | BB / EQ Partitioning (user not found)  |
| 10 | processToken - should throw UnauthorizedError if jwt.verify returns payload without username               |  processToken    | Unit       | BB / EQ Partitioning (invalid payload) |
| 11 | should handle a standard Error object and return a default ErrorDTO                                   |  createAppError  | Unit       | WB / Statement Coverage                 |
| 12 | should handle an AppError instance and use its properties                                   |  createAppError  | Unit       | WB / Statement Coverage                 |
| 13 | should handle a duck-typed error object with status and message                     |  createAppError  | Unit       | WB / Statement Coverage                 |
| 14 | should use default 'Internal Server Error' if err.message is missing for non-AppError |  createAppError  | Unit       | BB / EQ Partitioning (missing property) |
| 15 | should use 'No stacktrace available' if err.stack is missing    |  createAppError  | Unit       | BB / EQ Partitioning (missing property) |
| 16 | should handle plain string input for err                            |  createAppError  | Unit       | BB / EQ Partitioning (non-object input) |
| 17 | should handle an object with status but not an AppError instance (and potentially missing name) |  createAppError  | Unit       | BB / EQ Partitioning (missing property) |


## Unit 
| ID | Test Case Name                                                                     | Object(s) Tested | Test Level | Technique Used                         |
| -- | ---------------------------------------------------------------------------------- | ---------------- | ---------- | -------------------------------------- |
| 1 | should call next() without arguments if processToken resolves successfully                               |  authenticateUser  | Unit       | WB / Statement Coverage                 |
| 2 | should call next() with error if processToken throws UnauthorizedError               |  authenticateUser  | Unit       | BB / EQ Partitioning (invalid input)    |
| 3 | should call next() with error if processToken throws InsufficientRightsError |  authenticateUser  | Unit       | BB / EQ Partitioning (role mismatch)    |
| 4 | should call next() with error if processToken throws a generic error                                |  authenticateUser  | Unit       | BB / EQ Partitioning (generic error)    |
| 5 | should call processToken with an empty array for allowedRoles if none are provided to authenticateUser             |  authenticateUser  | Unit       | WB / Statement Coverage                 |
| 6 | should call processToken with specific multiple allowedRoles |  authenticateUser  | Unit       | WB / Statement Coverage                 |
| 7 | should call next() with UnauthorizedError if authorization header is missing     |  authenticateUser  | Unit       | BB / EQ Partitioning (missing header)   |
| 8 | should call next() with UnauthorizedError if authorization header is not a Bearer token (malformed)     |  authenticateUser  | Unit       | BB / EQ Partitioning (malformed header) |
| 9   | should return the item if found                                                                      | findOrThrowNotFound      | Unit       | WB / Condition Coverage                      |
| 10  | should throw NotFoundError if item is not found                                                      | findOrThrowNotFound      | Unit       | BB / EQ Partitioning (not found)              |
| 11  | should work with an empty array                                                                      | findOrThrowNotFound      | Unit       | BB / Boundary Value Analysis (empty array)   |
| 12  | should return the entity if it exists                                                                | throwIfNotFound          | Unit       | WB / Condition Coverage                      |
| 13  | should throw NotFoundError if entity is null                                                         | throwIfNotFound          | Unit       | BB / EQ Partitioning (null input)            |
| 14  | should throw NotFoundError if entity is undefined                                                    | throwIfNotFound          | Unit       | BB / EQ Partitioning (undefined input)       |
| 15  | should not throw if item is not found                                                                | throwConflictIfFound     | Unit       | WB / Condition Coverage                      |
| 16  | should throw ConflictError if item is found                                                          | throwConflictIfFound     | Unit       | BB / EQ Partitioning (conflicting input)     |
| 17  | should not throw for an empty array                                                                  | throwConflictIfFound     | Unit       | BB / Boundary Value Analysis (empty array)   |
| 18  | should parse a valid ISO date string to a Date object                                                | parseISODateParamToUTC   | Unit       | WB / Path Coverage                           |
| 19  | should parse a valid ISO date string (without Z) assuming UTC if no offset                           | parseISODateParamToUTC   | Unit       | BB / EQ Partitioning (implicit timezone)     |
| 20  | should handle URL encoded date strings                                                               | parseISODateParamToUTC   | Unit       | BB / EQ Partitioning (encoded input)         |
| 21  | should return undefined for an invalid date string                                                   | parseISODateParamToUTC   | Unit       | BB / EQ Partitioning (invalid format)        |
| 22  | should return undefined for non-string input                                                         | parseISODateParamToUTC   | Unit       | BB / EQ Partitioning (non-string input)      |
| 23  | should parse a comma-separated string into an array of strings, trimming whitespace                 | parseStringArrayParam    | Unit       | WB / Path Coverage                           |
| 24  | should return an empty array for an empty string                                                     | parseStringArrayParam    | Unit       | BB / Boundary Value Analysis (empty string)  |
| 25  | should return an empty array for a string with only commas and whitespace                            | parseStringArrayParam    | Unit       | BB / EQ Partitioning (empty values)          |
| 26  | should handle a single item string                                                                   | parseStringArrayParam    | Unit       | WB / Condition Coverage                      |
| 27  | should handle an array of strings, trimming and filtering empty strings                              | parseStringArrayParam    | Unit       | WB / Statement Coverage                      |
| 28  | should handle an array with non-string elements by converting them to empty strings then filtering  | parseStringArrayParam    | Unit       | BB / EQ Partitioning (mixed-type input)      |
| 29  | should return undefined if param is not a string or array                                            | parseStringArrayParam    | Unit       | BB / EQ Partitioning (invalid type)          |
| 30  | should return undefined if param is undefined                                                        | parseStringArrayParam    | Unit       | BB / EQ Partitioning (undefined input)       |
| 31  | should handle an empty array input                                                                   | parseStringArrayParam    | Unit       | BB / Boundary Value Analysis (empty array)   |

# Coverage

## Coverage of FR

<Report in the following table the coverage of functional requirements and scenarios(from official requirements) >

| Functional Requirement or scenario | Test(s) |
| :--------------------------------: | :-----: |
|                FR 1.1                 |         |
|                FR 2.1                 |  URM: 73, URDB: 78-79       |
|                FR 2.2                 |  URM: 74-75, URDB: 74-75      |
|                FR 2.3                 |  URM: 76-77, URDB: 76-77       |
|                FR 2.4                 |  URM: 78, URDB: 80-81       |
|                FR 3.1                 |   E2E: 80-83, URM: 5-6, URDB: 6-7      |
|                FR 3.2                 |   E2E: 67-72, URM: 1-2, URDB: 1-3      |
|                FR 3.3                 |    E2E: 64-66, 73-79, URM: 3-4, URDB: 4-5    |
|                FR 3.4                 |      E2E: 84-91, URM: 7-9, URDB: 8-11   |
|                FR 3.5                 |   E2E: 92-96, URM: 10-11, URDB: 12-14      |
|                FR 4.1                |  E2E: 42-47, URM: 18-22, URDB: 19-21       |
|                FR 4.2              |    E2E: 53-62, URM: 12-14, URDB: 15-18     |
|                FR 4.3             |     E2E: 48-52, URM: 23-29, URDB: 24-26    |
|                FR 4.4                |   E2E: 63, URM: 30-32, URDB: 27-32      |
|                FR 4.5             |  URM: 33-34, URDB: 33-36       |
|                FR 5.1                |   E2E: 1-8, URM: 42-46, URDB: 46-48      |
|                FR 5.2                |  E2E: 18-29, URM: 35-38, URDB: 37-41       |
|                FR 5.3                |   E2E: 9-17, URM: 47-51, URDB: 42-45      |
|                FR 5.4                |     E2E: 30-36, URM: 52-55, URDB: 50-55   |
|                FR 5.5                |   E2E: 37-41, URM: 56-58, URDB: 56-61     |
|                FR 6.1                |   E2E: 97-103, URM: 67-72, URDB: 66-70     |
|                FR 6.2                |    E2E: 104-112    |
|                FR 6.3                |    E2E: 113-120    |
|                FR 6.4                |    E2E: 121-128, URM: 59-62, URDB: 62-65    |
|                FR 6.5                |    E2E: 129-136, URM: 63-66, URDB: 71-73    |
|                FR 6.6                |    E2E: 137-145    |
|                FR 6.7                |    E2E: 146-158    |

- **End-to-end**: *E2E*
- **Unit - Repositories - Mock:** *URM*
- **Unit - Repositories - DB:** *URDB*

## Coverage white box

Report here the screenshot of coverage values obtained with jest-- coverage
![alt text](./assets/jest_whitebox.PNG)