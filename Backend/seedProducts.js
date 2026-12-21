import "./config/env.js";
import mongoose from "mongoose";
import connectDB from "./config/db.js";
import Product from "./models/product.js";

// Product photos are representative of the category, not of the exact model.
const photo = (id) =>
    `https://images.unsplash.com/photo-${id}?w=900&auto=format&fit=crop&q=85`;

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

    // Laptops
    {
        title: "HP Victus 15 Gaming Laptop",
        description:
            "A 15.6-inch 144 Hz gaming laptop with an AMD Ryzen 5 processor, NVIDIA RTX 3050 graphics, 16 GB of memory, and a 512 GB SSD. A good first machine for esports titles and college work.",
        price: 64990,
        category: "Laptops",
        image: photo("1603302576837-37561b2e2302"),
        stock: 14,
    },
    {
        title: "ASUS TUF Gaming A15",
        description:
            "A military-grade tough gaming laptop with an AMD Ryzen 7 processor, NVIDIA RTX 4050 graphics, and a 15.6-inch 144 Hz display for smooth AAA gaming and video editing.",
        price: 82990,
        category: "Laptops",
        image: photo("1525547719571-a2d4ac8945e2"),
        stock: 11,
    },
    {
        title: "Dell XPS 13",
        description:
            "A premium 13.4-inch ultrabook with an Intel Core Ultra 7 processor, 16 GB of memory, and a 512 GB SSD in a slim aluminium body, made for frequent travellers and business users.",
        price: 149990,
        category: "Laptops",
        image: photo("1593642632823-8f785ba67e45"),
        stock: 6,
    },
    {
        title: "Acer Aspire Lite 15",
        description:
            "An affordable 15.6-inch Full HD laptop with an AMD Ryzen 5 processor, 16 GB of memory, and a 512 GB SSD, suited to students who need a light machine for notes, browsing, and coding.",
        price: 34990,
        category: "Laptops",
        image: photo("1484788984921-03950022c9ef"),
        stock: 28,
    },

    // Mobiles
    {
        title: "Apple iPhone 15",
        description:
            "A 6.1-inch iPhone with the A16 Bionic chip, Dynamic Island, a 48 MP main camera, and USB-C charging for everyday photography and social media.",
        price: 59900,
        category: "Mobiles",
        image: photo("1580910051074-3eb694886505"),
        stock: 18,
    },
    {
        title: "Samsung Galaxy S24 Ultra 5G",
        description:
            "A 6.8-inch flagship with a titanium frame, built-in S Pen, 200 MP camera, and Snapdragon 8 Gen 3 chip for power users and mobile photographers.",
        price: 99999,
        category: "Mobiles",
        image: photo("1610945265064-0e34e5519bbf"),
        stock: 8,
    },
    {
        title: "Nothing Phone (2a)",
        description:
            "A 6.7-inch 120 Hz AMOLED phone with a Dimensity 7200 Pro chip, dual 50 MP cameras, and the Glyph light interface for buyers who want something distinctive under 25,000 rupees.",
        price: 23999,
        category: "Mobiles",
        image: photo("1601784551446-20c9e07cdbdb"),
        stock: 22,
    },
    {
        title: "iQOO Neo 9 Pro 5G",
        description:
            "A performance phone with a Snapdragon 8 Gen 2 chip, a 144 Hz AMOLED display, and 120 W charging, tuned for BGMI and other competitive mobile games.",
        price: 35999,
        category: "Mobiles",
        image: photo("1601784551446-20c9e07cdbdb"),
        stock: 12,
    },

    // Tablets
    {
        title: "Apple iPad 10th Generation",
        description:
            "A 10.9-inch Liquid Retina iPad with the A14 Bionic chip, 64 GB of storage, and USB-C for students who take notes, read, and stream lectures.",
        price: 34900,
        category: "Tablets",
        image: photo("1587033411391-5d9e51cce126"),
        stock: 16,
    },
    {
        title: "Samsung Galaxy Tab A9+",
        description:
            "An 11-inch 90 Hz tablet with quad speakers, a Snapdragon 695 chip, and a 7040 mAh battery for family streaming and online classes on a budget.",
        price: 20999,
        category: "Tablets",
        image: photo("1589739900243-4b52cd9b104e"),
        stock: 21,
    },
    {
        title: "Xiaomi Pad 6",
        description:
            "An 11-inch 2.8K tablet with a 144 Hz display, a Snapdragon 870 chip, and an 8840 mAh battery that handles gaming, multitasking, and movies equally well.",
        price: 26999,
        category: "Tablets",
        image: photo("1542751110-97427bbecf20"),
        stock: 15,
    },

    // Headphones
    {
        title: "Sony WH-1000XM5",
        description:
            "Premium wireless over-ear headphones with industry-leading noise cancellation, eight microphones, and up to 30 hours of battery life for flights, commutes, and focused work.",
        price: 29990,
        category: "Headphones",
        image: photo("1618366712010-f4ae9c647dcb"),
        stock: 12,
    },
    {
        title: "Apple AirPods Pro (2nd generation)",
        description:
            "True wireless earbuds with the H2 chip, active noise cancellation, Adaptive Audio, and a USB-C charging case for up to 30 hours of total listening with an iPhone.",
        price: 24900,
        category: "Headphones",
        image: photo("1572569511254-d8f925fe2cbb"),
        stock: 15,
    },
    {
        title: "boAt Airdopes 141",
        description:
            "Budget true wireless earbuds with 8 mm drivers, a low-latency gaming mode, and up to 42 hours of total playback for workouts and everyday listening.",
        price: 1299,
        category: "Headphones",
        image: photo("1606220945770-b5b6c2c55bf1"),
        stock: 40,
    },
    {
        title: "HyperX Cloud II Gaming Headset",
        description:
            "A wired gaming headset with 53 mm drivers, virtual 7.1 surround sound, memory foam cushions, and a detachable noise-cancelling mic for PC and console players.",
        price: 7990,
        category: "Headphones",
        image: photo("1583394838336-acd977736f90"),
        stock: 14,
    },
    {
        title: "Audio-Technica ATH-M50x",
        description:
            "Closed-back wired studio headphones with 45 mm large-aperture drivers and detachable cables, trusted for music production, mixing, and podcast editing.",
        price: 12990,
        category: "Headphones",
        image: photo("1572536147248-ac59a8abfa4b"),
        stock: 10,
    },

    // Smartwatches
    {
        title: "Apple Watch Series 9 GPS 45mm",
        description:
            "A smartwatch with the S9 chip, a bright 2000-nit always-on display, ECG, and the double tap gesture for iPhone users who track health and workouts.",
        price: 41900,
        category: "Smartwatches",
        image: photo("1546868871-7041f2a55e12"),
        stock: 9,
    },
    {
        title: "Samsung Galaxy Watch6 44mm",
        description:
            "A Wear OS smartwatch with a sapphire crystal AMOLED display, body composition analysis, and advanced sleep coaching for Android users focused on wellness.",
        price: 27999,
        category: "Smartwatches",
        image: photo("1557438159-51eec7a6c9e8"),
        stock: 11,
    },
    {
        title: "Amazfit GTR 4",
        description:
            "A round 1.43-inch AMOLED smartwatch with dual-band GPS, more than 150 sports modes, and up to 14 days of battery life for runners and trekkers.",
        price: 16999,
        category: "Smartwatches",
        image: photo("1523275335684-37898b6baf30"),
        stock: 13,
    },
    {
        title: "Fitbit Charge 6",
        description:
            "A slim fitness tracker with built-in GPS, continuous heart rate tracking, Google Maps and Wallet support, and up to 7 days of battery life for gym and running routines.",
        price: 14999,
        category: "Smartwatches",
        image: photo("1510017803434-a899398421b3"),
        stock: 16,
    },
    {
        title: "Noise ColorFit Pro 5",
        description:
            "A 1.85-inch AMOLED smartwatch with Bluetooth calling, SpO2 and stress tracking, and up to 7 days of battery life for stylish everyday fitness.",
        price: 3499,
        category: "Smartwatches",
        image: photo("1617043786394-f977fa12eddf"),
        stock: 30,
    },

    // Cameras
    {
        title: "Canon EOS 1500D DSLR with 18-55mm Lens",
        description:
            "A 24.1 MP APS-C DSLR with an optical viewfinder, Full HD video, and Wi-Fi sharing, an ideal starter kit for photography students.",
        price: 43995,
        category: "Cameras",
        image: photo("1502920917128-1aa500764cbd"),
        stock: 13,
    },
    {
        title: "Nikon D7500 DSLR with 18-140mm Lens",
        description:
            "A 20.9 MP DSLR with 8 fps continuous shooting, 51-point autofocus, and 4K video for wildlife and sports enthusiasts.",
        price: 94990,
        category: "Cameras",
        image: photo("1564466809058-bf4114d55352"),
        stock: 6,
    },
    {
        title: "Sony Alpha ZV-E10 with 16-50mm Lens",
        description:
            "A 24.2 MP interchangeable-lens vlogging camera with a side-opening touchscreen, Product Showcase mode, and a directional 3-capsule mic for YouTubers.",
        price: 61990,
        category: "Cameras",
        image: photo("1516035069371-29a1b244cc32"),
        stock: 12,
    },
    {
        title: "Fujifilm X100VI",
        description:
            "A premium 40.2 MP compact camera with a fixed 23 mm f/2 lens, in-body stabilisation, and 20 film simulation modes for street and travel photography.",
        price: 159999,
        category: "Cameras",
        image: photo("1510127034890-ba27508e9f1c"),
        stock: 5,
    },
    {
        title: "Polaroid Now Generation 2",
        description:
            "An autofocus instant camera with a two-lens system, self-timer, and double exposure mode that prints classic i-Type photos at parties and weddings.",
        price: 12999,
        category: "Cameras",
        image: photo("1526170375885-4d8ecf77b99f"),
        stock: 10,
    },

    // Monitors
    {
        title: "LG UltraGear 24GN65R 24-inch",
        description:
            "A 23.8-inch Full HD IPS gaming monitor with a 144 Hz refresh rate, 1 ms response time, and AMD FreeSync Premium for competitive FPS players.",
        price: 12499,
        category: "Monitors",
        image: photo("1616763355548-1b606f439f86"),
        stock: 22,
    },
    {
        title: "Samsung Odyssey G5 34-inch Curved",
        description:
            "A 34-inch ultra-wide WQHD gaming monitor with a 1000R curve, 165 Hz refresh rate, and HDR10 for immersive racing games and wide multitasking.",
        price: 34999,
        category: "Monitors",
        image: photo("1593640495253-23196b27a87f"),
        stock: 8,
    },
    {
        title: "Dell S2721QS 27-inch 4K",
        description:
            "A 27-inch 4K UHD IPS monitor with 99% sRGB coverage, built-in speakers, and a height-adjustable stand for designers and home offices.",
        price: 28999,
        category: "Monitors",
        image: photo("1586210579191-33b45e38fa2c"),
        stock: 12,
    },
    {
        title: "BenQ GW2480 24-inch",
        description:
            "A 23.8-inch Full HD IPS monitor with Brightness Intelligence and low blue light technology that keeps eyes comfortable during long study or office hours.",
        price: 9490,
        category: "Monitors",
        image: photo("1614624532983-4ce03382d63d"),
        stock: 29,
    },
    {
        title: "ASUS ProArt PA278QV 27-inch",
        description:
            "A 27-inch WQHD IPS monitor, factory calibrated to Delta E under 2 with 100% sRGB coverage, for photo editors and graphic designers.",
        price: 26999,
        category: "Monitors",
        image: photo("1619953942547-233eab5a70d6"),
        stock: 10,
    },

    // Accessories
    {
        title: "Mi Power Bank 3i 20000mAh",
        description:
            "A 20,000 mAh power bank with 18 W fast charging and triple output ports that keeps phones and earbuds running through long train journeys.",
        price: 2199,
        category: "Accessories",
        image: photo("1609091839311-d5365f9ff1c5"),
        stock: 39,
    },
    {
        title: "Apple 70W USB-C Power Adapter",
        description:
            "A compact 70 W USB-C charger that fast charges a MacBook Air, iPad, or iPhone, useful as a spare for the office or travel.",
        price: 5800,
        category: "Accessories",
        image: photo("1583863788434-e58a36330cf0"),
        stock: 18,
    },
    {
        title: "Seagate BarraCuda 2TB Internal Hard Drive",
        description:
            "A 3.5-inch 2 TB SATA hard drive with a 7200 RPM spindle speed and 256 MB cache for storing games, videos, and backups in a desktop PC.",
        price: 5499,
        category: "Accessories",
        image: photo("1531492746076-161ca9bcad58"),
        stock: 20,
    },
    {
        title: "Lenovo B210 Casual Laptop Backpack",
        description:
            "A lightweight, water-repellent backpack that fits laptops up to 15.6 inches, with a padded compartment for students and office commuters.",
        price: 1199,
        category: "Accessories",
        image: photo("1553062407-98eeb64c6a62"),
        stock: 33,
    },
    {
        title: "Logitech G304 LIGHTSPEED Wireless Mouse",
        description:
            "A wireless gaming mouse with a 12,000 DPI HERO sensor, 1 ms LIGHTSPEED response, and up to 250 hours of play from one AA battery.",
        price: 2995,
        category: "Accessories",
        image: photo("1527814050087-3793815479db"),
        stock: 31,
    },
];

try {
    await connectDB();

    // Only insert titles that are not in the database yet. Existing products are
    // never written to, so prices or stock edited in the admin page are kept.
    const existing = new Set(
        await Product.distinct("title", {
            title: { $in: products.map((product) => product.title) },
        })
    );
    const missing = products.filter((product) => !existing.has(product.title));

    await Product.insertMany(missing);

    console.log(
        `Product seed complete: ${missing.length} added, ${products.length - missing.length} skipped (title already exists).`
    );
} catch (error) {
    console.error("Product seeding failed:", error.message);
    process.exitCode = 1;
} finally {
    await mongoose.disconnect();
}
