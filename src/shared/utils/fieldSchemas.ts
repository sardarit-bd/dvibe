import * as yup from "yup";

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
const HTTP_URL_PATTERN = /^https?:\/\//i;

export const timeSchema = () =>
  yup.string().matches(TIME_PATTERN, "Time must use HH:mm format");

export const mapUrlSchema = () =>
  yup.string().url("mapUrl must be a valid URL").max(500);

export const imageReferenceSchema = () =>
  yup
    .string()
    .max(500)
    .test(
      "image-reference",
      "Image must be an http(s) URL or a path starting with /",
      (value) =>
        !value || value.startsWith("/") || HTTP_URL_PATTERN.test(value),
    );