import express from "express";
import { prisma } from "../config/prisma.js";
import { authMiddleware } from "../middleware/auth.js";
import { ApiError } from "../utils/errors.js";
import { requirePositiveInteger } from "../utils/validators.js";
import { calculateCartTotal } from "../algorithms/cartTotal.js";

const router = express.Router();

router.use(authMiddleware);

router.get("/", async (req, res, next) => {
  try {
    const cartItems = await prisma.cart.findMany({
      where: { userId: req.user.id },
      include: { foodItem: true },
      orderBy: { createdAt: "desc" }
    });

    const total = calculateCartTotal(cartItems);
    res.json({ items: cartItems, total });
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const { foodItemId, quantity } = req.body;
    requirePositiveInteger(foodItemId, "foodItemId");
    requirePositiveInteger(quantity, "quantity");

    const foodItem = await prisma.foodItem.findUnique({
      where: { id: foodItemId }
    });
    if (!foodItem || !foodItem.isAvailable) {
      throw new ApiError(404, "Food item not found");
    }

    const existing = await prisma.cart.findUnique({
      where: { userId_foodItemId: { userId: req.user.id, foodItemId } }
    });

    if (existing) {
      await prisma.cart.update({
        where: { id: existing.id },
        data: { quantity: existing.quantity + quantity }
      });
    } else {
      await prisma.cart.create({
        data: { userId: req.user.id, foodItemId, quantity }
      });
    }

    const cartItems = await prisma.cart.findMany({
      where: { userId: req.user.id },
      include: { foodItem: true }
    });
    res.status(201).json({ items: cartItems, total: calculateCartTotal(cartItems) });
  } catch (error) {
    next(error);
  }
});

router.patch("/:id", async (req, res, next) => {
  try {
    const cartId = Number(req.params.id);
    const { quantity } = req.body;
    requirePositiveInteger(cartId, "cart id");
    requirePositiveInteger(quantity, "quantity");

    const cartItem = await prisma.cart.findFirst({
      where: { id: cartId, userId: req.user.id }
    });
    if (!cartItem) {
      throw new ApiError(404, "Cart item not found");
    }

    await prisma.cart.update({
      where: { id: cartId },
      data: { quantity }
    });

    const cartItems = await prisma.cart.findMany({
      where: { userId: req.user.id },
      include: { foodItem: true }
    });
    res.json({ items: cartItems, total: calculateCartTotal(cartItems) });
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const cartId = Number(req.params.id);
    requirePositiveInteger(cartId, "cart id");

    const cartItem = await prisma.cart.findFirst({
      where: { id: cartId, userId: req.user.id }
    });
    if (!cartItem) {
      throw new ApiError(404, "Cart item not found");
    }

    await prisma.cart.delete({ where: { id: cartId } });
    const cartItems = await prisma.cart.findMany({
      where: { userId: req.user.id },
      include: { foodItem: true }
    });
    res.json({ items: cartItems, total: calculateCartTotal(cartItems) });
  } catch (error) {
    next(error);
  }
});

export default router;
