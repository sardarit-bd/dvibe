import * as yup from "yup";

/**
 * @openapi
 * components:
 *   schemas:
 *     MenuTranslations:
 *       type: object
 *       nullable: true
 *       description: Per-language overrides keyed by language code. Each entry may contain name and description. The plain name and description are the fallback.
 *       additionalProperties:
 *         type: object
 *         properties:
 *           name: { type: string }
 *           description: { type: string }
 *       example: { pt: { name: "Sopa de tomate", description: "Sopa quente" } }
 *     CreateCategoryRequest:
 *       type: object
 *       required: [name]
 *       properties:
 *         name: { type: string, example: Starters }
 *         description: { type: string, nullable: true }
 *         translations: { $ref: '#/components/schemas/MenuTranslations' }
 *         sortOrder: { type: integer, minimum: 0, example: 0 }
 *         isActive: { type: boolean, example: true }
 *     UpdateCategoryRequest:
 *       type: object
 *       description: Any subset of the create fields; at least one is required.
 *       properties:
 *         name: { type: string }
 *         description: { type: string, nullable: true }
 *         translations: { $ref: '#/components/schemas/MenuTranslations' }
 *         sortOrder: { type: integer, minimum: 0 }
 *         isActive: { type: boolean }
 *     CreateMenuItemRequest:
 *       type: object
 *       required: [categoryId, name, price]
 *       properties:
 *         categoryId: { type: string }
 *         name: { type: string, example: Tomato Soup }
 *         description: { type: string, nullable: true }
 *         translations: { $ref: '#/components/schemas/MenuTranslations' }
 *         price: { type: number, minimum: 0.01, example: 5.5 }
 *         image: { type: string, nullable: true }
 *     UpdateMenuItemRequest:
 *       type: object
 *       description: Any subset of the create fields; at least one is required.
 *       properties:
 *         categoryId: { type: string }
 *         name: { type: string }
 *         description: { type: string, nullable: true }
 *         translations: { $ref: '#/components/schemas/MenuTranslations' }
 *         price: { type: number, minimum: 0.01 }
 *         image: { type: string, nullable: true }
 *     UpdateMenuItemAvailabilityRequest:
 *       type: object
 *       required: [isAvailable]
 *       properties:
 *         isAvailable: { type: boolean }
 */

const sortOrderField = yup
  .number()
  .integer("Sort order must be an integer")
  .min(0, "Sort order cannot be negative");

const priceField = yup
  .number()
  .typeError("Price must be a number")
  .positive("Price must be greater than 0")
  .max(99999999.99, "Price is too large")
  .test(
    "max-2-decimals",
    "Price can have at most 2 decimal places",
    (value) =>
      value === undefined ||
      Math.abs(Math.round(value * 100) - value * 100) < 1e-6,
  );

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const translationsField = yup
  .mixed<Record<string, Record<string, string>>>()
  .nullable()
  .test(
    "translations",
    "translations must map language codes to { name, description } strings",
    (value) =>
      value == null ||
      (isPlainObject(value) &&
        Object.entries(value).every(
          ([code, entry]) =>
            /^[a-z]{2,3}$/.test(code) &&
            isPlainObject(entry) &&
            Object.entries(entry).every(
              ([key, text]) =>
                (key === "name" || key === "description") &&
                typeof text === "string",
            ),
        )),
  );

const atLeastOne = (value: object | undefined): boolean =>
  !!value && Object.values(value).some((v) => v !== undefined);

export const createCategorySchema = yup.object({
  name: yup.string().trim().required("Name is required"),
  description: yup.string().nullable(),
  translations: translationsField,
  sortOrder: sortOrderField,
  isActive: yup.boolean(),
});

export const updateCategorySchema = yup
  .object({
    name: yup.string().trim().min(1, "Name cannot be empty"),
    description: yup.string().nullable(),
    translations: translationsField,
    sortOrder: sortOrderField,
    isActive: yup.boolean(),
  })
  .test("at-least-one-field", "At least one field is required", atLeastOne);

export const createItemSchema = yup.object({
  categoryId: yup.string().trim().required("Category is required"),
  name: yup.string().trim().required("Name is required"),
  description: yup.string().nullable(),
  translations: translationsField,
  price: priceField.required("Price is required"),
  image: yup.string().nullable(),
});

export const updateItemSchema = yup
  .object({
    categoryId: yup.string().trim().min(1, "Category cannot be empty"),
    name: yup.string().trim().min(1, "Name cannot be empty"),
    description: yup.string().nullable(),
    translations: translationsField,
    price: priceField,
    image: yup.string().nullable(),
  })
  .test("at-least-one-field", "At least one field is required", atLeastOne);

export const updateAvailabilitySchema = yup.object({
  isAvailable: yup.boolean().required("isAvailable is required"),
});