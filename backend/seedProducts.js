const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Product = require('./models/Product');

dotenv.config();

const products = [
    { name: 'Gojo Satoru Anime Keychain', price: 299, description: 'Premium anime collection keychain', image: 'assets/Pic1.png', category: 'Anime' },
    { name: 'Personalized Photo Keychain', price: 349, description: 'Custom photo printed keychain', image: 'assets/Pic2.png', category: 'Photo' },
    { name: 'Custom Name Metal Keychain', price: 199, description: 'High-quality metal name keychain', image: 'assets/Pic3.png', category: 'Metal' },
    { name: 'Glowing LED Heart Keychain', price: 499, description: 'Beautiful glowing LED heart keychain', image: 'assets/Pic4.png', category: 'LED' },
    { name: 'Premium Leather Keychain', price: 150, description: 'Elegant leather keychain for daily use', image: 'assets/Pic5.png', category: 'Leather' },
    { name: 'Keynova Special Edition 6', price: 299, description: 'Special edition keychain from KeyNova', image: 'assets/Pic6.jpeg', category: 'Special' },
    { name: 'Keynova Special Edition 7', price: 299, description: 'Special edition keychain from KeyNova', image: 'assets/Pic7.jpeg', category: 'Special' },
    { name: 'Keynova Special Edition 8', price: 299, description: 'Special edition keychain from KeyNova', image: 'assets/Pic8.jpeg', category: 'Special' },
    { name: 'Keynova Special Edition 9', price: 299, description: 'Special edition keychain from KeyNova', image: 'assets/Pic9.jpeg', category: 'Special' },
    { name: 'Keynova Special Edition 10', price: 299, description: 'Special edition keychain from KeyNova', image: 'assets/Pic10.jpeg', category: 'Special' },
    { name: 'Keynova Special Edition 11', price: 299, description: 'Special edition keychain from KeyNova', image: 'assets/Pic11.jpeg', category: 'Special' },
    { name: 'Keynova Special Edition 12', price: 299, description: 'Special edition keychain from KeyNova', image: 'assets/Pic12.jpeg', category: 'Special' },
    { name: 'Keynova Special Edition 13', price: 299, description: 'Special edition keychain from KeyNova', image: 'assets/Pic13.jpeg', category: 'Special' },
    { name: 'Keynova Special Edition 14', price: 299, description: 'Special edition keychain from KeyNova', image: 'assets/Pic14.jpeg', category: 'Special' },
    { name: 'Keynova Special Edition 15', price: 299, description: 'Special edition keychain from KeyNova', image: 'assets/Pic15.jpeg', category: 'Special' },
    { name: 'Keynova Special Edition 16', price: 299, description: 'Special edition keychain from KeyNova', image: 'assets/Pic16.jpeg', category: 'Special' }
];

const seedProducts = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        // Optional: Clear existing products to avoid duplicates during seeding
        // await Product.deleteMany({}); 

        for (const p of products) {
            const exists = await Product.findOne({ image: p.image });
            if (!exists) {
                await Product.create(p);
                console.log(`Created: ${p.name}`);
            } else {
                console.log(`Skipped (already exists): ${p.name}`);
            }
        }

        console.log('Seeding complete!');
        process.exit();
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
};

seedProducts();
