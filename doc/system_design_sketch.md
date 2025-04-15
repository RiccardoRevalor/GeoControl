# System Design Sketched 

## Key Components and Responsibilities

### Auth Service
- **Description:** Responsible for authentication (verifying user credentials) and issuing tokens to authorized users.
  - When a client requests access, the Auth Service checks the provided credentials (username/password) against stored records in the database.
  - If everything is valid, it provides a token that must be included in subsequent requests to the APIs.

### User Management
- **Description:** Handles CRUD operations for users and their roles.
  - Relies on the Auth Service to ensure only valid tokens can make these calls.
  - Persists user details, role associations, and possibly hashed passwords in the database.

### Network Management
- **Description:** Manages networks, which are logical groupings of gateways and sensors.
  - Provides CRUD operations for creating new networks, updating network details, reading network information, or deleting unused networks.
  - Interacts with the database to store or retrieve these network definitions.

### Gateway Management
- **Description:** Focuses on gateways (physical or virtual devices that receive data from sensors).
  - Exposes CRUD operations for gateways—adding or removing a gateway from a network, updating gateway descriptions, retrieving gateway details, and so on.
  - Also checks or updates gateway-related records in the database.

### Sensor Management
- **Description:** Deals with sensors, the physical devices attached to gateways that measure environmental or physical parameters.
  - Contains CRUD operations to add sensors, update sensor information (e.g., type of measurement, name, etc.), or remove sensors.
  - Coordinates with the database for any sensor-related info and ties each sensor to the appropriate gateway and network.

### Role-Based Access Control
- **Description:** Responsible for permission checks based on the user’s role (Admin, Operator, Viewer, or any additional roles).
  - When any of the above modules (User, Network, Gateway, or Sensor Management) tries to perform an operation, the Role-Based Access Control module confirms whether the caller has the correct permissions.
  - Maintains access rules (e.g., “Admin can manage users,” “Operator can manage networks,” “Viewer can only read data,” etc.).

### Database
- **Description:** Central storage where all persistent data (users, roles, tokens, networks, gateways, sensors, measurement records, etc.) is kept.
  - Each module interacts with the database to read or persist data. For instance:
    - **User Management:** reads/writes “users” and “roles.”
    - **Network Management:** reads/writes “networks.”
    - **Gateway Management:** reads/writes “gateways.”
    - **Sensor Management:** reads/writes “sensors.”
    - **Auth Service:** verifies and stores “tokens,” and may also track user credential hashes.
    - **Role-Based Access Control:** may store or reference “access rules” and user-role mappings.

## Interaction Flow

### Auth Request (Token)
- A client (or user) requests a token by providing valid credentials to the Auth Service.
  - The Auth Service looks up the user in the Database (checking usernames, password hashes, etc.).
  - If valid, it issues a token to the user, which is used in all subsequent calls to the GeoControl APIs.

### Permission Check
- Whenever a request hits one of the GeoControl APIs (e.g., create a new network, modify a sensor), it passes along the token.
  - The Role-Based Access Control module inspects the token, determines the user’s role, and checks whether the requested operation is allowed.

### CRUD Operations
- **User Management:** Adds/updates/deletes user records, modifies roles, etc.
- **Network Management:** Creates, reads, updates, or deletes networks.
- **Gateway Management:** Similar pattern but for gateways.
- **Sensor Management:** Similar pattern but for sensors.

### Database Operations
- All these modules interact with the Database for persistent storage. For example, if you create a new sensor, the Sensor Management module inserts a row/document in the database under the relevant gateway and network.

### GeoControl_APIs as a Layered Entry Point
- The label “GeoControl_APIs” indicates the top-level interface through which all external requests come in.
  - This is often implemented as a set of endpoints.
  - Internally, those endpoints delegate requests to the respective services (Auth, User Management, etc.) for actual processing.

### System Design Component Diagram 
![alt text](../Comp_Geo_design.drawio.svg)