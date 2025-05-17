/**
 * Gateways.full.e2e.test.ts
 * Creation date: 2025-05-17
 * Last revision date: 2025-05-17
 * SWE Group 54
 */

import request from "supertest";
import { app } from "@app"; //this is the REAL express server
import { generateToken } from "@services/authService";
import { beforeAllE2e, afterAllE2e, TEST_USERS, TEST_NETWORKS } from "@test/e2e/lifecycle";
import { CONFIG } from "@config";