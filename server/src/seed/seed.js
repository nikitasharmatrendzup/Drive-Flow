import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { validateEnv } from '../config/env.js';
import { Coupon } from '../models/Coupon.js';
import { Setting } from '../models/Setting.js';
import { User } from '../models/User.js';
import { Vehicle } from '../models/Vehicle.js';

const seedVehicles = [
  {
    legacyId: 'v1',
    name: 'Tesla Model 3',
    category: 'Electric',
    pricePerDay: 85,
    image: 'https://images.unsplash.com/photo-1560958089-b8a1929cea89?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    transmission: 'Automatic',
    seats: 5,
    fuelType: 'Electric',
    description: 'Experience the future of driving with the Tesla Model 3. Features autopilot capabilities, a minimalist interior, and instant acceleration.',
    features: ['Autopilot', 'Navigation', 'Bluetooth', 'Backup Camera', 'Heated Seats'],
  },
  {
    legacyId: 'v2',
    name: 'BMW 3 Series',
    category: 'Luxury',
    pricePerDay: 110,
    image: 'https://images.unsplash.com/photo-1555215695-3004980ad54e?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    transmission: 'Automatic',
    seats: 5,
    fuelType: 'Gasoline',
    description: 'The iconic sports sedan offering a perfect blend of performance, luxury, and technology. Ideal for business trips or a weekend getaway.',
    features: ['Leather Seats', 'Sunroof', 'Premium Audio', 'Apple CarPlay', 'Parking Sensors'],
  },
  {
    legacyId: 'v3',
    name: 'Honda Civic',
    category: 'Sedan',
    pricePerDay: 45,
    image: 'https://images.unsplash.com/photo-1590362891991-f776e747a588?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    transmission: 'Automatic',
    seats: 5,
    fuelType: 'Gasoline',
    description: 'Reliable, fuel-efficient, and comfortable. The Honda Civic is the perfect companion for city driving and long road trips alike.',
    features: ['Bluetooth', 'Backup Camera', 'Cruise Control', 'Lane Assist'],
  },
  {
    legacyId: 'v4',
    name: 'Toyota RAV4',
    category: 'SUV',
    pricePerDay: 70,
    image: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=800&q=80',
    transmission: 'Automatic',
    seats: 5,
    fuelType: 'Hybrid',
    description: 'A versatile hybrid SUV with plenty of cargo space, excellent fuel economy, and all-wheel-drive capability for your adventures.',
    features: ['All-Wheel Drive', 'Bluetooth', 'Backup Camera', 'Spacious Cargo', 'Lane Assist'],
  },
  {
    legacyId: 'v5',
    name: 'Ford Mustang GT',
    category: 'Sports',
    pricePerDay: 130,
    image: 'https://images.unsplash.com/photo-1584345604476-8ec5e12e42dd?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    transmission: 'Manual',
    seats: 4,
    fuelType: 'Gasoline',
    description: 'Feel the thrill of the V8 engine in this classic American muscle car. A manual transmission ensures a truly engaging driving experience.',
    features: ['V8 Engine', 'Leather Seats', 'Premium Audio', 'Backup Camera'],
  },
  {
    legacyId: 'v6',
    name: 'Hyundai Elantra',
    category: 'Economy',
    pricePerDay: 40,
    image: 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=800&q=80',
    transmission: 'Automatic',
    seats: 5,
    fuelType: 'Gasoline',
    description: 'Compact, efficient, and packed with modern tech features. The Elantra is a smart choice for budget-conscious travelers.',
    features: ['Bluetooth', 'Apple CarPlay', 'Android Auto', 'Backup Camera'],
  },
  {
    legacyId: 'v7',
    name: 'Porsche Macan',
    category: 'SUV',
    pricePerDay: 160,
    image: 'https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&w=800&q=80',
    transmission: 'Automatic',
    seats: 5,
    fuelType: 'Gasoline',
    description: 'A sports car in an SUV body. The Porsche Macan delivers thrilling performance alongside premium comfort and versatility.',
    features: ['All-Wheel Drive', 'Leather Seats', 'Navigation', 'Sunroof', 'Premium Audio'],
  },
  {
    legacyId: 'v8',
    name: 'Chevrolet Tahoe',
    category: 'SUV',
    pricePerDay: 115,
    image: 'https://images.unsplash.com/photo-1559416523-140ddc3d238c?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    transmission: 'Automatic',
    seats: 7,
    fuelType: 'Gasoline',
    description: 'Need room for the whole family? The Chevy Tahoe seats up to 7 comfortably with massive cargo space for long road trips.',
    features: ['3rd Row Seating', 'Rear Climate Control', 'Bluetooth', 'Backup Camera', 'Towing Capacity'],
  },
  {
    legacyId: 'v9',
    name: 'Volkswagen Golf',
    category: 'Economy',
    pricePerDay: 50,
    image: 'https://images.unsplash.com/photo-1609521263047-f8f205293f24?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    transmission: 'Manual',
    seats: 5,
    fuelType: 'Gasoline',
    description: 'A fun-to-drive compact hatchback that fits easily into tight parking spaces while offering surprising interior room.',
    features: ['Bluetooth', 'Backup Camera', 'Apple CarPlay', 'Foldable Rear Seats'],
  },
  {
    legacyId: 'v10',
    name: 'Mercedes-Benz S-Class',
    category: 'Luxury',
    pricePerDay: 250,
    image: 'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    transmission: 'Automatic',
    seats: 5,
    fuelType: 'Gasoline',
    description: 'The pinnacle of automotive luxury. Arrive in style and ultimate comfort with cutting-edge technology and a remarkably smooth ride.',
    features: ['Massage Seats', 'Panoramic Roof', 'Burmester Audio', 'Ambient Lighting', 'Air Suspension'],
  },
  {
    legacyId: 'v11',
    name: 'Polestar 2',
    category: 'Electric',
    pricePerDay: 95,
    image: 'https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&w=800&q=80',
    transmission: 'Automatic',
    seats: 5,
    fuelType: 'Electric',
    description: 'A pure electric fastback with avant-garde design and Google built-in. An exceptional EV experience with dynamic performance.',
    features: ['Google Built-in', 'Navigation', 'Heated Seats', '360 Camera', 'Premium Audio'],
  },
  {
    legacyId: 'v12',
    name: 'Audi A4',
    category: 'Sedan',
    pricePerDay: 90,
    image: 'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    transmission: 'Automatic',
    seats: 5,
    fuelType: 'Gasoline',
    description: 'Elegant design meets engaging driving dynamics. The Audi A4 offers a sophisticated cabin and reliable Quattro all-wheel drive.',
    features: ['Quattro AWD', 'Leather Seats', 'Sunroof', 'Apple CarPlay', 'Virtual Cockpit'],
  },
];

const seedCoupons = [
  {
    code: 'WELCOME10',
    type: 'percentage',
    discount: 10,
    minAmount: 100,
    expiryDate: new Date('2027-12-31T23:59:59.000Z'),
    active: true,
  },
  {
    code: 'MINUS50',
    type: 'fixed',
    discount: 50,
    minAmount: 200,
    expiryDate: new Date('2027-12-31T23:59:59.000Z'),
    active: true,
  },
];

const seedDatabase = async () => {
  try {
    validateEnv();
    await connectDB();

    // 1. Seed Vehicles (upsert by legacyId)
    for (const vehicleData of seedVehicles) {
      await Vehicle.findOneAndUpdate(
        { legacyId: vehicleData.legacyId },
        { $set: vehicleData },
        { upsert: true, new: true, runValidators: true }
      );
    }
    console.log(`Seeded ${seedVehicles.length} vehicles (USD rates, Mustang GT -> Sports).`);

    // 2. Seed Coupons
    for (const couponData of seedCoupons) {
      await Coupon.findOneAndUpdate(
        { code: couponData.code },
        { $setOnInsert: couponData },
        { upsert: true, new: true, runValidators: true }
      );
    }
    console.log(`Seeded ${seedCoupons.length} coupons.`);

    // 3. Seed Global Settings (USD & 10% tax)
    await Setting.getSingleton();
    console.log('Verified global settings (currency=USD, taxRate=10%).');

    // 4. Optional Seed Admin User (only when SEED_ADMIN_PASSWORD is supplied in .env)
    const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@driveflow.com';
    const adminName = process.env.SEED_ADMIN_NAME || 'DriveFlow Admin';
    const adminPassword = process.env.SEED_ADMIN_PASSWORD;

    if (adminPassword) {
      const existingAdmin = await User.findOne({ email: adminEmail.toLowerCase() });
      if (!existingAdmin) {
        await User.create({
          name: adminName,
          email: adminEmail,
          password: adminPassword,
          role: 'admin',
          status: 'Active',
        });
        console.log(`Created admin user for ${adminEmail}.`);
      } else {
        console.log(`Admin user ${adminEmail} already exists.`);
      }
    } else {
      console.log('Skipped admin user creation (set SEED_ADMIN_PASSWORD in server/.env to seed admin).');
    }

    await mongoose.disconnect();
    console.log('Seed completed cleanly.');
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exit(1);
  }
};

seedDatabase();
