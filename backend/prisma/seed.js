import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const foodItems = [
  {
    name: "Margherita Pizza",
    description: "Classic pizza with tomato, mozzarella, and basil.",
    price: 12.5,
    category: "Pizza"
  },
  {
    name: "Chicken Burger",
    description: "Grilled chicken burger with lettuce and sauce.",
    price: 9.99,
    category: "Burgers"
  },
  {
    name: "Veggie Burger",
    description: "Plant-based patty burger with fresh veggies.",
    price: 8.99,
    category: "Burgers"
  },
  {
    name: "Pasta Alfredo",
    description: "Creamy alfredo pasta with parmesan cheese.",
    price: 11.0,
    category: "Pasta"
  },
  {
    name: "Caesar Salad",
    description: "Romaine lettuce, croutons, parmesan, caesar dressing.",
    price: 7.5,
    category: "Salads"
  },
  {
    name: "Chocolate Brownie",
    description: "Warm chocolate brownie with rich cocoa flavor.",
    price: 5.0,
    category: "Desserts"
  },
  {
    name: "Pepperoni Pizza",
    description: "Pizza loaded with pepperoni and mozzarella.",
    price: 13.5,
    category: "Pizza"
  }
];

async function main() {
  const adminPassword = await bcrypt.hash("admin123", 10);
  await prisma.user.upsert({
    where: { email: "admin@foodhub.com" },
    update: {},
    create: {
      name: "Admin",
      email: "admin@foodhub.com",
      password: adminPassword,
      role: "ADMIN"
    }
  });

  await prisma.foodItem.createMany({
    data: foodItems,
    skipDuplicates: true
  });
  console.log("Seeded admin + food items.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
