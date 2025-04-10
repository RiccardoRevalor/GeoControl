# Requirements Document - GeoControl

Date:

Version: V1 - description of Geocontrol as described in the swagger


# Contents

- [Requirements Document - GeoControl](#requirements-document---geocontrol)
- [Contents](#contents)
- [Informal description](#informal-description)
- [Business model](#business-model)
- [Stakeholders](#stakeholders)
- [Context Diagram and interfaces](#context-diagram-and-interfaces)
  - [Context Diagram](#context-diagram)
  - [Interfaces](#interfaces)
- [Stories and personas](#stories-and-personas)
- [Functional and non functional requirements](#functional-and-non-functional-requirements)
  - [Functional Requirements](#functional-requirements)
  - [Non Functional Requirements](#non-functional-requirements)
- [Use case diagram and use cases](#use-case-diagram-and-use-cases)
  - [Use case diagram](#use-case-diagram)
    - [Use case 1, UC1](#use-case-1-uc1)
      - [Scenario 1.1](#scenario-11)
      - [Scenario 1.2](#scenario-12)
      - [Scenario 1.x](#scenario-1x)
    - [Use case 2, UC2](#use-case-2-uc2)
    - [Use case x, UCx](#use-case-x-ucx)
- [Glossary](#glossary)
- [System Design](#system-design)
- [Deployment Diagram](#deployment-diagram)

# Informal description

GeoControl is a software system designed for monitoring physical and environmental variables in various contexts: from hydrogeological analyses of mountain areas to the surveillance of historical buildings, and even the control of internal parameters (such as temperature or lighting) in residential or working environments.

# Business Model
The Union of Mountain Communities of Piedmont region faced a pressing challenge in managing and monitoring environmental and physical variables across its territories. In response, the region issued a public tender to find a suitable solution. After a thorough selection process, GeoControl emerged as the winning project, offering a robust system capable of meeting the region’s needs.
The project was initially funded by the Union of Mountain Communities of Piedmont, which provided the necessary capital to cover the due diligence, exploratory analysis, development, and testing phases. Following the successful completion of these stages, a private company was established to continue the project’s development, commercialization, and expansion. Despite the transition to a private entity, the Union of Mountain Communities of Piedmont retained a minority stake in the company. This arrangement allowed the region to maintain a connection to the project while enabling broader business growth, more flexible management, and the potential for wider market reach.
The Business Model is essentialy structured as a **Software As A Service** (*SaaS*): the clients (which are divided into Public entities, such as other regions, regional/state offices, and Private Entities, like private companies operating in the hydrogeological, energy or forestry/lumber markets) are required to pay a monthly subscription to get full access to the API. The monthly subscription is waived for the Union of Mountain Communities of Piedmont being an early investor of the project.

# Stakeholders

| Stakeholder name | Description |
| :--------------: | :---------: |
| Union of Mountain Communities of Piedmont  |    Principal Commissioner of the project, it uses Geocontrol to manage the hydrogeological state of its territories         |
| Public entities (for ex. other regions, regional/state offices) | Other public entities which may use GeoControl to monitor and manage physical parameters in their areas of competence|
| Private entities (for ex. private companies operating in the hydrogeological, energy or forestry/lumber markets)  | Private companies which may use GeoControl to monitor and manage physical parameters in their areas of competence|
| End User: Admin | Person having full access to all the Geocontrol resources, who can manage both users and networks |
| End User: Operator | Person who can manage networks gateways, sensors and insert measurements |
| End User: Viewer  | Person who can just consult and read data |
| Development Team |  Team composed of SWE, Data Engineers, Data Analysts, Network Engineers, SW Developers that actually project, create, code and test GeoControl |
| Maintenance Team | Team whose aim is to fix the endpoints if they're down and mantain the GeoControl API 
| Network of gateways of sensors | A logical grouping that acts as a container for multiple gateways |
| Gateways of sensors | A physical device uniquely identified by its MAC address, equipped with a network interface, connected to one or more sensors via serial interfaces |
| Sensors | The physical device that actually measures the physical quantity (temperature, inclination, etc.) every 10 minutes |

# Context Diagram and interfaces

## Context Diagram

\<Define here Context diagram using UML use case diagram> <br>

\<actors are a subset of stakeholders> <br>

*First Attempt: Contexct Diagram with the three essential Actors of the API* <br>
![alt text](image-1.png) <br>

## Interfaces

\<describe here each interface in the context diagram>


|   Actor   | Logical Interface | Physical Interface |
| :-------: | :---------------: | :----------------: |
| End User: Admin |    API Endpoints (all)         | PC, Smartphone              |
| End User: Operator |   API Endpoints (all but user mgmt ones)           | PC, Smartphone              |
| End User: Viewer |  API Endpoints (just the GET ones)            | PC, Smartphone              |


# Stories and personas

\<A Persona is a realistic impersonation of an actor. Define here a few personas and describe in plain text how a persona interacts with the system>

\<Persona is-an-instance-of actor>

\<stories will be formalized later as scenarios in use cases>

## Personas - Profiling/Segmentation

### Demographic + Psychographic Segmentation
#### Admin
- Age: 50-70
- Profession: Project Manager, Management Engineer, Head of Operations
- Main skills: Project Management, Technical Literacy (they have to know how to use and extract useful data from GeoControl), Environmental/Geotechnical Domain (they must be aware of hydrogeological risks, environmental variables, like temperature, humidity, soil movement, etc.)
- Why do they use GeoControl? Speed up and automation of critical tasks and make them less prone to human errors, have access to automatic, personalised and reliable calculations and statistical analysis
- How do they interact with GeoControl: each task corresponds to an individual transaction applied to GeoControl. Each transaction is created by accessing GeoControl endpoints, set up to manage networks, gateways and sensors. Admins, and only admins, can also manage human resources like users.
To summarize, they can:
  - add new users
  - delete and manage users
  - create new networks from the ground up by:
    - adding new sensors
    - adding new gateways
    - formalize the network structure
  - they can also change and delete networks by:
    - changing or deleting sensors
    - changing and deleting gateways
    - changing and deleting networks
  - they can visualize and insert sensors measures


#### Operator
- Profession: anyone having network expertise such as Network Engineers, but also people who are skilled in these specific fields like Environmental, Civil Engineers, Urban planners.
- Main skills: understanding of data manipulation and management, skilled and niche workers like Civil Engineers need to have core analytical skills such as GIS (Geographic Information Systems), Urban data analytics and Scenario modeling and simulations, while Environmental Engineers need to master Sensor data processing, Environmental data analysis and Regulatory reporting and compliance datasets. 
- Why do they use GeoControl? GeoControl can offer every perk previously listed; another important advantage is that, since both Operators and Admin share the same platform, everything is more synchronized and everyone uses a single complete platform. As a result, communication times are sped up.
- How do they interact with GeoControl? They are able to perform the same task as Admins, but they aren't allowed to access user-related functionalities (like CRUDing users).


#### Viewer
- Profession: anyone having to extract data to perform predictive and sector analysis such as Data Scientists and Business Analysts. Professionals specialized in the management, monitoring, and conservation of natural ecosystems, particularly forests and mountain environments, like Forestry or Environmental Technician, are also suitable to be considered as Viewers.
- Main skills: Data Scientists and Business Analysts need to be able to extract relevant information and patterns from data, by applying predictive and machine learning algorithms. Forestry or Environmental Technicians needs to compare data with their biome experience in order to collaborate with public authorities and compyl with regulations
- Why do they use GeoControl? GeoControl can offer every perk previously listed; another important advantage is that, since both Operators, Viewers and Admins share the same platform, everything is more synchronized and everyone uses a single complete platform. As a result, communication times are sped up.
- How do they interact with GeoControl? They are only able to access to the GET endpoints to visualize data.


 




# Functional and non functional requirements

## Functional Requirements

\<In the form DO SOMETHING, or VERB NOUN, describe high level capabilities of the system>

\<they match to high level use cases>

|  ID   | Description |
| :---: | :---------: |
| **FR0** | **Authorization and authentication**  |
| FR0.1| User sign-in using username and password |
| | |
| **FR1** | **User management** |
|  FR1.1  | User Sign-up (Create a new user with username, password and type of user)           |
|  FR1.2 | Get all the created users |
| FR1.3 | Get the info of a specific user by specifying their username |
| FR1.4 |  Delete a specific user by specifying their username |
| | |
| **FR2** | **Network Management** |
|  FR2.1  | New network Creation (Create a new network with its network code, name and description)            |
|  FR2.2 | Get all the created networks |
| FR2.3 | Get the info of a specific network by specifying its network code |
| FR2.4| Update a specific network by specifying its network code, name and description |
| FR2.5 |  Delete a specific network by specifying its network code |
| | |
| **FR3** | **Gateways Management** |
|  FR3.1  | New gateway Creation (Create a new gateway within an existent network using network code, mac address, name and description)            |
|  FR3.2 | Get all the created gateways within an existent network by passing the network code|
| FR3.3 | Get the info of a specific gateway within an existent network by specifying its network code and mac address|
| FR3.4| Update a specific gateway within an existent network by specifying its network code, mac address, name and description |
| FR3.5 |  Delete a specific gateway within an existent network by specifying its network code and mac address|
| | |
| **FR4** | **Sensors Management** |
|  FR4.1  | New sensor Creation (Create a new sensor for an existent gateway using the gateway network code, gateway mac address and the sensor mac address, name, description, variable, unit)            |
|  FR4.2 | Get all the created sensors for an existent gateway by passing the gateway netowork code and the gateway mac address|
| FR4.3 | Get the info of a specific sensor for an existent gateway by specifying the gateway network code, the gate way mac address and the sensor mac address|
| FR4.4| Update a specific sensor for an existent gateway by specifying its gateway network code, the gate way mac address and the sensor mac address, name and description, variable, unit |
| FR4.5 |  Delete a specific gateway within an existent network by specifying its network code and mac address|
| | |
| **FR5** |**Measurement Management** |
| FR5.1 | Store a specific sensor measurement by passing the gateway network code and mac address, the sensor mac address and the "createdAt" and value of measurement |
| FR5.2| Get all measurements for a set of sensors in a specific network by passing the network code (which is the unique required parameter), sensor mac addresses, startDate and endDate (both following the ISO 8601 format) |
| FR5.3 | Get *only* statistics for a set of sensor of a specific network by passing the network code (which is the unique required parameter), sensor mac addresses, startDate and endDate (both following the ISO 8601 format) |
| FR5.4 | Get *only* outliers for a set of sensor of a specific network by passing the network code (which is the unique required parameter), sensor mac addresses, startDate and endDate (both following the ISO 8601 format) |
|FR5.5| Get measurements associated with a specific sensor by passing the network code, the gateway mac address, the sensor mac (these 3 are the only required parameters), startDate and endDate (both following the ISO 8601 format)  |
|FR5.6 | Get *only* statistics associated with a specific sensor by passing the network code, the gateway mac address, the sensor mac (these 3 are the only required parameters), startDate and endDate (both following the ISO 8601 format)|
|FR5.7 | Get *only* outliers associated with a specific sensor by passing the network code, the gateway mac address, the sensor mac (these 3 are the only required parameters), startDate and endDate (both following the ISO 8601 format)|
           
### FR: Table of rights

| Functional Requirement             | Admin | Operator | Viewer |
|-----------------------------------|:-----:|:--------:|:------:|
| **FR0 – Auth & Auth**             |    |        |      |
|   FR0.1 - User sign-in         | ✅    | ✅       | ✅     |
| **FR1 – User Management**         | ✅    | ❌       | ❌     |
| FR1.1 – Create user               | ✅    | ❌       | ❌     |
| FR1.2 – Get all users             | ✅    | ❌       | ❌     |
| FR1.3 – Get user info             | ✅    | ❌       | ❌     |
| FR1.4 – Delete user               | ✅    | ❌       | ❌     |
| **FR2 – Network Management**      | ✅    | ✅       | ✅     |
| FR2.1 – Create network            | ✅    | ✅       | ❌     |
| FR2.2 – Get all networks          | ✅    | ✅       | ✅     |
| FR2.3 – Get network info          | ✅    | ✅       | ✅     |
| FR2.4 – Update network            | ✅    | ✅       | ❌     |
| FR2.5 – Delete network            | ✅    | ✅       | ❌     |
| **FR3 – Gateway Management**      |    |        |     |
| FR3.1 – Create gateway            | ✅    | ✅       | ❌     |
| FR3.2 – Get all gateways          | ✅    | ✅       | ✅     |
| FR3.3 – Get gateway info          | ✅    | ✅       | ✅     |
| FR3.4 – Update gateway            | ✅    | ✅       | ❌     |
| FR3.5 – Delete gateway            | ✅    | ✅       | ❌     |
| **FR4 – Sensor Management**       |     |        |      |
| FR4.1 – Create sensor             | ✅    | ✅       | ❌     |
| FR4.2 – Get all sensors           | ✅    | ✅       | ✅     |
| FR4.3 – Get sensor info           | ✅    | ✅       | ✅     |
| FR4.4 – Update sensor             | ✅    | ✅       | ❌     |
| FR4.5 – Delete sensor             | ✅    | ✅       | ❌     |
| **FR5 – Measurement Management**  |     |        |      |
| FR5.1 – Store measurement         | ✅    | ✅       | ❌     |
| FR5.2 – Get measurements (bulk)   | ✅    | ✅       | ✅     |
| FR5.3 – Get stats (bulk)          | ✅    | ✅       | ✅     |
| FR5.4 – Get outliers (bulk)       | ✅    | ✅       | ✅     |
| FR5.5 – Get sensor measurements   | ✅    | ✅       | ✅     |
| FR5.6 – Get sensor stats          | ✅    | ✅       | ✅     |
| FR5.7 – Get sensor outliers       | ✅    | ✅       | ✅     |


## Non Functional Requirements

\<Describe constraints on functional requirements>

|   ID    | Type (efficiency, reliability, ..) | Description | Refers to |
| :-----: | :--------------------------------: | :---------: | :-------: |
|  NFR1   |      *Usability*                              |    Users on smartphone are able to put their credentials and authenticate  in <  1 min       |  FR0         |
|  NFR2   |            *Usability*                        |     Desktop are able to put their credentials and authenticate  in <  30 sec       |  FR0         |
|  NFR3   |             *Usability*                       |     Every distinct page is accessible within maximum 3 clicks    |    all FRs       |
| NFR4 | *Usability* | Effort to learn how to use the whole page < 45 min | all FRs |
| NFR5 | *Efficiency* | Response time for all the functions in normal server conditions (except for the Sign-in which is < 1 min): < 0.5 sec| all FRs |
| NFR6 | *Reliability* | No more than six measurements per year, per sensor, are lost| FR6 |
| NFR7 | *Reliability* | No response, unexpected shutdown, freeze < 3 per user per year | all FRs |
| NFR8 | *Reliability* |Availability of server: 99.999% on one year (0.3 days) | all FRs |
| NFR9 | *Portability* |Web app should be available on browser: Chrome from 135, Safari from 18.4, Firefox from 137, Edge from 134, Opera from 116, Chrome for Android from 135, Safari for iOS from 18.4, Samsung Internet from 127, Firefox for Android from 137| all FRs |
| NFR10 | *Maintainability* | Effort to fix a defect < 1 person month | all FRs |
| NFR11 | *Maintainability* | System update can be performed in < 1.5 hour | all FRs |
| NFR12 | *Security* | End users of type "Operator" and "Viewer" cannot access in any way any info related to users | FR1 |
| NFR13 | *Security* | External web site visitors (not signed-up) are not able to access any information or resources | all FRs |
| NFR14 | *Security* | External web site visitors (not signed-up) are not able to access any information or resources | all FRs |

# Use case diagram and use cases

## Use case diagram

\<define here UML Use case diagram UCD summarizing all use cases, and their relationships>

\<next describe here each use case in the UCD>

### Use case 1, UC1

| Actors Involved  |                                                                      |
| :--------------: | :------------------------------------------------------------------: |
|   Precondition   | \<Boolean expression, must evaluate to true before the UC can start> |
|  Post condition  |  \<Boolean expression, must evaluate to true after UC is finished>   |
| Nominal Scenario |         \<Textual description of actions executed by the UC>         |
|     Variants     |                      \<other normal executions>                      |
|    Exceptions    |                        \<exceptions, errors >                        |

### Use Case 1 (UC1): User Authentication

| Actors Involved  | Admin, Operator, Viewer |
| :--------------: | :---------------------: |
| **Precondition** | A registered user exists and the system is running and accessible. |
| **Post condition** | The user is authenticated and can access the website|
| **Nominal Scenario** | The user enters the login info (username and password) and sends a POST to the server, which checks the credentials and validates them in order to log the user in.  |
| **Variants TBD** | - A user might use alternative login flows if biometric or multi-factor authentication is supported (even though the API currently expects a username/password pair).<br>- The client may automatically redirect to a dashboard upon successful authentication. |
| **Exceptions** | - **Invalid input data:** If required fields are missing or malformed, the API returns a 400 error (BadRequest).<br>- **Unauthorized credentials:** If the username/password combination is invalid, the API returns a 401 error (UnauthorizedError).<br>- **User not found:** If the user does not exist, a 404 error (NotFoundError) is returned.<br>- **Server error:** Any unexpected issues result in a 500 error (InternalServerError). |

---

##### Scenario 1.1

\<describe here scenarios instances of UC1>

\<a scenario is a sequence of steps that corresponds to a particular execution of one use case>

\<a scenario is a more formal description of a story>

\<only relevant scenarios should be described>

|  Scenario 1.1| (Nominal Scenario)                                                                           |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | A registered user exists and the system is running and accessible. |
| Post condition | The user is authenticated and can access the website  |
|     **Step#**      |                                **Description**                                 |
|       1        |    The user navigates to the login interface.                                                                        |
|       2        |      The user enters their username and password.                                                                      |
|      3       |       The client sends a POST request to the `/auth` endpoint with a JSON payload (e.g., `{ "username": "s0123465", "password": "FR90!5g@+ni" }`).                                                                    |
| 4 |  The system validates the credentials against the user store. |
5 | The user is logged-in

##### Scenario 1.2

##### Scenario 1.x

### Use case 2, UC2

..

### Use case x, UCx

..

# Glossary

\<use UML class diagram to define important terms, or concepts in the domain of the application, and their relationships>

\<concepts must be used consistently all over the document, ex in use cases, requirements etc>

# System Design

\<describe here system design>

\<must be consistent with Context diagram>

# Deployment Diagram

\<describe here deployment diagram >
