import {
  PrismaClient,
  Role,
  TableStatus,
  OrderType,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
} from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding DineSmart database with 50-item Indian menu...");

  // 1. Restaurant Settings
  await prisma.restaurantSettings.upsert({
    where: { id: "default-settings" },
    update: {},
    create: {
      id: "default-settings",
      name: "DineSmart Spice Kitchen",
      address: "42 Anna Salai, Teynampet, Chennai, Tamil Nadu 600018",
      phone: "+91 44 2432 8899",
      email: "hello@dinesmart.in",
      taxRate: 5.0,
      currency: "INR",
      timezone: "Asia/Kolkata",
    },
  });

  // 2. Demo Users (Development Only)
  const devPasswordHash = await bcrypt.hash("DineSmart@123", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@dinesmart.in" },
    update: {},
    create: {
      name: "Arjun Mehta",
      email: "admin@dinesmart.in",
      phone: "+91 98400 11111",
      passwordHash: devPasswordHash,
      role: Role.ADMIN,
    },
  });

  await prisma.user.upsert({
    where: { email: "kitchen@dinesmart.in" },
    update: {},
    create: {
      name: "Chef Ramesh Iyer",
      email: "kitchen@dinesmart.in",
      phone: "+91 98400 22222",
      passwordHash: devPasswordHash,
      role: Role.KITCHEN,
    },
  });

  await prisma.user.upsert({
    where: { email: "cashier@dinesmart.in" },
    update: {},
    create: {
      name: "Priya Nair",
      email: "cashier@dinesmart.in",
      phone: "+91 98400 33333",
      passwordHash: devPasswordHash,
      role: Role.CASHIER,
    },
  });

  const customer1 = await prisma.user.upsert({
    where: { email: "customer@dinesmart.in" },
    update: {},
    create: {
      name: "Karthik Subramanian",
      email: "customer@dinesmart.in",
      phone: "+91 98400 44444",
      passwordHash: devPasswordHash,
      role: Role.CUSTOMER,
    },
  });

  const customer2 = await prisma.user.upsert({
    where: { email: "ananya@dinesmart.in" },
    update: {},
    create: {
      name: "Ananya Sharma",
      email: "ananya@dinesmart.in",
      phone: "+91 98400 55555",
      passwordHash: devPasswordHash,
      role: Role.CUSTOMER,
    },
  });

  // 3. 6 Food Categories
  const categoryData = [
    { name: "Biryani & Rice", description: "Aromatic dum biryanis, pulaos, and wok-tossed rice specials", sortOrder: 1 },
    { name: "South Indian Classics", description: "Crispy dosas, steamed idlis, vadas, and traditional banana-leaf meals", sortOrder: 2 },
    { name: "Curries & Breads", description: "Rich slow-simmered gravies paired with clay-oven tandoor breads", sortOrder: 3 },
    { name: "Starters & Indo-Chinese", description: "Char-grilled kebabs, crispy appetizers, and spicy street-style starters", sortOrder: 4 },
    { name: "Beverages", description: "Authentic degree filter coffee, coolers, lassis, and masala chai", sortOrder: 5 },
    { name: "Desserts", description: "Warm traditional Indian sweets and chilled royal puddings", sortOrder: 6 },
  ];

  const categories: Record<string, string> = {};
  for (const cat of categoryData) {
    const record = await prisma.category.upsert({
      where: { name: cat.name },
      update: { description: cat.description, sortOrder: cat.sortOrder },
      create: cat,
    });
    categories[cat.name] = record.id;
  }

  // 4. 50 Menu Items (All prices in INR ₹ with real Unsplash food photography)
  const menuItemsData = [
    // --- Biryani & Rice (10 items) ---
    {
      name: "Chicken Biryani",
      category: "Biryani & Rice",
      description: "Slow-cooked Hyderabadi dum biryani with tender spiced chicken, saffron basmati rice, raita, and mirchi ka salan.",
      price: 299,
      isVeg: false,
      image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Mutton Biryani",
      category: "Biryani & Rice",
      description: "Royal seeraga samba mutton biryani infused with whole spices, caramelized onions, and pure ghee.",
      price: 389,
      isVeg: false,
      image: "https://images.unsplash.com/photo-1633945274405-b6c8069047b0?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Paneer Dum Biryani",
      category: "Biryani & Rice",
      description: "Char-grilled cottage cheese cubes layered with fragrant basmati rice, mint, and saffron.",
      price: 269,
      isVeg: true,
      image: "https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Veg Fried Rice",
      category: "Biryani & Rice",
      description: "Wok-tossed basmati rice with crunchy garden vegetables, spring onions, and soy-garlic seasoning.",
      price: 209,
      isVeg: true,
      image: "https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Chicken Fried Rice",
      category: "Biryani & Rice",
      description: "Smoky Indo-Chinese wok-tossed rice with diced chicken, scrambled egg, and crisp scallions.",
      price: 249,
      isVeg: false,
      image: "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Egg Biryani",
      category: "Biryani & Rice",
      description: "Fragrant long-grain basmati rice cooked with spiced masala eggs, fresh mint, and fried onions.",
      price: 239,
      isVeg: false,
      image: "https://images.unsplash.com/photo-1642821373181-696a54913e93?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Prawn Biryani",
      category: "Biryani & Rice",
      description: "Coastal spiced tiger prawns layered with saffron rice, curry leaves, and roasted cashews.",
      price: 419,
      isVeg: false,
      image: "https://images.unsplash.com/photo-1599043513900-ed6fe01d3833?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Kashmiri Pulao",
      category: "Biryani & Rice",
      description: "Mildly sweet saffron basmati pulao garnished with toasted almonds, cashews, raisins, and pomegranate.",
      price: 229,
      isVeg: true,
      image: "https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Jeera Rice",
      category: "Biryani & Rice",
      description: "Fluffy steamed basmati rice tempered with roasted cumin seeds, ghee, and fresh coriander.",
      price: 149,
      isVeg: true,
      image: "https://images.unsplash.com/photo-1516714435131-44d6b64dc6a2?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Curd Rice",
      category: "Biryani & Rice",
      description: "Cooling South Indian yogurt rice tempered with mustard seeds, curry leaves, ginger, and pomegranate.",
      price: 129,
      isVeg: true,
      image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80",
    },

    // --- South Indian Classics (9 items) ---
    {
      name: "Masala Dosa",
      category: "South Indian Classics",
      description: "Golden fermented rice-lentil crepe stuffed with spiced potato masala, served with sambar and 3 chutneys.",
      price: 139,
      isVeg: true,
      image: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Ghee Roast Dosa",
      category: "South Indian Classics",
      description: "Paper-thin crispy dosa roasted in pure cow ghee, served with sambar and spicy tomato-garlic chutney.",
      price: 159,
      isVeg: true,
      image: "https://images.unsplash.com/photo-1630383249896-424e482df921?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Mysore Masala Dosa",
      category: "South Indian Classics",
      description: "Crisp dosa layered with fiery red garlic-chilli chutney and buttery potato masala.",
      price: 169,
      isVeg: true,
      image: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Idli Sambar",
      category: "South Indian Classics",
      description: "Three fluffy steamed rice cakes served with piping hot drumstick sambar and fresh coconut chutney.",
      price: 89,
      isVeg: true,
      image: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Medu Vada",
      category: "South Indian Classics",
      description: "Two crispy golden urad dal doughnuts spiced with black pepper and curry leaves, served with sambar.",
      price: 99,
      isVeg: true,
      image: "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Onion Uttapam",
      category: "South Indian Classics",
      description: "Thick soft lentil-rice pancake topped with caramelized onions, green chillies, and coriander.",
      price: 149,
      isVeg: true,
      image: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Pongal Vada Combo",
      category: "South Indian Classics",
      description: "Creamy ghee-cashew ven pongal paired with a crisp medu vada, brinjal gothsu, and coconut chutney.",
      price: 159,
      isVeg: true,
      image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "South Indian Meals",
      category: "South Indian Classics",
      description: "Traditional banana-leaf thali with steamed rice, sambar, rasam, kootu, poriyal, curd, appalam, and sweet.",
      price: 219,
      isVeg: true,
      image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Rava Dosa",
      category: "South Indian Classics",
      description: "Lacy semolina-rice crepe studded with cumin, peppercorns, and cashews, served crisp and hot.",
      price: 149,
      isVeg: true,
      image: "https://images.unsplash.com/photo-1630383249896-424e482df921?auto=format&fit=crop&w=800&q=80",
    },

    // --- Curries & Breads (11 items) ---
    {
      name: "Paneer Butter Masala",
      category: "Curries & Breads",
      description: "Soft malai paneer simmered in velvety tomato-cashew butter gravy finished with kasuri methi.",
      price: 269,
      isVeg: true,
      image: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Butter Chicken",
      category: "Curries & Breads",
      description: "Charcoal-grilled chicken tikka folded into a rich, smoky tomato-cream makhani sauce.",
      price: 319,
      isVeg: false,
      image: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Dal Makhani",
      category: "Curries & Breads",
      description: "Black urad lentils slow-simmered for 18 hours with butter, cream, ginger, and mild spices.",
      price: 229,
      isVeg: true,
      image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Palak Paneer",
      category: "Curries & Breads",
      description: "Fresh cottage cheese cubes folded into a vibrant, spiced baby spinach puree with roasted garlic.",
      price: 259,
      isVeg: true,
      image: "https://images.unsplash.com/photo-1618449840665-9ed506d73a34?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Kadai Chicken",
      category: "Curries & Breads",
      description: "Wok-seared chicken tossed with bell peppers, onions, and freshly pounded coriander-chilli masala.",
      price: 299,
      isVeg: false,
      image: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Mutton Rogan Josh",
      category: "Curries & Breads",
      description: "Kashmiri-style slow-braised lamb in an aromatic Kashmiri chilli, fennel, and yogurt gravy.",
      price: 369,
      isVeg: false,
      image: "https://images.unsplash.com/photo-1574484284002-952d92456975?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Chana Masala",
      category: "Curries & Breads",
      description: "Hearty chickpeas cooked in a tangy onion-tomato gravy with roasted cumin and amchur.",
      price: 199,
      isVeg: true,
      image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Butter Naan",
      category: "Curries & Breads",
      description: "Soft clay-oven tandoori flatbread brushed generously with melted salted butter.",
      price: 59,
      isVeg: true,
      image: "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Garlic Naan",
      category: "Curries & Breads",
      description: "Tandoor-baked leavened flatbread topped with roasted minced garlic and fresh coriander.",
      price: 69,
      isVeg: true,
      image: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Tandoori Roti",
      category: "Curries & Breads",
      description: "Wholesome whole-wheat flatbread baked crisp on the blazing walls of the clay tandoor.",
      price: 45,
      isVeg: true,
      image: "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Malabar Parotta",
      category: "Curries & Breads",
      description: "Flaky, multi-layered Kerala-style griddle flatbread served golden and crisp.",
      price: 55,
      isVeg: true,
      image: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=800&q=80",
    },

    // --- Starters & Indo-Chinese (8 items) ---
    {
      name: "Chicken 65",
      category: "Starters & Indo-Chinese",
      description: "Crispy Chennai-style boneless chicken tossed with curry leaves, green chillies, and aromatic spices.",
      price: 239,
      isVeg: false,
      image: "https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Gobi Manchurian",
      category: "Starters & Indo-Chinese",
      description: "Crispy cauliflower florets glazed in a tangy Indo-Chinese garlic, soy, and spring onion sauce.",
      price: 189,
      isVeg: true,
      image: "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Paneer Tikka",
      category: "Starters & Indo-Chinese",
      description: "Yogurt and Kashmiri chilli marinated paneer skewers charred in the tandoor with bell peppers.",
      price: 249,
      isVeg: true,
      image: "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Tandoori Chicken Half",
      category: "Starters & Indo-Chinese",
      description: "Classic bone-in chicken marinated overnight in hung curd and spices, roasted over charcoal.",
      price: 329,
      isVeg: false,
      image: "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Chilli Paneer Dry",
      category: "Starters & Indo-Chinese",
      description: "Crisp paneer cubes wok-tossed with diced capsicum, onions, green chillies, and dark soy.",
      price: 229,
      isVeg: true,
      image: "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Chicken Lollipop",
      category: "Starters & Indo-Chinese",
      description: "Crispy spiced chicken winglets served with fiery schezwan dipping sauce.",
      price: 259,
      isVeg: false,
      image: "https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Punjabi Samosa",
      category: "Starters & Indo-Chinese",
      description: "Two flaky golden pastry triangles stuffed with spiced potatoes and green peas, with mint chutney.",
      price: 79,
      isVeg: true,
      image: "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Hara Bhara Kabab",
      category: "Starters & Indo-Chinese",
      description: "Pan-seared spinach, green pea, and potato medallions stuffed with cashew and served with chutney.",
      price: 199,
      isVeg: true,
      image: "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=800&q=80",
    },

    // --- Beverages (6 items) ---
    {
      name: "Filter Coffee",
      category: "Beverages",
      description: "Authentic South Indian brass-davara degree filter coffee brewed with chicory and frothed milk.",
      price: 55,
      isVeg: true,
      image: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Masala Chai",
      category: "Beverages",
      description: "Freshly brewed Assam tea simmered with crushed ginger, cardamom, cloves, and creamy milk.",
      price: 49,
      isVeg: true,
      image: "https://images.unsplash.com/photo-1561336313-0bd5e0b27ec8?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Fresh Lime Soda",
      category: "Beverages",
      description: "Chilled sparkling lime refresher served sweet, salted, or mixed with crushed mint.",
      price: 75,
      isVeg: true,
      image: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Mango Lassi",
      category: "Beverages",
      description: "Creamy churned yogurt smoothie blended with sweet Alphonso mango pulp and cardamom.",
      price: 119,
      isVeg: true,
      image: "https://images.unsplash.com/photo-1527661591475-527312dd65f5?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Sweet Rose Lassi",
      category: "Beverages",
      description: "Velvety chilled Punjabi yogurt drink scented with damask rose water and crushed pistachios.",
      price: 109,
      isVeg: true,
      image: "https://images.unsplash.com/photo-1553530666-ba11a7da3888?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Mint Mojito Cooler",
      category: "Beverages",
      description: "Zero-proof muddled garden mint, lime wedges, and sparkling soda over crushed ice.",
      price: 99,
      isVeg: true,
      image: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=800&q=80",
    },

    // --- Desserts (6 items) ---
    {
      name: "Gulab Jamun",
      category: "Desserts",
      description: "Two warm golden khoya dumplings soaked in rose-cardamom sugar syrup, garnished with pistachios.",
      price: 99,
      isVeg: true,
      image: "https://images.unsplash.com/photo-1551024506-0bccd828d307?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Rasmalai",
      category: "Desserts",
      description: "Delicate cottage cheese patties chilled in saffron-infused sweetened milk with slivered almonds.",
      price: 129,
      isVeg: true,
      image: "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Gajar Ka Halwa",
      category: "Desserts",
      description: "Slow-cooked winter red carrot pudding simmered in milk, pure ghee, khoya, and roasted cashews.",
      price: 139,
      isVeg: true,
      image: "https://images.unsplash.com/photo-1551024506-0bccd828d307?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Kesar Kulfi",
      category: "Desserts",
      description: "Traditional dense slow-reduced milk ice cream infused with Kashmiri saffron and pistachios.",
      price: 109,
      isVeg: true,
      image: "https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Jalebi with Rabri",
      category: "Desserts",
      description: "Crisp saffron-soaked spiral jalebis served warm alongside chilled, thickened cardamom rabri.",
      price: 149,
      isVeg: true,
      image: "https://images.unsplash.com/photo-1551024506-0bccd828d307?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Elaneer Payasam",
      category: "Desserts",
      description: "Chilled South Indian tender coconut milk kheer studded with soft coconut flesh and cashews.",
      price: 139,
      isVeg: true,
      image: "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=800&q=80",
    },
  ];

  const existingItems = await prisma.menuItem.findMany({ select: { name: true } });
  const existingNames = new Set(existingItems.map((i) => i.name));

  let createdCount = 0;
  for (const item of menuItemsData) {
    if (!existingNames.has(item.name)) {
      await prisma.menuItem.create({
        data: {
          name: item.name,
          description: item.description,
          price: item.price,
          image: item.image,
          isVeg: item.isVeg,
          isAvailable: true,
          categoryId: categories[item.category],
        },
      });
      createdCount++;
    }
  }
  console.log(`Menu items ready: ${existingNames.size + createdCount} total (${createdCount} newly seeded).`);

  const allMenuItems = await prisma.menuItem.findMany();

  // 5. 10 Restaurant Tables
  const tableCapacities = [2, 2, 4, 4, 4, 4, 6, 6, 8, 8];
  for (let i = 0; i < 10; i++) {
    const tableNum = i + 1;
    await prisma.restaurantTable.upsert({
      where: { tableNumber: tableNum },
      update: {},
      create: {
        tableNumber: tableNum,
        capacity: tableCapacities[i],
        qrToken: `dinesmart-table-${tableNum}-qr`,
        status:
          tableNum === 3
            ? TableStatus.OCCUPIED
            : tableNum === 5
            ? TableStatus.RESERVED
            : TableStatus.AVAILABLE,
      },
    });
  }

  const tables = await prisma.restaurantTable.findMany({ orderBy: { tableNumber: "asc" } });

  // 6. Sample Orders & Payments
  const existingOrders = await prisma.order.count();
  if (existingOrders === 0 && allMenuItems.length >= 6 && tables.length >= 5) {
    const biryani = allMenuItems.find((m) => m.name === "Chicken Biryani") || allMenuItems[0];
    const dosa = allMenuItems.find((m) => m.name === "Masala Dosa") || allMenuItems[1];
    const coffee = allMenuItems.find((m) => m.name === "Filter Coffee") || allMenuItems[2];
    const paneer = allMenuItems.find((m) => m.name === "Paneer Butter Masala") || allMenuItems[3];
    const naan = allMenuItems.find((m) => m.name === "Butter Naan") || allMenuItems[4];

    const sub1 = Number(biryani.price) * 2 + Number(coffee.price) * 2;
    const tax1 = Number((sub1 * 0.05).toFixed(2));
    const tot1 = Number((sub1 + tax1).toFixed(2));

    const order1 = await prisma.order.create({
      data: {
        orderNumber: "ORD-1001",
        userId: customer1.id,
        tableId: tables[0].id,
        orderType: OrderType.DINE_IN,
        status: OrderStatus.COMPLETED,
        subtotal: sub1,
        tax: tax1,
        discount: 0,
        total: tot1,
        notes: "Extra raita please",
        items: {
          create: [
            { menuItemId: biryani.id, quantity: 2, unitPrice: biryani.price, notes: "Medium spicy" },
            { menuItemId: coffee.id, quantity: 2, unitPrice: coffee.price },
          ],
        },
        payments: {
          create: {
            amount: tot1,
            method: PaymentMethod.UPI,
            status: PaymentStatus.PAID,
            reference: "UPI-99482711",
          },
        },
        invoice: {
          create: {
            invoiceNumber: "INV-2026-1001",
            subtotal: sub1,
            tax: tax1,
            discount: 0,
            total: tot1,
          },
        },
      },
    });

    const sub2 = Number(paneer.price) + Number(naan.price) * 3;
    const tax2 = Number((sub2 * 0.05).toFixed(2));
    const tot2 = Number((sub2 + tax2).toFixed(2));

    await prisma.order.create({
      data: {
        orderNumber: "ORD-1002",
        userId: customer2.id,
        tableId: tables[2].id,
        orderType: OrderType.QR_DINE_IN,
        status: OrderStatus.PREPARING,
        subtotal: sub2,
        tax: tax2,
        discount: 0,
        total: tot2,
        notes: "Less oil in paneer",
        items: {
          create: [
            { menuItemId: paneer.id, quantity: 1, unitPrice: paneer.price },
            { menuItemId: naan.id, quantity: 3, unitPrice: naan.price },
          ],
        },
      },
    });

    const sub3 = Number(dosa.price) * 2 + Number(coffee.price);
    const tax3 = Number((sub3 * 0.05).toFixed(2));
    const tot3 = Number((sub3 + tax3).toFixed(2));

    await prisma.order.create({
      data: {
        orderNumber: "ORD-1003",
        userId: customer1.id,
        tableId: tables[1].id,
        orderType: OrderType.DINE_IN,
        status: OrderStatus.PENDING,
        subtotal: sub3,
        tax: tax3,
        discount: 0,
        total: tot3,
        items: {
          create: [
            { menuItemId: dosa.id, quantity: 2, unitPrice: dosa.price, notes: "Extra crispy" },
            { menuItemId: coffee.id, quantity: 1, unitPrice: coffee.price },
          ],
        },
      },
    });

    console.log(`Seeded sample order ${order1.orderNumber} and active kitchen orders.`);
  }

  // 7. Sample Reservations
  const existingReservations = await prisma.reservation.count();
  if (existingReservations === 0 && tables.length >= 7) {
    const now = new Date();
    const eveningStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 19, 30, 0);
    const eveningEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 21, 0, 0);

    await prisma.reservation.create({
      data: {
        userId: customer1.id,
        tableId: tables[4].id,
        customerName: customer1.name,
        customerPhone: customer1.phone || "+91 98400 44444",
        customerEmail: customer1.email,
        startTime: eveningStart,
        endTime: eveningEnd,
        guestCount: 4,
        notes: "Anniversary dinner",
      },
    });

    await prisma.reservation.create({
      data: {
        userId: admin.id,
        tableId: tables[6].id,
        customerName: "Vikramaditya Rao",
        customerPhone: "+91 98400 77777",
        customerEmail: "vikram@example.in",
        startTime: new Date(eveningStart.getTime() + 86400000),
        endTime: new Date(eveningEnd.getTime() + 86400000),
        guestCount: 6,
        notes: "Family dinner",
      },
    });
  }

  console.log("DineSmart database seed completed.");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
