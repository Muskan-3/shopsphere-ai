import dotenv from "dotenv";
import mongoose from "mongoose";
import Product from "./models/product.js";

dotenv.config();

const products = [
    {
        title: "Lenovo IdeaPad Slim 5 14",
        description:
            "A versatile 14-inch laptop with an AMD Ryzen 7 processor, 16 GB of memory, and a 512 GB SSD for work, study, and everyday multitasking.",
        price: 79990,
        category: "Laptops",
        image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=900&auto=format&fit=crop&q=85",
        stock: 18,
    },
    {
        title: "ASUS VivoBook 15",
        description:
            "A slim 15.6-inch Full HD laptop with an Intel Core i5 processor, 16 GB of memory, and a 512 GB SSD for dependable daily productivity.",
        price: 58990,
        category: "Laptops",
        image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=900&auto=format&fit=crop&q=85",
        stock: 24,
    },
    {
        title: "Samsung Galaxy S24 5G",
        description:
            "A compact 5G smartphone with a vivid AMOLED display, a versatile triple-camera system, and 256 GB of storage.",
        price: 74999,
        category: "Mobiles",
        image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=900&auto=format&fit=crop&q=85",
        stock: 15,
    },
    {
        title: "OnePlus 12R 5G",
        description:
            "A smooth 5G smartphone with a 120 Hz AMOLED display, fast charging, and 256 GB of storage for entertainment and everyday use.",
        price: 42999,
        category: "Mobiles",
        image: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=900&auto=format&fit=crop&q=85",
        stock: 21,
    },
    {
        title: "Samsung Galaxy Tab S9 FE",
        description:
            "A 10.9-inch tablet with a bright display, included S Pen, and 128 GB of storage for note-taking, streaming, and browsing.",
        price: 39999,
        category: "Tablets",
        image: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=900&auto=format&fit=crop&q=85",
        stock: 12,
    },
    {
        title: "Lenovo Tab P12",
        description:
            "A large-screen 12.7-inch tablet with quad speakers and 128 GB of storage, ideal for video, reading, and family use.",
        price: 29999,
        category: "Tablets",
        image: "https://images.unsplash.com/photo-1561154464-82e9adf32764?w=900&auto=format&fit=crop&q=85",
        stock: 17,
    },
    {
        title: "Apple MacBook Air 13-inch M4",
        description:
            "A lightweight 13-inch MacBook Air with the Apple M4 chip, 16 GB of unified memory, and 256 GB of SSD storage for everyday work and creative tasks.",
        price: 99900,
        category: "Laptops",
        image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=900&auto=format&fit=crop&q=85",
        stock: 10,
    },
    {
        title: "Apple MacBook Pro 14-inch M4",
        description:
            "A 14-inch MacBook Pro with the Apple M4 chip, 16 GB of unified memory, and 512 GB of SSD storage for demanding creative and professional workflows.",
        price: 169900,
        category: "Laptops",
        image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=900&auto=format&fit=crop&q=85",
        stock: 7,
    },
    {
        title: "Apple iPhone 16",
        description:
            "A 6.1-inch iPhone with the A18 chip, a 48 MP main camera, and 128 GB of storage for photography, apps, and everyday use.",
        price: 69900,
        category: "Mobiles",
        image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=900&auto=format&fit=crop&q=85",
        stock: 14,
    },
    {
        title: "Apple iPhone 16 Pro",
        description:
            "A 6.3-inch iPhone with the A18 Pro chip, an advanced triple-camera system, and 256 GB of storage for high-performance mobile photography.",
        price: 129900,
        category: "Mobiles",
        image: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=900&auto=format&fit=crop&q=85",
        stock: 8,
    },
    {
        title: "Apple iPad Air 11-inch M3",
        description:
            "An 11-inch iPad Air with the Apple M3 chip and 128 GB of storage, suited to note-taking, drawing, streaming, and multitasking.",
        price: 59900,
        category: "Tablets",
        image: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=900&auto=format&fit=crop&q=85",
        stock: 11,
    },
    {
        title: "Apple iPad Pro 11-inch M4",
        description:
            "An 11-inch iPad Pro with the Apple M4 chip, an Ultra Retina XDR display, and 256 GB of storage for professional creative work.",
        price: 99900,
        category: "Tablets",
        image: "https://images.unsplash.com/photo-1561154464-82e9adf32764?w=900&auto=format&fit=crop&q=85",
        stock: 6,
    },
];

try {
    if (!process.env.MONGO_URI) {
        throw new Error("MONGO_URI is required to seed products.");
    }

    await mongoose.connect(process.env.MONGO_URI);

    const result = await Product.bulkWrite(
        products.map((product) => ({
            updateOne: {
                filter: { title: product.title },
                update: { $setOnInsert: product },
                upsert: true,
            },
        }))
    );

    console.log(
        `Product seed complete: ${result.upsertedCount} added, ${products.length - result.upsertedCount} already present.`
    );
} catch (error) {
    console.error("Product seeding failed:", error);
    process.exitCode = 1;
} finally {
    await mongoose.disconnect();
}
