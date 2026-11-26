import { ObjectValues } from "utils/types";
import { ADD_MFA_METHOD_STEP, ENROLLMENT_FAILURE } from "./constants";

export type AddMfaMethodStep = ObjectValues<typeof ADD_MFA_METHOD_STEP>;

export type EnrollmentFailure = ObjectValues<typeof ENROLLMENT_FAILURE>;
