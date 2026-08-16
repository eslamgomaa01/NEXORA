const Category = require('../models/mongodb/Category');
const { NotFoundError, ConflictError } = require('../utils/apiError');
const logger = require('../utils/logger');

/**
 * Categories Service — Authoritative MongoDB Taxonomy SSoT
 */
class CategoriesService {
  async listCategories(query = {}) {
    const filter = query.includeInactive === 'true' ? {} : { isActive: true };
    return await Category.find(filter).sort({ order: 1, name: 1 }).lean();
  }

  async getCategoryBySlug(slug) {
    const category = await Category.findOne({ slug: slug.toLowerCase() }).lean();
    if (!category) {
      throw new NotFoundError(`Category with slug '${slug}' not found.`);
    }
    return category;
  }

  async createCategory(data) {
    const existing = await Category.findOne({ slug: data.slug.toLowerCase() }).lean();
    if (existing) {
      throw new ConflictError(`Category with slug '${data.slug}' already exists.`);
    }

    const cat = new Category({
      name: data.name.trim(),
      slug: data.slug.toLowerCase().trim(),
      description: data.description || '',
      image: data.image || { url: '', alt: '' },
      icon: data.icon || 'grid',
      parentId: data.parentId || null,
      ancestors: data.ancestors || [],
      featured: !!data.featured,
      isActive: data.isActive !== undefined ? !!data.isActive : true,
      order: data.order || 0,
      seo: data.seo || {}
    });

    await cat.save();
    logger.info(`[CategoriesService]: Created category '${cat.name}' (${cat.slug})`);
    return cat.toObject();
  }

  async updateCategory(id, data) {
    const category = await Category.findById(id);
    if (!category) {
      throw new NotFoundError(`Category with id '${id}' not found.`);
    }

    if (data.slug && data.slug.toLowerCase() !== category.slug) {
      const existing = await Category.findOne({ slug: data.slug.toLowerCase(), _id: { $ne: id } }).lean();
      if (existing) {
        throw new ConflictError(`Category with slug '${data.slug}' already exists.`);
      }
    }

    const updated = await Category.findByIdAndUpdate(id, data, { new: true }).lean();
    logger.info(`[CategoriesService]: Updated category '${id}'`);
    return updated;
  }

  async deleteCategory(id) {
    const category = await Category.findById(id);
    if (!category) {
      throw new NotFoundError(`Category with id '${id}' not found.`);
    }

    await Category.findByIdAndDelete(id);
    logger.info(`[CategoriesService]: Deleted category '${id}'`);
    return { id, deleted: true };
  }
}

module.exports = new CategoriesService();
