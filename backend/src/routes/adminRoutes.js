import express from "express";
import { prisma } from "../config/prisma.js";
import { adminMiddleware, authMiddleware } from "../middleware/auth.js";
import { ApiError } from "../utils/errors.js";
import { requirePositiveInteger, requireString } from "../utils/validators.js";

const router = express.Router();

router.use(authMiddleware);
router.use(adminMiddleware);

router.get("/dashboard", async (_req, res, next) => {
  try {
    const [users, foods, orders] = await Promise.all([
      prisma.user.count(),
      prisma.foodItem.count(),
      prisma.order.count()
    ]);

    const revenue = await prisma.order.aggregate({
      _sum: { total: true }
    });

    const recentOrders = await prisma.order.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        items: true
      }
    });

    res.json({
      stats: {
        users,
        foods,
        orders,
        revenue: revenue._sum.total || 0
      },
      recentOrders
    });
  } catch (error) {
    next(error);
  }
});

router.get("/foods", async (_req, res, next) => {
  try {
    const foods = await prisma.foodItem.findMany({
      orderBy: { createdAt: "desc" }
    });
    res.json(foods);
  } catch (error) {
    next(error);
  }
});

router.post("/foods", async (req, res, next) => {
  try {
    const { name, description, category, price, isAvailable } = req.body;
    requireString(name, "name");
    requireString(description, "description");
    requireString(category, "category");
    if (typeof price !== "number" || price <= 0) {
      throw new ApiError(400, "price must be a positive number");
    }

    const created = await prisma.foodItem.create({
      data: {
        name: name.trim(),
        description: description.trim(),
        category: category.trim(),
        price,
        isAvailable: typeof isAvailable === "boolean" ? isAvailable : true
      }
    });
    res.status(201).json(created);
  } catch (error) {
    next(error);
  }
});

router.patch("/foods/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    requirePositiveInteger(id, "food id");

    const existing = await prisma.foodItem.findUnique({ where: { id } });
    if (!existing) {
      throw new ApiError(404, "Food item not found");
    }

    const data = {};
    if (typeof req.body.name === "string" && req.body.name.trim()) data.name = req.body.name.trim();
    if (typeof req.body.description === "string" && req.body.description.trim()) {
      data.description = req.body.description.trim();
    }
    if (typeof req.body.category === "string" && req.body.category.trim()) {
      data.category = req.body.category.trim();
    }
    if (typeof req.body.price === "number" && req.body.price > 0) data.price = req.body.price;
    if (typeof req.body.isAvailable === "boolean") data.isAvailable = req.body.isAvailable;

    const updated = await prisma.foodItem.update({
      where: { id },
      data
    });
    res.json(updated);
  } catch (error) {
    next(error);
  }
});

router.delete("/foods/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    requirePositiveInteger(id, "food id");

    const existing = await prisma.foodItem.findUnique({ where: { id } });
    if (!existing) {
      throw new ApiError(404, "Food item not found");
    }

    await prisma.foodItem.delete({ where: { id } });
    res.json({ message: "Food item deleted" });
  } catch (error) {
    next(error);
  }
});

router.get("/orders", async (_req, res, next) => {
  try {
    const orders = await prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        items: true
      }
    });
    res.json(orders);
  } catch (error) {
    next(error);
  }
});

router.get("/users", async (_req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true
      }
    });
    res.json(users);
  } catch (error) {
    next(error);
  }
});

export default router;
