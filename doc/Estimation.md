# Project Estimation

Date:

Version:

# Estimation approach

Consider the GeoControl project as described in the swagger, assume that you are going to develop the project INDEPENDENT of the deadlines of the course, and from scratch

# Estimate by size

###

|                                                                                                         | Estimate |
| ------------------------------------------------------------------------------------------------------- | -------- |
| NC = Estimated number of classes to be developed                                                        |   25*    |
| A = Estimated average size per class, in LOC                                                            |   80     |
| S = Estimated size of project, in LOC (= NC \* A)                                                       |   2000   |
| E = Estimated effort, in person hours (here use productivity 10 LOC per person hour)                    |   200    |
| C = Estimated cost, in euro (here use 1 person hour cost = 30 euro)                                     |   6000   |
| Estimated calendar time, in calendar weeks (Assume team of 4 people, 8 hours per day, 5 days per week ) |   200/160 = 1.25 weeks       |

*: approx. 10 for models/entities on the server side, 10 for API endpoints/testing, 5 for utils     
# Estimate by product decomposition

###

| component name       | Estimated effort (person hours) |
| -------------------- | ------------------------------- |
| requirement document |            40                     |
| design document      |            32                     |
| code                 |            200                     |
| unit tests           |            40*                     |
| api tests            |            20**                     |
| management documents |            20                     |
| **Total** | 352 |

*: estimated size of unit tests: 400 LOC, productivity 10 LOC per person hour <br>
**: estimated size of API tests: 200 LOC, productivity 10 LOC per person hour
# Estimate by activity decomposition

###

| Activity name | Estimated effort (person hours) |
| ------------- | ------------------------------- |
| **1. Requirements Planning**          |         |
| 1a. Business model definition         |         |
| 1b. Stakeholders analysis             |         |
| 1c. Context diagram and interface analysis |    |
| 1d. Personas and user stories         |         |
| 1e. Functional requirements (FR) definition     |     |
| 1f. Non-functional requirements (NFR) definition |    |
| 1g. Use cases and scenarios           |         |
| 1h. Class diagram                     |         |
| 1i. Glossary                          |         |
| 1g. Deployment Diagram|               |         |
| **2. Software Design**                |         |
| 2a. Software model         |         |
| 2b. Definition of endpoints and data flow |     |
| 2c. UI/UX and interface mockups       |        |
| **3. Code Implementation**           |         |
| 3a. Database ER schema and table creation |     |
| 3b. Backend implementation (DB side)  |         |
| 3c. Backend implementation (server side) |      |
| 3d. Integration between backend and frontend |  |
| **4. Unit & API Test Session**       |         |
| 4a. Unit tests for backend (DB side)  |         |
| 4b. API tests for backend (server: routes testing) |    |
| 4c. Unit tests for front-end components |       |
| 4d. Unit/API Test Session |     |
| **5. Final reviews and polishing** | |
| **6. Final Project Delivery**         |         |
| 6a. Packaging and deployment    |         |
| 6b. Final presentation/demo           |         |



#### Gannt Chart
![alt text](GeoControl_Gannt.png)


# Summary

Report here the results of the three estimation approaches. The estimates may differ. Discuss here the possible reasons for the difference

|                                    | Estimated effort | Estimated duration |
| ---------------------------------- | ---------------- | ------------------ |
| estimate by size                   |                  |
| estimate by product decomposition  |                  |
| estimate by activity decomposition |                  |
