const User = require('../models/User');
const MenuItem = require('../models/MenuItem');
const Order = require('../models/Order');
const Reservation = require('../models/Reservation');

const KOLKATA_MENU_SEED = [
  // Cha & Filter Kaapi
  {
    name: 'Kullad Masala Chai',
    bengaliTag: 'মাটির ভাঁড়ে মশলা চা',
    category: 'Cha & Filter Kaapi',
    description: 'Slow-brewed Assam CTC simmered with crushed green cardamom, ginger & Assam cinnamon in a toasted clay bhar.',
    price: 75,
    isVeg: true,
    isBestseller: true,
    spiceLevel: 'Mild',
    image: '/assets/images/food/kullad-masala-chai.jpg'
  },
  {
    name: 'Darjeeling First Flush Pot',
    bengaliTag: 'দার্জিলিং ফার্স্ট ফ্লাশ',
    category: 'Cha & Filter Kaapi',
    description: 'Delicate Makaibari estate whole-leaf tea steeped in a porcelain pot with subtle floral muscatel notes.',
    price: 140,
    isVeg: true,
    isBestseller: false,
    spiceLevel: 'Mild',
    image: '/assets/images/food/darjeeling-first-flush-pot.jpg'
  },
  {
    name: 'Gondhoraj Lebu Iced Tea',
    bengaliTag: 'গন্ধরাজ লেবুর আইসড টি',
    category: 'Cha & Filter Kaapi',
    description: 'Chilled Nilgiri brew infused with aromatic Bengal Gondhoraj lime zest, mint leaves & raw cane sugar.',
    price: 135,
    isVeg: true,
    isBestseller: true,
    spiceLevel: 'Mild',
    image: '/assets/images/food/gondhoraj-lebu-iced-tea.jpg'
  },
  {
    name: 'Madras Brass Filter Kaapi',
    bengaliTag: 'ফিল্টার কফি',
    category: 'Cha & Filter Kaapi',
    description: '80:20 Chikmagalur peaberry & chicory decoction frothed in traditional brass davara-tumbler.',
    price: 110,
    isVeg: true,
    isBestseller: true,
    spiceLevel: 'Mild',
    image: '/assets/images/food/madras-brass-filter-kaapi.jpg'
  },
  {
    name: 'Nolen Gur Cold Brew',
    bengaliTag: 'নলেন গুড় কোল্ড ব্রু',
    category: 'Cha & Filter Kaapi',
    description: '18-hour steeped Arabica cold brew sweetened with seasonal Bengal date-palm jaggery syrup over ice.',
    price: 185,
    isVeg: true,
    isBestseller: false,
    spiceLevel: 'Sweet',
    image: '/assets/images/food/nolen-gur-cold-brew.jpg'
  },

  // Kolkata Bites & Toasties
  {
    name: 'Gondhoraj Chicken Cutlet',
    bengaliTag: 'গন্ধরাজ চিকেন কাটলেট',
    category: 'Kolkata Bites & Toasties',
    description: 'Heritage cabin-style crumb-fried chicken cutlet fragrant with Gondhoraj lime leaf, served with kasundi & salad.',
    price: 260,
    isVeg: false,
    isBestseller: true,
    spiceLevel: 'Medium',
    image: '/assets/images/food/gondhoraj-chicken-cutlet.jpg'
  },
  {
    name: 'Bhetki Fish Kabiraji',
    bengaliTag: 'ভেটকি মাছের কবিরাজি',
    category: 'Kolkata Bites & Toasties',
    description: 'Fresh Kolkata Bhetki fillet wrapped in lacy golden egg-netting, paired with pungent mustard kasundi.',
    price: 340,
    isVeg: false,
    isBestseller: true,
    spiceLevel: 'Kolkata Classic',
    image: '/assets/images/food/bhetki-fish-kabiraji.jpg'
  },
  {
    name: 'Kasundi Paneer Tikka Toastie',
    bengaliTag: 'কাসুন্দি পনির টোস্ট',
    category: 'Kolkata Bites & Toasties',
    description: 'Char-grilled malai paneer tossed in Bengal mustard kasundi, caramelized onions & cheddar on sourdough.',
    price: 220,
    isVeg: true,
    isBestseller: true,
    spiceLevel: 'Medium',
    image: '/assets/images/food/kasundi-paneer-tikka-toastie.jpg'
  },
  {
    name: 'Aloo Posto Croquettes',
    bengaliTag: 'আলু পোস্ত ক্রোকেট',
    category: 'Kolkata Bites & Toasties',
    description: 'Crisp poppy-seed & spiced potato bites with green chilli mayo and pickled red onions.',
    price: 195,
    isVeg: true,
    isBestseller: false,
    spiceLevel: 'Mild',
    image: '/assets/images/food/aloo-posto-croquettes.jpg'
  },
  {
    name: 'Ballygunge Keema Ghugni & Pav',
    bengaliTag: 'কিমা ঘুগনি ও পাও',
    category: 'Kolkata Bites & Toasties',
    description: 'Slow-cooked yellow-pea ghugni finished with spiced mutton keema, bhaja moshla & toasted buttered pav.',
    price: 245,
    isVeg: false,
    isBestseller: false,
    spiceLevel: 'Kolkata Classic',
    image: '/assets/images/food/ballygunge-keema-ghugni-pav.jpg'
  },
  {
    name: 'Chilli Cheese Beguni Bruschetta',
    bengaliTag: 'বেগুনি ব্রুশেটা',
    category: 'Kolkata Bites & Toasties',
    description: 'Crispy gram-flour aubergine medallions topped with roasted garlic tomato chutney and melted mozzarella.',
    price: 175,
    isVeg: true,
    isBestseller: false,
    spiceLevel: 'Medium',
    image: '/assets/images/food/chilli-cheese-beguni-bruschetta.jpg'
  },

  // Hearty Mains & Bowls
  {
    name: 'Kosha Mangsho & Luchi Platter',
    bengaliTag: 'কষা মাংস ও লুচি',
    category: 'Hearty Mains & Bowls',
    description: 'Velvety slow-braised Bengal mutton curry with caramelized onions & whole spices, served with 4 puffy luchis.',
    price: 420,
    isVeg: false,
    isBestseller: true,
    spiceLevel: 'Kolkata Classic',
    image: '/assets/images/food/kosha-mangsho-luchi.jpg'
  },
  {
    name: 'Chholar Dal & Radha Ballavi',
    bengaliTag: 'ছোলার ডাল ও রাধাবল্লভী',
    category: 'Hearty Mains & Bowls',
    description: 'Sweet-spiced Bengal gram lentil studded with toasted coconut & cashews alongside 3 stuffed urad-dal puris.',
    price: 210,
    isVeg: true,
    isBestseller: true,
    spiceLevel: 'Mild',
    image: '/assets/images/food/chholar-dal-radha-ballavi.jpg'
  },
  {
    name: 'Dakbungalow Chicken & Gobindobhog Rice',
    bengaliTag: 'ডাকবাংলো চিকেন',
    category: 'Hearty Mains & Bowls',
    description: 'Colonial-era heritage chicken & egg curry cooked with roasted spices, served with fragrant Gobindobhog rice.',
    price: 380,
    isVeg: false,
    isBestseller: false,
    spiceLevel: 'Kolkata Classic',
    image: '/assets/images/food/dakbungalow-chicken-rice.jpg'
  },
  {
    name: 'Kolkata Royal Chicken Biryani',
    bengaliTag: 'কলকাতা চিকেন বিরিয়ানি',
    category: 'Hearty Mains & Bowls',
    description: 'Saffron-kissed basmati dum biryani with tender chicken, golden Kolkata aloo, boiled egg & rose-water raita.',
    price: 360,
    isVeg: false,
    isBestseller: true,
    spiceLevel: 'Medium',
    image: '/assets/images/food/kolkata-royal-chicken-biryani.jpg'
  },
  {
    name: 'Darjeeling Veg Thukpa Bowl',
    bengaliTag: 'দার্জিলিং থুকপা',
    category: 'Hearty Mains & Bowls',
    description: 'Steaming Himalayan noodle soup with crunchy greens, shiitake, charred tofu & roasted chili-garlic oil.',
    price: 265,
    isVeg: true,
    isBestseller: false,
    spiceLevel: 'Medium',
    image: '/assets/images/food/darjeeling-veg-thukpa.jpg'
  },

  // Mishti & Bakery
  {
    name: 'Nolen Gur Baked Cheesecake',
    bengaliTag: 'নলেন গুড় চিজকেক',
    category: 'Mishti & Bakery',
    description: 'Creamy Philadelphia cheesecake swirled with winter date-palm jaggery on a spiced ginger-biscuit crust.',
    price: 240,
    isVeg: true,
    isBestseller: true,
    spiceLevel: 'Sweet',
    image: '/assets/images/food/nolen-gur-baked-cheesecake.jpg'
  },
  {
    name: 'Baked Rosogolla Tart',
    bengaliTag: 'বেকড রসগোল্লা টার্ট',
    category: 'Mishti & Bakery',
    description: 'Warm caramelized chhena rosogolla nestled in cardamom-kheer custard inside a crisp butter pastry shell.',
    price: 185,
    isVeg: true,
    isBestseller: true,
    spiceLevel: 'Sweet',
    image: '/assets/images/food/baked-rosogolla-tart.jpg'
  },
  {
    name: 'Mishti Doi Panna Cotta',
    bengaliTag: 'মিষ্টি দই পান্না কোটা',
    category: 'Mishti & Bakery',
    description: 'Silky terracotta-inspired caramelized yogurt pudding topped with pistachio crumble & rose petals.',
    price: 195,
    isVeg: true,
    isBestseller: false,
    spiceLevel: 'Sweet',
    image: '/assets/images/food/mishti-doi-panna-cotta.jpg'
  },
  {
    name: 'Park Street Chocolate Rum Ball (Eggless)',
    bengaliTag: 'চকোলেট ট্রাফল বল',
    category: 'Mishti & Bakery',
    description: 'Nostalgic Kolkata bakery style dark Belgian ganache truffle infused with vanilla & roasted hazelnuts.',
    price: 150,
    isVeg: true,
    isBestseller: false,
    spiceLevel: 'Sweet',
    image: '/assets/images/food/chocolate-rum-ball.jpg'
  }
];

async function seedDatabase() {
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@shrabaniscafe.in';
  const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
  const adminName = process.env.ADMIN_NAME || 'Shrabani Sen';

  let adminUser = await User.findOne({ email: adminEmail });
  if (!adminUser) {
    adminUser = await User.create({
      name: adminName,
      email: adminEmail,
      phone: '+91 98300 44112',
      password: adminPassword,
      role: 'admin'
    });
    console.log(`[Seed] Admin account ready: ${adminEmail}`);
  }

  let sampleCustomer = await User.findOne({ email: 'arjun@kolkata.in' });
  if (!sampleCustomer) {
    sampleCustomer = await User.create({
      name: 'Arjun Chatterjee',
      email: 'arjun@kolkata.in',
      phone: '+91 98312 77889',
      password: 'customer123',
      role: 'customer'
    });
    console.log('[Seed] Sample customer ready: arjun@kolkata.in');
  }

  const menuCount = await MenuItem.countDocuments();
  let menuItems;
  if (menuCount === 0) {
    menuItems = await MenuItem.insertMany(KOLKATA_MENU_SEED);
    console.log(`[Seed] Inserted ${menuItems.length} authentic Kolkata cafe menu items.`);
  } else {
    // Backfill food images for pre-existing seeded menu items missing an image
    const imageByName = new Map(KOLKATA_MENU_SEED.map((item) => [item.name, item.image]));
    const existing = await MenuItem.find();
    const bulkOps = existing
      .filter((doc) => !doc.image && imageByName.has(doc.name))
      .map((doc) => ({
        updateOne: {
          filter: { _id: doc._id },
          update: { $set: { image: imageByName.get(doc.name) } }
        }
      }));
    if (bulkOps.length > 0) {
      await MenuItem.bulkWrite(bulkOps);
      console.log(`[Seed] Updated ${bulkOps.length} existing menu items with food photos.`);
    }
    menuItems = await MenuItem.find();
  }

  const orderCount = await Order.countDocuments();
  if (orderCount === 0 && menuItems.length >= 4) {
    const chai = menuItems.find((m) => m.name === 'Kullad Masala Chai') || menuItems[0];
    const cutlet = menuItems.find((m) => m.name === 'Gondhoraj Chicken Cutlet') || menuItems[1];
    const cheesecake = menuItems.find((m) => m.name === 'Nolen Gur Baked Cheesecake') || menuItems[2];
    const kabiraji = menuItems.find((m) => m.name === 'Bhetki Fish Kabiraji') || menuItems[3];

    const sub1 = chai.price * 2 + cutlet.price * 1 + cheesecake.price * 1;
    const gst1 = Math.round(sub1 * 0.05);

    const sub2 = kabiraji.price * 1 + chai.price * 1;
    const gst2 = Math.round(sub2 * 0.05);

    await Order.insertMany([
      {
        orderNumber: 'SC-KOL-1001',
        user: sampleCustomer._id,
        customerName: sampleCustomer.name,
        customerEmail: sampleCustomer.email,
        customerPhone: sampleCustomer.phone,
        orderType: 'Dine-In',
        tableNumber: 'T-03',
        seatingZone: 'Teal Mural Booth',
        items: [
          { menuItem: chai._id, name: chai.name, price: chai.price, quantity: 2, isVeg: chai.isVeg },
          { menuItem: cutlet._id, name: cutlet.name, price: cutlet.price, quantity: 1, isVeg: cutlet.isVeg },
          { menuItem: cheesecake._id, name: cheesecake.name, price: cheesecake.price, quantity: 1, isVeg: cheesecake.isVeg }
        ],
        subtotal: sub1,
        gstAmount: gst1,
        totalAmount: sub1 + gst1,
        status: 'Pending',
        specialInstructions: 'Extra kasundi on the side, please.'
      },
      {
        orderNumber: 'SC-KOL-1002',
        user: sampleCustomer._id,
        customerName: sampleCustomer.name,
        customerEmail: sampleCustomer.email,
        customerPhone: sampleCustomer.phone,
        orderType: 'Takeaway',
        tableNumber: 'Counter',
        seatingZone: 'Brass Bar Counter',
        items: [
          { menuItem: kabiraji._id, name: kabiraji.name, price: kabiraji.price, quantity: 1, isVeg: kabiraji.isVeg },
          { menuItem: chai._id, name: chai.name, price: chai.price, quantity: 1, isVeg: chai.isVeg }
        ],
        subtotal: sub2,
        gstAmount: gst2,
        totalAmount: sub2 + gst2,
        status: 'Preparing',
        specialInstructions: 'Pack crisp without covering tightly.',
        adminNote: 'Fresh bhetki batch on stove — ready in 10 mins.'
      }
    ]);
    console.log('[Seed] Created 2 sample Kolkata cafe orders for review.');
  }

  const bookingCount = await Reservation.countDocuments();
  if (bookingCount === 0) {
    const today = new Date().toISOString().split('T')[0];
    await Reservation.create({
      bookingCode: 'TBL-4201',
      user: sampleCustomer._id,
      customerName: sampleCustomer.name,
      customerEmail: sampleCustomer.email,
      customerPhone: sampleCustomer.phone,
      date: today,
      timeSlot: '07:00 PM',
      guests: 4,
      seatingZone: 'Canopy Garden Hall',
      assignedTable: 'T-08 (Under Pink Drapes)',
      occasion: 'Evening Adda',
      specialRequests: 'Corner table near hanging plants if available.',
      status: 'Confirmed',
      adminNote: 'Reserved near hanging greens.'
    });
    console.log('[Seed] Created 1 sample table reservation.');
  }
}

module.exports = { seedDatabase };
