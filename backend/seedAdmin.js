const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const seedAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        const adminEmail = 'premjadhav47229@gmail.com';
        const adminExists = await User.findOne({ email: adminEmail });

        if (adminExists) {
            console.log('Admin already exists. Updating password...');
            adminExists.password = 'pass123';
            adminExists.isAdmin = true;
            await adminExists.save();
        } else {
            await User.create({
                name: 'Prem Jadhav',
                email: adminEmail,
                password: 'pass123',
                isAdmin: true
            });
            console.log('Admin user created successfully!');
        }

        process.exit();
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
};

seedAdmin();
