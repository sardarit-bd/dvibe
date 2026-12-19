import express, { Application, Request, Response } from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import httpLogger from "./shared/logger/httpLogger.js";
import errorHandler from "./shared/errors/errorHandler.js";
import swaggerUi from "swagger-ui-express";
import authRoutes from "./modules/auth/authRoutes.js";
import swaggerSpec from "./config/swagger.js";
import restaurantRoutes, {
  partnerRouter as partnerRestaurantRoutes,
} from "./modules/restaurant/restaurantRoutes.js";
import menuPublicRoutes, {
  partnerRouter as partnerMenuRoutes,
} from "./modules/menu/menuRoutes.js";
import mediaRoutes, {
  partnerPhotoRouter as partnerPhotoRoutes,
} from "./modules/media/mediaRoutes.js";
import orderRoutes, {
  partnerRouter as partnerOrderRoutes,
} from "./modules/order/orderRoutes.js";
import reservationRoutes, {
  partnerRouter as partnerReservationRoutes,
} from "./modules/reservation/reservationRoutes.js";
import driverRoutes, {
  taxiRequestRouter as taxiRequestRoutes,
  partnerTaxiRequestRouter as partnerTaxiRequestRoutes,
  partnerDriverRouter as partnerDriverRoutes,
} from "./modules/taxi/taxiRoutes.js";
import languageRoutes, {
  translationRouter as translationRoutes,
  adminTranslationRouter as adminTranslationRoutes,
} from "./modules/language/languageRoutes.js";
import eventRoutes, {
  adminEventRouter as adminEventRoutes,
  partnerEventRouter as partnerEventRoutes,
} from "./modules/event/eventRoutes.js";
import sunsetRoutes, {
  adminSunsetRouter as adminSunsetRoutes,
} from "./modules/sunset/sunsetRoutes.js";
import statsRoutes from "./modules/stats/statsRoutes.js";
import uploadRoutes from "./modules/upload/uploadRoutes.js";
import vibeRoutes from "./modules/vibe/vibeRoutes.js";
import { getUploadDir } from "./modules/media/mediaStorage.js";
import adminUserRoutes from "./modules/user/userRoutes.js";
import reviewRoutes, {
  partnerRouter as partnerReviewRoutes,
  orderReviewRouter as orderReviewRoutes,
} from "./modules/review/reviewRoutes.js";
const app: Application = express();
app.set("trust proxy", 1);
app.use(httpLogger);
app.use(
  "/uploads",
  (_req, res, next) => {
    res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
    res.setHeader("X-Content-Type-Options", "nosniff");
    next();
  },
  express.static(getUploadDir(), { dotfiles: "deny", index: false }),
);
const isPartnerRequest = (req: Request): boolean =>
  req.path.startsWith("/api/partner");

app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    skip: isPartnerRequest,
  }),
);
app.use(
  "/api/partner",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 1000,
  }),
);
const swaggerCustomCss = `
  body {
    background-color: #0000;
  }
  .swagger-ui {
    filter: invert(88%) hue-rotate(180deg);
  }
  .swagger-ui .microlight {
    filter: invert(100%) hue-rotate(180deg);
  }
  .swagger-ui .topbar {
    display: none;
  }
  .swagger-ui .btn.authorize {
    border-color: #6366f1;
    color: #6366f1;
  }
  .swagger-ui .btn.authorize svg {
    fill: #6366f1;
  }
  .swagger-ui .opblock-tag {
    border-bottom: 1px solid #6366f1;
  }
  .swagger-ui .opblock.opblock-post {
    border-color: #6366f1;
    background: #000000;
  }
  .swagger-ui .opblock.opblock-post .opblock-summary-method {
    background-color: #6366f1;
  }
  .swagger-ui .opblock.opblock-get .opblock-summary-method {
    background-color: #6366f1;
    filter: brightness(1.3);
  }
  .swagger-ui .scheme-container {
    background-color: #000000;
    box-shadow: none;
  }
`;
// app.use(xss());

app.use(
  cors({
    origin: ["http://localhost:3000", "http://192.168.0.105:3000"],
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.use(express.json({ limit: "10kb" }));
app.use(helmet());
app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, {
    customCss: swaggerCustomCss,
    customSiteTitle: "Express API Docs",
  }),
);

app.get("/api-docs", (req, res) => {
  res.redirect("/api-docs/");
});
app.get("/", (req: Request, res: Response) => {
  res.send("right think");
});

app.use("/api/auth", authRoutes);
app.use("/api/restaurants", restaurantRoutes);
app.use("/api/restaurants", menuPublicRoutes);
app.use("/api/restaurants", reviewRoutes);
app.use("/api/media", mediaRoutes);
app.use("/api/partner/restaurant/photos", partnerPhotoRoutes);
app.use("/api/partner/restaurant", partnerRestaurantRoutes);
app.use("/api/partner/events", partnerEventRoutes);
app.use("/api/partner/menu", partnerMenuRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/orders", orderReviewRoutes);
app.use("/api/partner/orders", partnerOrderRoutes);
app.use("/api/reservations", reservationRoutes);
app.use("/api/partner/reservations", partnerReservationRoutes);
app.use("/api/partner/reviews", partnerReviewRoutes);
app.use("/api/drivers", driverRoutes);
app.use("/api/taxi-requests", taxiRequestRoutes);
app.use("/api/partner/taxi-requests", partnerTaxiRequestRoutes);
app.use("/api/partner/drivers", partnerDriverRoutes);
app.use("/api/languages", languageRoutes);
app.use("/api/translations", translationRoutes);
app.use("/api/admin/translations", adminTranslationRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/admin/events", adminEventRoutes);
app.use("/api/sunset-spots", sunsetRoutes);
app.use("/api/admin/sunset-spots", adminSunsetRoutes);
app.use("/api/admin/stats", statsRoutes);
app.use("/api/admin/users", adminUserRoutes);
app.use("/api/admin/uploads", uploadRoutes);
app.use("/api/vibes", vibeRoutes);
app.use(errorHandler);

export default app;
