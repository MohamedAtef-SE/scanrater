import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding global product reviews database...');

  // Delete existing records to avoid conflicts
  await prisma.review.deleteMany({});
  await prisma.product.deleteMany({});

  // 1. Coca-Cola
  const coke = await prisma.product.create({
    data: {
      barcode: '5449000000996',
      name: 'Coca-Cola Original Taste',
      brand: 'Coca-Cola',
      category: 'Beverages',
      imageUrl: 'https://images.openfoodfacts.org/images/products/544/900/000/0996/front_en.878.400.jpg',
      description: 'The original refreshing cola drink, classic taste since 1886. Made with natural flavors and no added preservatives.',
      nutriScore: 'E',
    },
  });

  await prisma.review.createMany({
    data: [
      {
        rating: 5,
        comment: 'Absolutely classic! There is nothing like a ice-cold glass of Coke on a hot day.',
        userName: 'SipMaster99',
        tags: 'Classic, Sweet, Refreshing',
        productId: coke.id,
      },
      {
        rating: 3,
        comment: 'Tastes amazing as always, but the sugar content is extremely high. Trying to cut back.',
        userName: 'HealthNut_22',
        tags: 'High Sugar, Great Taste',
        productId: coke.id,
      },
      {
        rating: 4,
        comment: 'Great value size and perfect level of carbonation. Best soda on the market.',
        userName: 'Bubbles4Life',
        tags: 'Classic, Value Pack',
        productId: coke.id,
      },
    ],
  });

  // 2. Nutella
  const nutella = await prisma.product.create({
    data: {
      barcode: '3017620422003',
      name: 'Nutella Hazelnut Spread',
      brand: 'Ferrero',
      category: 'Spreads',
      imageUrl: 'https://images.openfoodfacts.org/images/products/301/762/042/2003/front_fr.459.400.jpg',
      description: 'Delicious hazelnut spread with cocoa. Made with high-quality ingredients like selected hazelnuts and cocoa.',
      nutriScore: 'E',
    },
  });

  await prisma.review.createMany({
    data: [
      {
        rating: 5,
        comment: 'Liquid gold! Delicious on toast, waffles, or just straight out of the jar with a spoon.',
        userName: 'ChocoLover',
        tags: 'Delicious, Sweet, Rich Texture',
        productId: nutella.id,
      },
      {
        rating: 5,
        comment: 'My kids absolutely love this for breakfast. Essential pantry item in our house.',
        userName: 'MomOfThree',
        tags: 'Kid Approved, Delicious',
        productId: nutella.id,
      },
      {
        rating: 4,
        comment: 'The taste is unbeatable, but the palm oil content makes me feel a bit guilty purchasing it.',
        userName: 'EcoShopper',
        tags: 'Sweet, Rich Texture',
        productId: nutella.id,
      },
    ],
  });

  // 3. Pringles
  const pringles = await prisma.product.create({
    data: {
      barcode: '5053990138722',
      name: 'Pringles Sour Cream & Onion',
      brand: 'Pringles',
      category: 'Snacks',
      imageUrl: 'https://images.openfoodfacts.org/images/products/505/399/013/8722/front_en.368.400.jpg',
      description: 'Sour Cream & Onion flavor potato crisps. Packed in the iconic tube that keeps them fresh and crunchy.',
      nutriScore: 'D',
    },
  });

  await prisma.review.createMany({
    data: [
      {
        rating: 5,
        comment: 'Once you pop, you really can not stop! The sour cream flavor is so addictive and bold.',
        userName: 'SnackAttack',
        tags: 'Crunchy, Addictive, Savory',
        productId: pringles.id,
      },
      {
        rating: 4,
        comment: 'Perfect crunch and flavor distribution. Ideal snack for movie nights or game days.',
        userName: 'CouchPotato',
        tags: 'Crunchy, Savory',
        productId: pringles.id,
      },
    ],
  });

  // 4. Oreos
  const oreo = await prisma.product.create({
    data: {
      barcode: '044000032029',
      name: 'Oreo Double Stuf Cookies',
      brand: 'Nabisco',
      category: 'Cookies',
      imageUrl: 'https://images.openfoodfacts.org/images/products/004/400/003/2029/front_en.112.400.jpg',
      description: 'Double the sweet creme filling sandwiched between two rich chocolate wafer cookies. Milk\'s favorite cookie.',
      nutriScore: 'E',
    },
  });

  await prisma.review.createMany({
    data: [
      {
        rating: 5,
        comment: 'The Double Stuf is the absolute perfect ratio of cream to cookie. Twist it, lick it, dunk it!',
        userName: 'CookieMonster_99',
        tags: 'Delicious, Sweet, Classic',
        productId: oreo.id,
      },
      {
        rating: 3,
        comment: 'Honestly, they are a bit too sweet for me. I prefer the original ones, but children love them.',
        userName: 'TeaDrinker',
        tags: 'Sweet, Kid Approved',
        productId: oreo.id,
      },
    ],
  });

  console.log('✅ Seed completed successfully! Added 4 products and 10 reviews.');
}

main()
  .catch((e) => {
    console.error('Error during database seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
