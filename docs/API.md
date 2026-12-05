# API Documentation

## Base URL

**Development:**

```text
http://localhost:5000
```

**API Prefix:**

```text
/api
```

API endpoints are mounted under `/api` where configured in the application.

## API Response Format

### Success Response

```json
{
  "success": true,
  "message": "Operation successful",
  "data": {}
}
```

### Error Response

```json
{
  "success": false,
  "message": "Something went wrong",
  "data": null
}
```

## API Testing

- Use Postman, `curl`, or Swagger UI to test endpoints.
- Check the application's route definitions for available endpoints and HTTP methods.
- Include the required request body, headers, and JWT token when an endpoint requires authentication.
- Validate request data using the configured Yup schemas.

## Important Notes

- The root endpoint `GET /` currently returns a plain-text response, not the standard JSON response format.
- The JSON response examples above describe the expected format; verify each endpoint's implementation before assuming it follows that format.
- If Swagger is configured, access the API documentation at its configured route.

## Partner Access

Partner endpoints (`/api/partner/*`) require a Bearer token and the role `RESTAURANT_OWNER` or `ADMIN`. Both roles are part of `UserRole`. Public registration never assigns them.

Partner endpoints have their own rate limit of 1000 requests per 15 minutes per IP. All other endpoints keep 100 requests per 15 minutes.

### Partner Photos

| Method | Path                                  | Description                                                                         |
| ------ | ------------------------------------- | ----------------------------------------------------------------------------------- |
| GET    | `/api/partner/restaurant/photos`      | List the partner's gallery photos with media, sorted by `sortOrder` ascending (new) |
| POST   | `/api/partner/restaurant/photos`      | Add an uploaded media file to the gallery                                           |
| DELETE | `/api/partner/restaurant/photos/{id}` | Remove a gallery entry (the media file stays until deleted via `/api/media/{id}`)   |


## Partner Access

Partner endpoints (`/api/partner/*`) require a Bearer token and the role `RESTAURANT_OWNER` or `ADMIN`. Both roles are part of `UserRole`. Public registration never assigns them.

Partner endpoints have their own rate limit of 1000 requests per 15 minutes per IP. All other endpoints keep 100 requests per 15 minutes.

### Partner Photos

| Method | Path | Description |
| ------ | ---- | ----------- |
| GET | `/api/partner/restaurant/photos` | List the partner's gallery photos with media, sorted by `sortOrder` ascending (new) |
| POST | `/api/partner/restaurant/photos` | Add an uploaded media file to the gallery |
| DELETE | `/api/partner/restaurant/photos/{id}` | Remove a gallery entry (the media file stays until deleted via `/api/media/{id}`) |


### Partner Menu

| Method | Path | Description |
| ------ | ---- | ----------- |
| GET | `/api/partner/menu` | Full menu with all categories and items, including empty, inactive and unavailable ones (new) |
| POST | `/api/partner/menu/categories` | Create a category |
| PUT | `/api/partner/menu/categories/{id}` | Update a category |
| DELETE | `/api/partner/menu/categories/{id}` | Delete a category (409 if it still has items) |
| POST | `/api/partner/menu/items` | Create a menu item |
| PUT | `/api/partner/menu/items/{id}` | Update a menu item |
| DELETE | `/api/partner/menu/items/{id}` | Delete a menu item |
| PATCH | `/api/partner/menu/items/{id}/availability` | Toggle availability |

### Menu Translations

Categories and menu items accept an optional `translations` object keyed by language code, for example `{ "pt": { "name": "Sopa", "description": "Quente" } }`. Only `name` and `description` are allowed per language, and all values must be strings. The plain `name` and `description` are the fallback. Send `null` to clear all translations. Public menu endpoints (`/api/restaurants/{id}/menu` and `/categories`) now return `translations` too.