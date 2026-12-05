import * as yup from "yup";
import {
  imageReferenceSchema,
  mapUrlSchema,
  timeSchema,
} from "../../shared/utils/fieldSchemas.js";

export const SUNSET_SPOT_STATUSES = ["DRAFT", "PUBLISHED"] as const;

const sunsetSpotFields = {
  name: yup.string().trim().max(150),
  description: yup.string().trim().max(1000).nullable(),
  location: yup.string().trim().max(150),
  bestTime: timeSchema(),
  image: imageReferenceSchema(),
  mapUrl: mapUrlSchema(),
  status: yup.string().oneOf([...SUNSET_SPOT_STATUSES]),
  sortOrder: yup.number().integer().min(0).max(10000),
};

export const createSunsetSpotSchema = yup.object({
  ...sunsetSpotFields,
  name: sunsetSpotFields.name.required("name is required"),
  location: sunsetSpotFields.location.required("location is required"),
  bestTime: sunsetSpotFields.bestTime.required("bestTime is required"),
  image: sunsetSpotFields.image.required("image is required"),
  mapUrl: sunsetSpotFields.mapUrl.required("mapUrl is required"),
});

export const updateSunsetSpotSchema = yup
  .object(sunsetSpotFields)
  .test("not-empty", "At least one field is required", (value) =>
    Object.values(value ?? {}).some((field) => field !== undefined),
  );