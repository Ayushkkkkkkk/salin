import express from "express";
import { prisma } from "../config/prisma.js";

const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    const category = req.query.category;
    const foodItems = await prisma.foodItem.findMany({
      where: {
        isAvailable: true,
        ...(category ? { category } : {})
      },
      orderBy: { createdAt: "desc" }
    });

    res.json(foodItems);
  } catch (error) {
    next(error);
  }
});

router.get("/categories", async (_req, res, next) => {
  try {
    const categories = await prisma.foodItem.findMany({
      where: { isAvailable: true },
      distinct: ["category"],
      select: { category: true }
    });

    res.json(categories.map((item) => item.category));
  } catch (error) {
    next(error);
  }
});

export default router;
