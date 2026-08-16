const Brand = require('../models/mongodb/Brand');
const { NotFoundError, ConflictError } = require('../utils/apiError');
const logger = require('../utils/logger');

/**
 * Brands Service — Authoritative MongoDB Brand Directory SSoT
 */
class BrandsService {
  async listBrands(query = {}) {
    const filter = query.includeInactive === 'true' ? {} : { isActive: true };
    return await Brand.find(filter).sort({ name: 1 }).lean();
  }

  async getBrandBySlug(slug) {
    const brand = await Brand.findOne({ slug: slug.toLowerCase() }).lean();
    if (!brand) {
      throw new NotFoundError(`Brand with slug '${slug}' not found.`);
    }
    return brand;
  }

  async createBrand(data) {
    const existing = await Brand.findOne({ slug: data.slug.toLowerCase() }).lean();
    if (existing) {
      throw new ConflictError(`Brand with slug '${data.slug}' already exists.`);
    }

    const brand = new Brand({
      name: data.name.trim(),
      slug: data.slug.toLowerCase().trim(),
      description: data.description || '',
      logo: data.logo || { url: '', alt: '' },
      website: data.website || '',
      featured: !!data.featured,
      isActive: data.isActive !== undefined ? !!data.isActive : true
    });

    await brand.save();
    logger.info(`[BrandsService]: Created brand '${brand.name}' (${brand.slug})`);
    return brand.toObject();
  }

  async updateBrand(id, data) {
    const brand = await Brand.findById(id);
    if (!brand) {
      throw new NotFoundError(`Brand with id '${id}' not found.`);
    }

    if (data.slug && data.slug.toLowerCase() !== brand.slug) {
      const existing = await Brand.findOne({ slug: data.slug.toLowerCase(), _id: { $ne: id } }).lean();
      if (existing) {
        throw new ConflictError(`Brand with slug '${data.slug}' already exists.`);
      }
    }

    const updated = await Brand.findByIdAndUpdate(id, data, { new: true }).lean();
    logger.info(`[BrandsService]: Updated brand '${id}'`);
    return updated;
  }

  async deleteBrand(id) {
    const brand = await Brand.findById(id);
    if (!brand) {
      throw new NotFoundError(`Brand with id '${id}' not found.`);
    }

    await Brand.findByIdAndDelete(id);
    logger.info(`[BrandsService]: Deleted brand '${id}'`);
    return { id, deleted: true };
  }
}

module.exports = new BrandsService();
