import express, { Request, Response } from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';

dotenv.config();

const prisma = new PrismaClient();
const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS so the React frontend (running on port 5173) can communicate with this API
app.use(cors());
app.use(express.json());

// Logger middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// ==========================================
// 1. GET /api/products - Get all products with review counts and average ratings
// ==========================================
app.get('/api/products', async (req, res) => {
  try {
    const products = await prisma.product.findMany({
      include: {
        reviews: {
          select: {
            rating: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    // Map products to include average rating and review counts
    const mappedProducts = products.map((product) => {
      const reviewCount = product.reviews.length;
      const avgRating =
        reviewCount > 0
          ? Number((product.reviews.reduce((acc, r) => acc + r.rating, 0) / reviewCount).toFixed(1))
          : 0;

      return {
        id: product.id,
        barcode: product.barcode,
        name: product.name,
        brand: product.brand,
        category: product.category,
        imageUrl: product.imageUrl,
        description: product.description,
        nutriScore: product.nutriScore,
        createdAt: product.createdAt,
        updatedAt: product.updatedAt,
        avgRating,
        reviewCount,
      };
    });

    res.json(mappedProducts);
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

// ==========================================
// 2. GET /api/products/:barcode - Find one product by its barcode with full reviews
// ==========================================
app.get('/api/products/:barcode', async (req: Request, res: Response): Promise<any> => {
  const { barcode } = req.params;

  try {
    const product = await prisma.product.findUnique({
      where: { barcode },
      include: {
        reviews: {
          orderBy: {
            createdAt: 'desc',
          },
        },
      },
    });

    if (!product) {
      return res.status(404).json({ error: 'Product not found in database' });
    }

    const reviewCount = product.reviews.length;
    const avgRating =
      reviewCount > 0
        ? Number((product.reviews.reduce((acc, r) => acc + r.rating, 0) / reviewCount).toFixed(1))
        : 0;

    res.json({
      ...product,
      avgRating,
      reviewCount,
    });
  } catch (error) {
    console.error(`Error fetching product ${barcode}:`, error);
    res.status(500).json({ error: 'Failed to fetch product details' });
  }
});

// ==========================================
// 3. POST /api/products - Create a new product (manual entry or imported)
// ==========================================
app.post('/api/products', async (req: Request, res: Response): Promise<any> => {
  const { barcode, name, brand, category, imageUrl, description, nutriScore } = req.body;

  if (!barcode || !name || !brand || !category) {
    return res.status(400).json({ error: 'Barcode, Name, Brand, and Category are required.' });
  }

  try {
    // Check if product already exists to ensure idempotency
    const existingProduct = await prisma.product.findUnique({
      where: { barcode },
    });

    if (existingProduct) {
      return res.status(200).json(existingProduct);
    }

    const newProduct = await prisma.product.create({
      data: {
        barcode,
        name,
        brand,
        category,
        imageUrl: imageUrl || null,
        description: description || null,
        nutriScore: nutriScore || null,
      },
    });

    console.log(`[Success] Registered new product: ${name} (${barcode})`);
    res.status(201).json(newProduct);
  } catch (error) {
    console.error('Error creating product:', error);
    res.status(500).json({ error: 'Failed to record new product.' });
  }
});

// ==========================================
// 4. POST /api/products/:barcode/reviews - Add a review and rating for a product
// ==========================================
app.post('/api/products/:barcode/reviews', async (req: Request, res: Response): Promise<any> => {
  const { barcode } = req.params;
  const { rating, comment, userName, tags } = req.body;

  if (rating === undefined || rating < 1 || rating > 5) {
    return res.status(400).json({ error: 'Rating must be an integer between 1 and 5' });
  }

  if (!userName || !comment) {
    return res.status(400).json({ error: 'Shopper name and review comment are required' });
  }

  try {
    const product = await prisma.product.findUnique({
      where: { barcode },
    });

    if (!product) {
      return res.status(404).json({ error: 'Product not found to review' });
    }

    const review = await prisma.review.create({
      data: {
        rating: Math.floor(rating),
        comment,
        userName,
        tags: tags || '',
        productId: product.id,
      },
    });

    console.log(`[Success] Added ${rating}-star review for product ${product.name} by ${userName}`);
    res.status(201).json(review);
  } catch (error) {
    console.error(`Error creating review for barcode ${barcode}:`, error);
    res.status(500).json({ error: 'Failed to submit review' });
  }
});

// ==========================================
// 5. GET /api/stats - Aggregated stats for the home dashboard
// ==========================================
app.get('/api/stats', async (req, res) => {
  try {
    const totalProducts = await prisma.product.count();
    const totalReviews = await prisma.review.count();

    const ratingAggregate = await prisma.review.aggregate({
      _avg: {
        rating: true,
      },
    });

    const avgRating = ratingAggregate._avg.rating
      ? Number(ratingAggregate._avg.rating.toFixed(1))
      : 0;

    res.json({
      totalProducts,
      totalReviews,
      avgRating,
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ error: 'Failed to fetch global statistics' });
  }
});

// Start listening (only when not running in Vercel Serverless environment)
if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`🚀 ScanRater Backend Server is live on http://localhost:${PORT}`);
  });
}

export default app;
