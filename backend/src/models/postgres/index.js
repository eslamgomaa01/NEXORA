const crypto = require('crypto');
const PostgresClient = require('../../database/postgresClient');

/**
 * PostgreSQL Data Access Layer (Entities)
 * SINGLE SOURCE OF TRUTH for Users, Credentials, Auth Tokens, Addresses, Orders & Inventory.
 */

const UserEntity = {
  async findById(id) {
    const res = await PostgresClient.query(
      `SELECT id, public_id, email, first_name, last_name, phone, avatar_url, role, status, email_verified, email_verified_at, last_login_at, created_at, updated_at
       FROM users 
       WHERE id = $1 AND deleted_at IS NULL`,
      [id]
    );
    return res.rows[0] || null;
  },

  async findByPublicId(publicId) {
    const res = await PostgresClient.query(
      `SELECT id, public_id, email, first_name, last_name, phone, avatar_url, role, status, email_verified, email_verified_at, last_login_at, created_at, updated_at
       FROM users 
       WHERE public_id = $1 AND deleted_at IS NULL`,
      [publicId]
    );
    return res.rows[0] || null;
  },

  async findByEmail(email) {
    const cleanEmail = (email || '').toLowerCase().trim();
    const res = await PostgresClient.query(
      `SELECT id, public_id, email, password_hash, first_name, last_name, phone, avatar_url, role, status, email_verified, failed_login_attempts, locked_until, created_at
       FROM users 
       WHERE email = $1 AND deleted_at IS NULL`,
      [cleanEmail]
    );
    return res.rows[0] || null;
  },

  async create({ email, passwordHash, firstName, lastName, phone = null, role = 'CUSTOMER', avatarUrl = null }) {
    const cleanEmail = email.toLowerCase().trim();
    const publicId = `usr_${crypto.randomBytes(16).toString('hex')}`;

    const res = await PostgresClient.query(
      `INSERT INTO users (public_id, email, password_hash, first_name, last_name, phone, avatar_url, role, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'ACTIVE')
       RETURNING id, public_id, email, first_name, last_name, phone, avatar_url, role, status, email_verified, created_at`,
      [publicId, cleanEmail, passwordHash, firstName.trim(), lastName.trim(), phone, avatarUrl, role.toUpperCase()]
    );
    return res.rows[0];
  },

  async updateProfile(id, { firstName, lastName, phone, avatarUrl }) {
    const res = await PostgresClient.query(
      `UPDATE users 
       SET first_name = COALESCE($1, first_name),
           last_name = COALESCE($2, last_name),
           phone = COALESCE($3, phone),
           avatar_url = COALESCE($4, avatar_url),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $5 AND deleted_at IS NULL
       RETURNING id, public_id, email, first_name, last_name, phone, avatar_url, role, status, email_verified, updated_at`,
      [firstName, lastName, phone, avatarUrl, id]
    );
    return res.rows[0] || null;
  },

  async updatePasswordHash(id, newPasswordHash) {
    const res = await PostgresClient.query(
      `UPDATE users 
       SET password_hash = $1, 
           failed_login_attempts = 0,
           locked_until = NULL,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $2 AND deleted_at IS NULL
       RETURNING id, public_id, email`,
      [newPasswordHash, id]
    );
    return res.rows[0] || null;
  },

  async incrementFailedLogin(id, maxAttempts = 5, lockDurationMinutes = 15) {
    const res = await PostgresClient.query(
      `UPDATE users 
       SET failed_login_attempts = failed_login_attempts + 1,
           locked_until = CASE 
             WHEN (failed_login_attempts + 1) >= $2 THEN CURRENT_TIMESTAMP + ($3 || ' minutes')::INTERVAL
             ELSE locked_until
           END,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $1
       RETURNING failed_login_attempts, locked_until`,
      [id, maxAttempts, lockDurationMinutes]
    );
    return res.rows[0];
  },

  async resetFailedLogin(id) {
    await PostgresClient.query(
      `UPDATE users 
       SET failed_login_attempts = 0,
           locked_until = NULL,
           last_login_at = CURRENT_TIMESTAMP,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $1`,
      [id]
    );
  },

  async setEmailVerified(id) {
    const res = await PostgresClient.query(
      `UPDATE users 
       SET email_verified = TRUE,
           email_verified_at = CURRENT_TIMESTAMP,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $1
       RETURNING id, email, email_verified, email_verified_at`,
      [id]
    );
    return res.rows[0] || null;
  },

  async listAll(limit = 20, offset = 0) {
    const res = await PostgresClient.query(
      `SELECT id, public_id, email, first_name, last_name, phone, role, status, email_verified, created_at, last_login_at
       FROM users 
       WHERE deleted_at IS NULL
       ORDER BY created_at DESC 
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    );
    return res.rows;
  }
};

const AuthTokenEntity = {
  async createRefreshToken({ userId, tokenHash, familyId = null, expiresAt }) {
    const res = await PostgresClient.query(
      `INSERT INTO auth_tokens (user_id, token_hash, type, family_id, expires_at)
       VALUES ($1, $2, 'REFRESH', COALESCE($3, uuid_generate_v4()), $4)
       RETURNING id, user_id, token_hash, family_id, expires_at`,
      [userId, tokenHash, familyId, expiresAt]
    );
    return res.rows[0];
  },

  async findValidToken(tokenHash, type) {
    const res = await PostgresClient.query(
      `SELECT id, user_id, token_hash, type, family_id, expires_at, is_used, is_revoked
       FROM auth_tokens 
       WHERE token_hash = $1 
         AND type = $2 
         AND expires_at > CURRENT_TIMESTAMP`,
      [tokenHash, type]
    );
    return res.rows[0] || null;
  },

  async rotateRefreshToken(oldTokenHash, newTokenHash, newExpiresAt) {
    return await PostgresClient.withTransaction(async (client) => {
      // 1. Invalidate old refresh token
      const oldRes = await client.query(
        `UPDATE auth_tokens 
         SET is_used = TRUE, is_revoked = TRUE 
         WHERE token_hash = $1 AND type = 'REFRESH' AND is_revoked = FALSE
         RETURNING user_id, family_id`,
        [oldTokenHash]
      );

      if (oldRes.rows.length === 0) {
        throw new Error('Refresh token already consumed or revoked.');
      }

      const { user_id, family_id } = oldRes.rows[0];

      // 2. Insert new rotated token in same token family
      const newRes = await client.query(
        `INSERT INTO auth_tokens (user_id, token_hash, type, family_id, expires_at)
         VALUES ($1, $2, 'REFRESH', $3, $4)
         RETURNING id, user_id, family_id, expires_at`,
        [user_id, newTokenHash, family_id, newExpiresAt]
      );

      return {
        userId: user_id,
        familyId: family_id,
        newToken: newRes.rows[0]
      };
    });
  },

  async revokeFamily(familyId) {
    await PostgresClient.query(
      `UPDATE auth_tokens 
       SET is_revoked = TRUE 
       WHERE family_id = $1`,
      [familyId]
    );
  },

  async revokeAllUserTokens(userId, type = 'REFRESH') {
    await PostgresClient.query(
      `UPDATE auth_tokens 
       SET is_revoked = TRUE 
       WHERE user_id = $1 AND type = $2`,
      [userId, type]
    );
  },

  async createOneTimeToken({ userId, tokenHash, type, expiresAt }) {
    // Invalidate prior unused tokens of this type for this user
    await PostgresClient.query(
      `UPDATE auth_tokens 
       SET is_revoked = TRUE 
       WHERE user_id = $1 AND type = $2 AND is_used = FALSE`,
      [userId, type]
    );

    const res = await PostgresClient.query(
      `INSERT INTO auth_tokens (user_id, token_hash, type, expires_at)
       VALUES ($1, $2, $3, $4)
       RETURNING id, user_id, type, expires_at`,
      [userId, tokenHash, type, expiresAt]
    );
    return res.rows[0];
  },

  async consumeOneTimeToken(tokenHash, type) {
    const res = await PostgresClient.query(
      `UPDATE auth_tokens 
       SET is_used = TRUE 
       WHERE token_hash = $1 
         AND type = $2 
         AND is_used = FALSE 
         AND is_revoked = FALSE 
         AND expires_at > CURRENT_TIMESTAMP
       RETURNING user_id`,
      [tokenHash, type]
    );
    return res.rows[0] || null;
  }
};

const AddressEntity = {
  async findByUserId(userId) {
    const res = await PostgresClient.query(
      `SELECT id, user_id, label, first_name, last_name, phone, address_line_1, address_line_2, city, state, postal_code, country, is_default, created_at, updated_at
       FROM addresses 
       WHERE user_id = $1 
       ORDER BY is_default DESC, created_at DESC`,
      [userId]
    );
    return res.rows;
  },

  async findByIdAndUserId(id, userId) {
    const res = await PostgresClient.query(
      `SELECT * FROM addresses WHERE id = $1 AND user_id = $2`,
      [id, userId]
    );
    return res.rows[0] || null;
  },

  async create(userId, data) {
    return await PostgresClient.withTransaction(async (client) => {
      // If setting default, clear other defaults first
      if (data.isDefault) {
        await client.query(
          `UPDATE addresses SET is_default = FALSE WHERE user_id = $1`,
          [userId]
        );
      }

      const res = await client.query(
        `INSERT INTO addresses (user_id, label, first_name, last_name, phone, address_line_1, address_line_2, city, state, postal_code, country, is_default)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
         RETURNING *`,
        [
          userId,
          data.label || 'Home',
          data.firstName,
          data.lastName,
          data.phone || null,
          data.addressLine1,
          data.addressLine2 || null,
          data.city,
          data.state,
          data.postalCode,
          data.country || 'United States',
          !!data.isDefault
        ]
      );
      return res.rows[0];
    });
  },

  async update(id, userId, data) {
    return await PostgresClient.withTransaction(async (client) => {
      if (data.isDefault) {
        await client.query(
          `UPDATE addresses SET is_default = FALSE WHERE user_id = $1`,
          [userId]
        );
      }

      const res = await client.query(
        `UPDATE addresses 
         SET label = COALESCE($1, label),
             first_name = COALESCE($2, first_name),
             last_name = COALESCE($3, last_name),
             phone = COALESCE($4, phone),
             address_line_1 = COALESCE($5, address_line_1),
             address_line_2 = COALESCE($6, address_line_2),
             city = COALESCE($7, city),
             state = COALESCE($8, state),
             postal_code = COALESCE($9, postal_code),
             country = COALESCE($10, country),
             is_default = COALESCE($11, is_default),
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $12 AND user_id = $13
         RETURNING *`,
        [
          data.label,
          data.firstName,
          data.lastName,
          data.phone,
          data.addressLine1,
          data.addressLine2,
          data.city,
          data.state,
          data.postalCode,
          data.country,
          data.isDefault,
          id,
          userId
        ]
      );
      return res.rows[0] || null;
    });
  },

  async delete(id, userId) {
    const res = await PostgresClient.query(
      `DELETE FROM addresses WHERE id = $1 AND user_id = $2 RETURNING id`,
      [id, userId]
    );
    return res.rowCount > 0;
  },

  async setDefault(id, userId) {
    return await PostgresClient.withTransaction(async (client) => {
      await client.query(
        `UPDATE addresses SET is_default = FALSE WHERE user_id = $1`,
        [userId]
      );
      const res = await client.query(
        `UPDATE addresses SET is_default = TRUE, updated_at = CURRENT_TIMESTAMP WHERE id = $1 AND user_id = $2 RETURNING *`,
        [id, userId]
      );
      return res.rows[0] || null;
    });
  }
};

const OrderItemEntity = {
  async findByOrderId(orderId, client = null) {
    const queryExec = client ? client.query.bind(client) : PostgresClient.query;
    const res = await queryExec(
      `SELECT * FROM order_items WHERE order_id = $1 ORDER BY created_at ASC`,
      [orderId]
    );
    return res.rows;
  },

  async batchFindByOrderIds(orderIds) {
    if (!orderIds || orderIds.length === 0) return [];
    const placeholders = orderIds.map((_, i) => `$${i + 1}`).join(', ');
    const res = await PostgresClient.query(
      `SELECT * FROM order_items WHERE order_id IN (${placeholders}) ORDER BY created_at ASC`,
      orderIds
    );
    return res.rows;
  }
};

const OrderEntity = {
  async findById(id) {
    const res = await PostgresClient.query('SELECT * FROM orders WHERE id = $1', [id]);
    return res.rows[0] || null;
  },

  async findByOrderNumber(orderNumber) {
    const res = await PostgresClient.query('SELECT * FROM orders WHERE order_number = $1', [orderNumber]);
    return res.rows[0] || null;
  },

  async findByUserId(userId, limit = 50, offset = 0) {
    const res = await PostgresClient.query(
      'SELECT * FROM orders WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2 OFFSET $3',
      [userId, limit, offset]
    );
    return res.rows;
  },

  async listAll(limit = 50, offset = 0) {
    const res = await PostgresClient.query(
      `SELECT o.*, u.email as user_email, u.first_name as user_first_name, u.last_name as user_last_name
       FROM orders o
       LEFT JOIN users u ON o.user_id = u.id
       ORDER BY o.created_at DESC
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    );
    return res.rows;
  },

  async countAll() {
    const res = await PostgresClient.query('SELECT COUNT(*) as total, COALESCE(SUM(total), 0) as total_revenue FROM orders');
    return res.rows[0];
  },

  async updateStatus(id, status) {
    const res = await PostgresClient.query(
      `UPDATE orders SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *`,
      [status, id]
    );
    return res.rows[0] || null;
  }
};

const ProductPriceEntity = {
  async createPrice({ productMongoId, variantSku, variantName = null, price, compareAtPrice = null, currency = 'USD', isBase = false, isActive = true }, client = null) {
    const queryExec = client ? client.query.bind(client) : PostgresClient.query;
    const res = await queryExec(
      `INSERT INTO product_prices (product_mongo_id, variant_sku, variant_name, price, compare_at_price, currency, is_base, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [productMongoId, variantSku, variantName, price, compareAtPrice, currency, isBase, isActive]
    );
    return res.rows[0];
  },

  async findByMongoId(productMongoId) {
    const res = await PostgresClient.query(
      `SELECT id, product_mongo_id, variant_sku, variant_name, price, compare_at_price, currency, is_base, is_active, created_at, updated_at
       FROM product_prices
       WHERE product_mongo_id = $1 AND is_active = TRUE
       ORDER BY is_base DESC, created_at ASC`,
      [productMongoId]
    );
    return res.rows;
  },

  async findBySku(variantSku) {
    const res = await PostgresClient.query(
      `SELECT * FROM product_prices WHERE variant_sku = $1`,
      [variantSku]
    );
    return res.rows[0] || null;
  },

  async batchFindByMongoIds(productMongoIds) {
    if (!productMongoIds || productMongoIds.length === 0) return [];
    const placeholders = productMongoIds.map((_, i) => `$${i + 1}`).join(', ');
    const res = await PostgresClient.query(
      `SELECT id, product_mongo_id, variant_sku, variant_name, price, compare_at_price, currency, is_base, is_active
       FROM product_prices
       WHERE product_mongo_id IN (${placeholders}) AND is_active = TRUE`,
      productMongoIds
    );
    return res.rows;
  },

  async updatePrice(variantSku, { price, compareAtPrice, isActive }, client = null) {
    const queryExec = client ? client.query.bind(client) : PostgresClient.query;
    const res = await queryExec(
      `UPDATE product_prices
       SET price = COALESCE($1, price),
           compare_at_price = COALESCE($2, compare_at_price),
           is_active = COALESCE($3, is_active),
           updated_at = CURRENT_TIMESTAMP
       WHERE variant_sku = $4
       RETURNING *`,
      [price, compareAtPrice, isActive, variantSku]
    );
    return res.rows[0] || null;
  },

  async deleteByMongoId(productMongoId, client = null) {
    const queryExec = client ? client.query.bind(client) : PostgresClient.query;
    const res = await queryExec(
      `DELETE FROM product_prices WHERE product_mongo_id = $1 RETURNING id`,
      [productMongoId]
    );
    return res.rowCount;
  }
};

const InventoryEntity = {
  async createInventory({ productMongoId, sku, quantityAvailable = 0, quantityReserved = 0, reorderThreshold = 10, unitCost = 0 }, client = null) {
    const queryExec = client ? client.query.bind(client) : PostgresClient.query;
    const res = await queryExec(
      `INSERT INTO inventory (product_mongo_id, sku, quantity_available, quantity_reserved, reorder_threshold, unit_cost)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [productMongoId, sku, quantityAvailable, quantityReserved, reorderThreshold, unitCost]
    );
    return res.rows[0];
  },

  async getStock(productMongoId) {
    const res = await PostgresClient.query(
      `SELECT sku, quantity_available, quantity_reserved, reorder_threshold
       FROM inventory
       WHERE product_mongo_id = $1`,
      [productMongoId]
    );
    return res.rows;
  },

  async findBySku(sku) {
    const res = await PostgresClient.query(
      `SELECT * FROM inventory WHERE sku = $1`,
      [sku]
    );
    return res.rows[0] || null;
  },

  async batchFindByMongoIds(productMongoIds) {
    if (!productMongoIds || productMongoIds.length === 0) return [];
    const placeholders = productMongoIds.map((_, i) => `$${i + 1}`).join(', ');
    const res = await PostgresClient.query(
      `SELECT id, product_mongo_id, sku, quantity_available, quantity_reserved, reorder_threshold
       FROM inventory
       WHERE product_mongo_id IN (${placeholders})`,
      productMongoIds
    );
    return res.rows;
  },

  async updateStock(sku, { quantityAvailable, quantityReserved }, client = null) {
    const queryExec = client ? client.query.bind(client) : PostgresClient.query;
    const res = await queryExec(
      `UPDATE inventory
       SET quantity_available = COALESCE($1, quantity_available),
           quantity_reserved = COALESCE($2, quantity_reserved),
           updated_at = CURRENT_TIMESTAMP
       WHERE sku = $3
       RETURNING *`,
      [quantityAvailable, quantityReserved, sku]
    );
    return res.rows[0] || null;
  },

  async deleteByMongoId(productMongoId, client = null) {
    const queryExec = client ? client.query.bind(client) : PostgresClient.query;
    const res = await queryExec(
      `DELETE FROM inventory WHERE product_mongo_id = $1 RETURNING id`,
      [productMongoId]
    );
    return res.rowCount;
  }
};

const PaymentEntity = {
  async createPayment({ orderId, provider = 'STRIPE', providerPaymentId = null, providerCustomerId = null, amount, currency = 'USD', status = 'PENDING', failureReason = null, idempotencyKey = null, metadata = null }, client = null) {
    const queryExec = client ? client.query.bind(client) : PostgresClient.query;
    const res = await queryExec(
      `INSERT INTO payments (
        order_id, provider, provider_payment_id, provider_customer_id, 
        amount, currency, status, failure_reason, idempotency_key, metadata
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING *`,
      [
        orderId,
        provider,
        providerPaymentId,
        providerCustomerId,
        amount,
        currency,
        status,
        failureReason,
        idempotencyKey,
        metadata ? JSON.stringify(metadata) : null
      ]
    );
    return res.rows[0];
  },

  async findById(id, client = null) {
    const queryExec = client ? client.query.bind(client) : PostgresClient.query;
    const res = await queryExec('SELECT * FROM payments WHERE id = $1', [id]);
    return res.rows[0] || null;
  },

  async findByProviderPaymentId(providerPaymentId, client = null) {
    const queryExec = client ? client.query.bind(client) : PostgresClient.query;
    const res = await queryExec('SELECT * FROM payments WHERE provider_payment_id = $1', [providerPaymentId]);
    return res.rows[0] || null;
  },

  async findByOrderId(orderId, client = null) {
    const queryExec = client ? client.query.bind(client) : PostgresClient.query;
    const res = await queryExec('SELECT * FROM payments WHERE order_id = $1 ORDER BY created_at DESC', [orderId]);
    return res.rows;
  },

  async updateStatus(id, { status, failureReason = null, providerPaymentId = null, paidAt = null }, client = null) {
    const queryExec = client ? client.query.bind(client) : PostgresClient.query;
    const res = await queryExec(
      `UPDATE payments
       SET status = $1,
           failure_reason = COALESCE($2, failure_reason),
           provider_payment_id = COALESCE($3, provider_payment_id),
           paid_at = COALESCE($4, paid_at),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $5
       RETURNING *`,
      [status, failureReason, providerPaymentId, paidAt, id]
    );
    return res.rows[0] || null;
  },

  async updateStatusByProviderPaymentId(providerPaymentId, { status, failureReason = null, paidAt = null }, client = null) {
    const queryExec = client ? client.query.bind(client) : PostgresClient.query;
    const res = await queryExec(
      `UPDATE payments
       SET status = $1,
           failure_reason = COALESCE($2, failure_reason),
           paid_at = COALESCE($3, paid_at),
           updated_at = CURRENT_TIMESTAMP
       WHERE provider_payment_id = $4
       RETURNING *`,
      [status, failureReason, paidAt, providerPaymentId]
    );
    return res.rows[0] || null;
  }
};

module.exports = {
  UserEntity,
  AuthTokenEntity,
  AddressEntity,
  OrderEntity,
  OrderItemEntity,
  PaymentEntity,
  ProductPriceEntity,
  InventoryEntity
};

