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
| **1. Requirements Planning**          |    40     |
| 1a. Business model definition         |    4     |
| 1b. Stakeholders analysis             |     4    |
| 1c. Context diagram and interface analysis |  2  |
| 1d. Personas and user stories         |    3     |
| 1e. Functional requirements (FR) definition |  8   |     |
| 1f. Non-functional requirements (NFR) definition |  8  |
| 1g. Use cases and scenarios           |    6     |
| 1h. Class diagram                     |    3     |
| 1i. Glossary                          |    1     |
| 1g. Deployment Diagram               |    1     |
| **2. Software Design**                |    32     |
| 2a. Software model                  |    12
| 2b. Definition of endpoints and data flow |  10   |
| 2c. UI/UX and interface mockups       |     10   |
| **3. Code Implementation**           |     200    |
| 3a. Database ER schema and table creation |  15   |
| 3b. Backend implementation (DB side)  |    60     |
| 3c. Backend implementation (server side) |  85    |
| 3d. Integration between backend and frontend | 40 |
| **4. Unit & API Test Session \***       |   60      |
| 4a. Unit tests for backend (DB side)  |  20       |
| 4b. API tests for backend (server: routes testing) | 15   |
| 4c. Unit tests for front-end components |   10    |
| 4d. Unit/API Test Session |  15   |
| **5. Final reviews and polishing** | 10 |
| **6. Final Project Delivery**         |    10     |
| 6a. Packaging and deployment    |   8      |
| 6b. Final presentation/demo           |    2     |

*: the division is: 
- Unit tests: 30 ph dev + 10 ph testing
- API tests: 15 ph dev + 5 ph testing, 


#### Gannt Chart
![alt text](GeoControl_Gannt.png)


# Summary

Report here the results of the three estimation approaches. The estimates may differ. Discuss here the possible reasons for the difference

|                                    | Estimated effort | Estimated duration |
| ---------------------------------- | ---------------- | ------------------ |
| estimate by size                   |                  |
| estimate by product decomposition  |                  |
| estimate by activity decomposition |                  |
