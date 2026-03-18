import express from "express";
import { prisma } from "../config/prisma.js";
import { authMiddleware } from "../middleware/auth.js";
import { ApiError } from "../utils/errors.js";
import { calculateCartTotal } from "../algorithms/cartTotal.js";
import { recommendFoodByTopCategory } from "../algorithms/recommendation.js";

const router = express.Router();

router.use(authMiddleware);

router.post("/", async (req, res, next) => {
  try {
    const cartItems = await prisma.cart.findMany({
      where: { userId: req.user.id },
      include: { foodItem: true }
    });
    if (cartItems.length === 0) {
      throw new ApiError(400, "Cart is empty");
    }

    const total = calculateCartTotal(cartItems);

    const createdOrder = await prisma.$transaction(async (tx) => {
      const order = await tx.order.create({
        data: { userId: req.user.id, total }
      });

      await tx.orderItem.createMany({
        data: cartItems.map((item) => ({
          orderId: order.id,
          foodItemId: item.foodItemId,
          foodName: item.foodItem.name,
          category: item.foodItem.category,
          quantity: item.quantity,
          priceAtPurchase: item.foodItem.price
        }))
      });

      await tx.cart.deleteMany({ where: { userId: req.user.id } });

      return tx.order.findUnique({
        where: { id: order.id },
        include: { items: true }
      });
    });

    const previousOrders = await prisma.order.findMany({
      where: { userId: req.user.id },
      include: { items: true },
      orderBy: { createdAt: "desc" }
    });
    const availableFoodItems = await prisma.foodItem.findMany({
      where: { isAvailable: true }
    });
    const recommendations = recommendFoodByTopCategory(previousOrders, availableFoodItems);

    res.status(201).json({
      message: "Order placed successfully",
      order: createdOrder,
      recommendations
    });
  } catch (error) {
    next(error);
  }
});

router.get("/history", async (req, res, next) => {
  try {
    const orders = await prisma.order.findMany({
      where: { userId: req.user.id },
      include: { items: true },
      orderBy: { createdAt: "desc" }
    });
    res.json(orders);
  } catch (error) {
    next(error);
  }
});

router.get("/recommendations", async (req, res, next) => {
  try {
    const previousOrders = await prisma.order.findMany({
      where: { userId: req.user.id },
      include: { items: true },
      orderBy: { createdAt: "desc" }
    });
    const availableFoodItems = await prisma.foodItem.findMany({
      where: { isAvailable: true }
    });
    const recommendations = recommendFoodByTopCategory(previousOrders, availableFoodItems);
    res.json(recommendations);
  } catch (error) {
    next(error);
  }
});

export default router;
