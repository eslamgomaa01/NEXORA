const Product = require('../models/mongodb/Product');
const { ProductPriceEntity, InventoryEntity } = require('../models/postgres');
const PostgresClient = require('../database/postgresClient');
const { NotFoundError, ConflictError, DatabaseError } = require('../utils/apiError');
const logger = require('../utils/logger');

/**
 * Products Service — Dual-Database Transaction Coordinator
 * 
 * Strict Dual-Database Separation:
 * - MongoDB: Rich descriptions, categories, specifications, image galleries, and visual variant configurations.
 * - PostgreSQL: Authoritative SSoT for Base & Variant Prices, Compare-At Prices, and Live Inventory Stocks.
 * 
 * Output: ONE Canonical Product DTO
 */
class ProductsService {
  /**
   * Helper: Format MongoDB product + PostgreSQL pricing/inventory into Canonical Product DTO
   */
  static formatCanonicalProduct(prod, prices = [], inventories = []) {
    const prodId = String(prod._id || prod.id);

    // Map prices by SKU
    const priceSkuMap = new Map();
    prices.forEach((p) => priceSkuMap.set(p.variant_sku, p));

    // Map inventories by SKU
    const invSkuMap = new Map();
    inventories.forEach((i) => invSkuMap.set(i.sku, i));

    // Find base price record
    const basePriceObj = prices.find((p) => p.is_base) || prices[0] || null;
    const hasValidBasePrice = basePriceObj !== null && basePriceObj.price !== null && !isNaN(parseFloat(basePriceObj.price));
    const basePrice = hasValidBasePrice ? parseFloat(basePriceObj.price) : null;
    const baseCompareAtPrice = basePriceObj?.compare_at_price ? parseFloat(basePriceObj.compare_at_price) : null;

    const totalStock = inventories.reduce((acc, curr) => acc + (curr.quantity_available || 0), 0);
    const totalReserved = inventories.reduce((acc, curr) => acc + (curr.quantity_reserved || 0), 0);

    // Hydrate variants
    const hydratedVariants = (prod.variants || []).map((v) => {
      const vPriceObj = priceSkuMap.get(v.sku);
      const vInvObj = invSkuMap.get(v.sku);

      const hasValidVPrice = vPriceObj && vPriceObj.price !== null && !isNaN(parseFloat(vPriceObj.price));
      const vPrice = hasValidVPrice ? parseFloat(vPriceObj.price) : null;
      const vCompareAt = vPriceObj?.compare_at_price ? parseFloat(vPriceObj.compare_at_price) : null;
      const vStock = vInvObj ? (vInvObj.quantity_available || 0) : 0;
      const vReserved = vInvObj ? (vInvObj.quantity_reserved || 0) : 0;

      return {
        id: String(v._id || v.id),
        sku: v.sku,
        name: v.name,
        attributes: v.attributes instanceof Map ? Object.fromEntries(v.attributes) : (v.attributes || {}),
        images: v.images || [],
        price: vPrice,
        compareAtPrice: vCompareAt,
        currency: vPriceObj?.currency || 'USD',
        stockQuantity: vStock,
        quantityAvailable: vStock,
        quantityReserved: vReserved,
        isAvailable: vPrice !== null && vStock > 0,
        isPriceValid: vPrice !== null && vPrice >= 0
      };
    });

    const isAvailable = basePrice !== null && totalStock > 0;
    const isPriceValid = basePrice !== null && basePrice >= 0;

    return {
      id: prodId,
      slug: prod.slug,
      title: prod.title,
      shortDescription: prod.shortDescription || '',
      description: prod.description || '',
      category: prod.category || { name: 'General', slug: 'general' },
      brand: prod.brand || { name: 'Generic', slug: 'generic' },
      images: prod.images || [],
      variants: hydratedVariants,
      specifications: prod.specifications || [],
      highlights: prod.highlights || [],
      badge: prod.badge || 'none',
      tags: prod.tags || [],
      ratings: {
        average: prod.ratings?.average || 0,
        count: prod.ratings?.count || 0
      },
      status: prod.status || 'active',
      featured: !!prod.featured,
      // Authoritative PostgreSQL SSoT fields
      price: basePrice,
      compareAtPrice: baseCompareAtPrice,
      currency: basePriceObj?.currency || 'USD',
      stockQuantity: totalStock,
      quantityAvailable: totalStock,
      quantityReserved: totalReserved,
      isAvailable,
      isPriceValid,
      createdAt: prod.createdAt,
      updatedAt: prod.updatedAt
    };
  }

  /**
   * Create new product with dual-database coordination & compensating rollback
   */
  async createProduct(data) {
    const existing = await Product.findOne({ slug: data.slug.toLowerCase() }).lean();
    if (existing) {
      throw new ConflictError(`Product with slug '${data.slug}' already exists.`);
    }

    // 1. Prepare MongoDB Catalog Document (Strictly NO price or stock fields in MongoDB)
    const catalogPayload = {
      title: data.title.trim(),
      slug: data.slug.toLowerCase().trim(),
      shortDescription: data.shortDescription || '',
      description: data.description,
      category: data.category,
      brand: data.brand,
      images: data.images || [],
      variants: (data.variants || []).map((v) => ({
        sku: v.sku.trim(),
        name: v.name.trim(),
        attributes: v.attributes || {},
        images: v.images || []
      })),
      specifications: data.specifications || [],
      highlights: data.highlights || [],
      badge: data.badge || 'none',
      tags: data.tags || [],
      status: data.status || 'active',
      featured: !!data.featured,
      seo: data.seo || {}
    };

    // 2. Insert into MongoDB
    let createdMongoProduct;
    try {
      const prodDoc = new Product(catalogPayload);
      await prodDoc.save();
      createdMongoProduct = prodDoc.toObject();
    } catch (mongoError) {
      logger.error(`[ProductsService]: MongoDB write failed: ${mongoError.message}`);
      throw mongoError;
    }

    const mongoId = String(createdMongoProduct._id || createdMongoProduct.id);
    const baseSku = data.baseSku ? data.baseSku.trim() : `${data.slug}-base`;

    // 3. Insert Pricing & Inventory in PostgreSQL within ACID transaction
    try {
      await PostgresClient.withTransaction(async (client) => {
        // A. Insert Base Price
        await ProductPriceEntity.createPrice(
          {
            productMongoId: mongoId,
            variantSku: baseSku,
            variantName: 'Base',
            price: data.basePrice !== undefined ? data.basePrice : (data.price !== undefined ? data.price : 0),
            compareAtPrice: data.compareAtPrice || null,
            currency: data.currency || 'USD',
            isBase: true,
            isActive: true
          },
          client
        );

        // B. Insert Base Inventory
        await InventoryEntity.createInventory(
          {
            productMongoId: mongoId,
            sku: baseSku,
            quantityAvailable: data.baseStock !== undefined ? data.baseStock : (data.stockQuantity !== undefined ? data.stockQuantity : 0),
            quantityReserved: 0,
            reorderThreshold: 10,
            unitCost: 0
          },
          client
        );

        // C. Insert Variant Prices & Inventories
        if (data.variants && data.variants.length > 0) {
          for (const v of data.variants) {
            await ProductPriceEntity.createPrice(
              {
                productMongoId: mongoId,
                variantSku: v.sku.trim(),
                variantName: v.name.trim(),
                price: v.price,
                compareAtPrice: v.compareAtPrice || null,
                currency: data.currency || 'USD',
                isBase: false,
                isActive: true
              },
              client
            );

            await InventoryEntity.createInventory(
              {
                productMongoId: mongoId,
                sku: v.sku.trim(),
                quantityAvailable: v.stock !== undefined ? v.stock : (v.stockQuantity !== undefined ? v.stockQuantity : 0),
                quantityReserved: 0,
                reorderThreshold: 10,
                unitCost: 0
              },
              client
            );
          }
        }
      });
    } catch (pgError) {
      // 4. COMPENSATING ROLLBACK: Clean up MongoDB product to prevent orphaned catalog data
      logger.error(
        `[ProductsService]: PostgreSQL pricing/inventory write failed. Initiating compensating rollback on MongoDB (${mongoId}): ${pgError.message}`
      );
      try {
        await Product.findByIdAndDelete(mongoId);
        logger.info(`[ProductsService]: Compensating rollback succeeded for MongoDB product ${mongoId}`);
      } catch (cleanupError) {
        logger.error(`[ProductsService CRITICAL]: Compensating rollback failed: ${cleanupError.message}`);
      }

      throw new DatabaseError(`Failed to initialize product pricing and inventory in PostgreSQL: ${pgError.message}`);
    }

    logger.info(`[ProductsService]: Successfully created product '${createdMongoProduct.title}' across dual databases.`);
    return await this.getProductBySlug(data.slug);
  }

  /**
   * Get paginated product list with real-time PostgreSQL prices and stock
   */
  async getProducts(query = {}) {
    const page = Math.max(1, parseInt(query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const mongoFilter = { status: query.status || 'active' };
    const categorySlug = query.category || query.categorySlug;
    const brandSlug = query.brand || query.brandSlug;

    if (categorySlug) {
      mongoFilter['category.slug'] = categorySlug.toLowerCase();
    }
    if (brandSlug) {
      mongoFilter['brand.slug'] = brandSlug.toLowerCase();
    }
    if (query.featured === 'true') {
      mongoFilter.featured = true;
    } else if (query.featured === 'false') {
      mongoFilter.featured = false;
    }
    if (query.search) {
      mongoFilter.$text = { $search: query.search };
    }

    // 1. Query MongoDB Catalog
    const [rawProducts, total] = await Promise.all([
      Product.find(mongoFilter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Product.countDocuments(mongoFilter)
    ]);

    if (rawProducts.length === 0) {
      return {
        items: [],
        page,
        limit,
        total: 0,
        pages: 0
      };
    }

    const mongoIds = rawProducts.map((p) => String(p._id));

    // 2. Batch query PostgreSQL for Prices & Inventory
    const [prices, inventories] = await Promise.all([
      ProductPriceEntity.batchFindByMongoIds(mongoIds),
      InventoryEntity.batchFindByMongoIds(mongoIds)
    ]);

    // 3. Map pricing and stock by Mongo ID
    const priceMap = new Map();
    prices.forEach((p) => {
      if (!priceMap.has(p.product_mongo_id)) priceMap.set(p.product_mongo_id, []);
      priceMap.get(p.product_mongo_id).push(p);
    });

    const inventoryMap = new Map();
    inventories.forEach((i) => {
      if (!inventoryMap.has(i.product_mongo_id)) inventoryMap.set(i.product_mongo_id, []);
      inventoryMap.get(i.product_mongo_id).push(i);
    });

    // 4. Format into Canonical Product DTOs
    const canonicalItems = rawProducts.map((p) => {
      const pId = String(p._id);
      return ProductsService.formatCanonicalProduct(
        p,
        priceMap.get(pId) || [],
        inventoryMap.get(pId) || []
      );
    });

    return {
      items: canonicalItems,
      page,
      limit,
      total,
      pages: Math.ceil(total / limit)
    };
  }

  /**
   * Get single product by slug with full variant pricing and live stock
   */
  async getProductBySlug(slug) {
    const prod = await Product.findOne({ slug: slug.toLowerCase() }).lean();
    if (!prod) {
      throw new NotFoundError(`Product with slug '${slug}' not found.`);
    }

    const prodId = String(prod._id);

    // Query PostgreSQL for all variant prices and stock
    const [prices, inventories] = await Promise.all([
      ProductPriceEntity.findByMongoId(prodId),
      InventoryEntity.getStock(prodId)
    ]);

    return ProductsService.formatCanonicalProduct(prod, prices, inventories);
  }

  /**
   * Get featured products
   */
  async getFeaturedProducts(limit = 8) {
    return await this.getProducts({ featured: 'true', limit });
  }

  /**
   * Update product metadata or pricing
   */
  async updateProduct(id, data) {
    const prod = await Product.findById(id);
    if (!prod) {
      throw new NotFoundError(`Product with id '${id}' not found.`);
    }

    // Update MongoDB document
    const updatedMongo = await Product.findByIdAndUpdate(id, data, { new: true }).lean();

    // Update PostgreSQL if basePrice or baseStock provided
    if (data.basePrice !== undefined || data.baseStock !== undefined) {
      const baseSku = data.baseSku || `${updatedMongo.slug}-base`;
      if (data.basePrice !== undefined) {
        await ProductPriceEntity.updatePrice(baseSku, {
          price: data.basePrice,
          compareAtPrice: data.compareAtPrice,
          isActive: true
        });
      }
      if (data.baseStock !== undefined) {
        await InventoryEntity.updateStock(baseSku, {
          quantityAvailable: data.baseStock
        });
      }
    }

    return await this.getProductBySlug(updatedMongo.slug);
  }

  /**
   * Archive / Delete product
   */
  async deleteProduct(id) {
    const prod = await Product.findById(id);
    if (!prod) {
      throw new NotFoundError(`Product with id '${id}' not found.`);
    }

    const mongoId = String(prod._id);

    // Remove from MongoDB
    await Product.findByIdAndDelete(mongoId);

    // Remove from PostgreSQL
    await Promise.allSettled([
      ProductPriceEntity.deleteByMongoId(mongoId),
      InventoryEntity.deleteByMongoId(mongoId)
    ]);

    logger.info(`[ProductsService]: Deleted product '${prod.title}' (ID: ${mongoId}) across dual databases.`);
    return { id: mongoId, deleted: true };
  }

  formatCanonicalProduct(prod, prices = [], inventories = []) {
    return ProductsService.formatCanonicalProduct(prod, prices, inventories);
  }
}

const instance = new ProductsService();
instance.ProductsService = ProductsService;
instance.formatCanonicalProduct = ProductsService.formatCanonicalProduct;

module.exports = instance;
