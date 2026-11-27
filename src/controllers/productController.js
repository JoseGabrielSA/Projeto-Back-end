
const { Op } = require('sequelize');
const { Product, Category, ProductImage, ProductOption } = require('../models');

const includes = [
  { model: ProductImage, as: 'images' },
  { model: ProductOption, as: 'options' },
  { model: Category, as: 'categories' }
];

const allowedFields = [
  'id',
  'enabled',
  'name',
  'slug',
  'use_in_menu',
  'stock',
  'description',
  'price',
  'price_with_discount',
  'createdAt',
  'updatedAt'
];

function validateProduct(data, partial = false) {
  const errors = [];

  if (!partial || data.name !== undefined) {
    if (typeof data.name !== 'string' || !data.name.trim()) {
      errors.push('Nome deve ser uma string não vazia');
    }
  }

  if (!partial || data.slug !== undefined) {
    if (typeof data.slug !== 'string' || !data.slug.trim()) {
      errors.push('Slug deve ser uma string não vazia');
    }
  }

  for (const field of ['enabled', 'use_in_menu']) {
    if (data[field] !== undefined && typeof data[field] !== 'boolean') {
      errors.push(`${field} deve ser booleano`);
    }
  }

  if (data.stock !== undefined) {
    if (!Number.isInteger(data.stock) || data.stock < 0) {
      errors.push('Estoque deve ser um número inteiro maior ou igual a zero');
    }
  }

  for (const field of ['price', 'price_with_discount']) {
    if (!partial || data[field] !== undefined) {
      if (
        typeof data[field] !== 'number' ||
        !Number.isFinite(data[field]) ||
        data[field] < 0
      ) {
        errors.push(`${field} deve ser um número maior ou igual a zero`);
      }
    }
  }

  if (
    data.price !== undefined &&
    data.price_with_discount !== undefined &&
    data.price_with_discount > data.price
  ) {
    errors.push('Preço com desconto não pode ser maior que o preço original');
  }

  if (
    data.description !== undefined &&
    typeof data.description !== 'string'
  ) {
    errors.push('Descrição deve ser uma string');
  }

  if (data.images !== undefined && !Array.isArray(data.images)) {
    errors.push('Imagens devem ser enviadas em formato de lista');
  }

  if (data.options !== undefined && !Array.isArray(data.options)) {
    errors.push('Opções devem ser enviadas em formato de lista');
  }

  if (data.categoryIds !== undefined && (
    !Array.isArray(data.categoryIds) ||
    !data.categoryIds.every(id => Number.isInteger(id) && id > 0)
  )) {
    errors.push('categoryIds deve conter apenas IDs inteiros positivos');
  }

  if (Array.isArray(data.images)) {
    data.images.forEach((image, index) => {
      if (
        !image ||
        typeof image !== 'object' ||
        Array.isArray(image) ||
        typeof image.path !== 'string' ||
        !image.path.trim()
      ) {
        errors.push(`Imagem na posição ${index} deve possuir um path válido`);
      }

      if (image?.enabled !== undefined && typeof image.enabled !== 'boolean') {
        errors.push(`enabled da imagem na posição ${index} deve ser booleano`);
      }
    });
  }

  if (Array.isArray(data.options)) {
    data.options.forEach((option, index) => {
      if (
        !option ||
        typeof option !== 'object' ||
        Array.isArray(option) ||
        typeof option.title !== 'string' ||
        !option.title.trim()
      ) {
        errors.push(`Opção na posição ${index} deve possuir um título válido`);
        return;
      }

      if (
        option.shape !== undefined &&
        !['square', 'circle'].includes(option.shape)
      ) {
        errors.push(`Formato da opção na posição ${index} é inválido`);
      }

      if (
        option.type !== undefined &&
        !['text', 'color'].includes(option.type)
      ) {
        errors.push(`Tipo da opção na posição ${index} é inválido`);
      }

      if (
        option.radius !== undefined &&
        (!Number.isInteger(option.radius) || option.radius < 0)
      ) {
        errors.push(`Raio da opção na posição ${index} é inválido`);
      }

      if (
        option.values !== undefined &&
        typeof option.values !== 'string'
      ) {
        errors.push(`Valores da opção na posição ${index} devem ser uma string`);
      }
    });
  }

  return errors;
}

async function validateCategories(categoryIds) {
  if (categoryIds === undefined) return true;

  const uniqueIds = [...new Set(categoryIds)];
  const count = await Category.count({
    where: { id: { [Op.in]: uniqueIds } }
  });

  return count === uniqueIds.length;
}

async function getAllProducts(req, res) {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 100);
    const offset = (page - 1) * limit;
    const orderBy = req.query.orderBy || 'id';
    const order = req.query.order?.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

    if (!['id', 'name', 'price', 'stock', 'createdAt'].includes(orderBy)) {
      return res.status(400).json({ message: 'Campo de ordenação inválido' });
    }

    const where = {};

    if (req.query.minPrice !== undefined || req.query.maxPrice !== undefined) {
      where.price = {};

      if (req.query.minPrice !== undefined) {
        const minPrice = Number(req.query.minPrice);

        if (!Number.isFinite(minPrice) || minPrice < 0) {
          return res.status(400).json({ message: 'Preço mínimo inválido' });
        }

        where.price[Op.gte] = minPrice;
      }

      if (req.query.maxPrice !== undefined) {
        const maxPrice = Number(req.query.maxPrice);

        if (!Number.isFinite(maxPrice) || maxPrice < 0) {
          return res.status(400).json({ message: 'Preço máximo inválido' });
        }

        where.price[Op.lte] = maxPrice;
      }

      if (
        where.price[Op.gte] !== undefined &&
        where.price[Op.lte] !== undefined &&
        where.price[Op.gte] > where.price[Op.lte]
      ) {
        return res.status(400).json({
          message: 'Preço mínimo não pode ser maior que o máximo'
        });
      }
    }

    if (req.query.enabled !== undefined) {
      if (!['true', 'false'].includes(req.query.enabled)) {
        return res.status(400).json({
          message: 'Filtro enabled deve ser true ou false'
        });
      }

      where.enabled = req.query.enabled === 'true';
    }

    let attributes = allowedFields;

    if (req.query.fields) {
      attributes = req.query.fields.split(',').map(field => field.trim());

      if (
        attributes.length === 0 ||
        attributes.some(field => !allowedFields.includes(field))
      ) {
        return res.status(400).json({
          message: 'Um ou mais campos solicitados são inválidos'
        });
      }
    }

    const { count, rows } = await Product.findAndCountAll({
      where,
      attributes,
      limit,
      offset,
      order: [[orderBy, order]],
      distinct: true,
      include: includes
    });

    return res.status(200).json({
      data: rows,
      pagination: {
        page,
        limit,
        total: count,
        totalPages: Math.ceil(count / limit)
      }
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Erro interno do servidor' });
  }
}

async function getProductById(req, res) {
  try {
    const product = await Product.findByPk(req.params.id, {
      include: includes
    });

    if (!product) {
      return res.status(404).json({ message: 'Produto não encontrado' });
    }

    return res.status(200).json(product);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Erro interno do servidor' });
  }
}

async function searchProducts(req, res) {
  try {
    const { name, category } = req.query;
    const where = {};

    if (name) {
      where.name = { [Op.like]: `%${name}%` };
    }

    const categoryInclude = {
      model: Category,
      as: 'categories'
    };

    if (category) {
      categoryInclude.where = {
        name: { [Op.like]: `%${category}%` }
      };
    }

    const products = await Product.findAll({
      where,
      include: [
        { model: ProductImage, as: 'images' },
        { model: ProductOption, as: 'options' },
        categoryInclude
      ]
    });

    return res.status(200).json(products);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Erro interno do servidor' });
  }
}

async function createProduct(req, res) {
  const transaction = await Product.sequelize.transaction();

  try {
    const errors = validateProduct(req.body);

    if (errors.length) {
      await transaction.rollback();
      return res.status(400).json({ message: 'Dados inválidos', errors });
    }

    const {
      enabled,
      name,
      slug,
      use_in_menu,
      stock,
      description,
      price,
      price_with_discount,
      images,
      options,
      categoryIds
    } = req.body;

    const categoriesValid = await validateCategories(categoryIds);

    if (!categoriesValid) {
      await transaction.rollback();
      return res.status(400).json({
        message: 'Uma ou mais categorias informadas não existem'
      });
    }

    const product = await Product.create({
      enabled,
      name: name.trim(),
      slug: slug.trim(),
      use_in_menu,
      stock,
      description,
      price,
      price_with_discount
    }, { transaction });

    if (images?.length) {
      await ProductImage.bulkCreate(
        images.map(image => ({ ...image, product_id: product.id })),
        { transaction }
      );
    }

    if (options?.length) {
      await ProductOption.bulkCreate(
        options.map(option => ({ ...option, product_id: product.id })),
        { transaction }
      );
    }

    if (categoryIds?.length) {
      await product.setCategories(categoryIds, { transaction });
    }

    await transaction.commit();

    const createdProduct = await Product.findByPk(product.id, {
      include: includes
    });

    return res.status(201).json(createdProduct);
  } catch (error) {
    if (!transaction.finished) await transaction.rollback();

    console.error(error);
    return res.status(500).json({ message: 'Erro interno do servidor' });
  }
}

async function updateProduct(req, res) {
  const transaction = await Product.sequelize.transaction();

  try {
    const product = await Product.findByPk(req.params.id, { transaction });

    if (!product) {
      await transaction.rollback();
      return res.status(404).json({ message: 'Produto não encontrado' });
    }

    const errors = validateProduct(req.body, true);

    if (errors.length) {
      await transaction.rollback();
      return res.status(400).json({ message: 'Dados inválidos', errors });
    }

    const {
      enabled,
      name,
      slug,
      use_in_menu,
      stock,
      description,
      price,
      price_with_discount,
      images,
      options,
      categoryIds
    } = req.body;

    const finalPrice = price ?? product.price;
    const finalDiscount = price_with_discount ?? product.price_with_discount;

    if (finalDiscount > finalPrice) {
      await transaction.rollback();
      return res.status(400).json({
        message: 'Preço com desconto não pode ser maior que o preço original'
      });
    }

    const categoriesValid = await validateCategories(categoryIds);

    if (!categoriesValid) {
      await transaction.rollback();
      return res.status(400).json({
        message: 'Uma ou mais categorias informadas não existem'
      });
    }

    await product.update({
      enabled: enabled ?? product.enabled,
      name: name !== undefined ? name.trim() : product.name,
      slug: slug !== undefined ? slug.trim() : product.slug,
      use_in_menu: use_in_menu ?? product.use_in_menu,
      stock: stock ?? product.stock,
      description: description ?? product.description,
      price: finalPrice,
      price_with_discount: finalDiscount
    }, { transaction });

    if (images !== undefined) {
      await ProductImage.destroy({
        where: { product_id: product.id },
        transaction
      });

      if (images.length) {
        await ProductImage.bulkCreate(
          images.map(image => ({ ...image, product_id: product.id })),
          { transaction }
        );
      }
    }

    if (options !== undefined) {
      await ProductOption.destroy({
        where: { product_id: product.id },
        transaction
      });

      if (options.length) {
        await ProductOption.bulkCreate(
          options.map(option => ({ ...option, product_id: product.id })),
          { transaction }
        );
      }
    }

    if (categoryIds !== undefined) {
      await product.setCategories(categoryIds, { transaction });
    }

    await transaction.commit();

    const updatedProduct = await Product.findByPk(product.id, {
      include: includes
    });

    return res.status(200).json(updatedProduct);
  } catch (error) {
    if (!transaction.finished) await transaction.rollback();

    console.error(error);
    return res.status(500).json({ message: 'Erro interno do servidor' });
  }
}

async function deleteProduct(req, res) {
  const transaction = await Product.sequelize.transaction();

  try {
    const product = await Product.findByPk(req.params.id, { transaction });

    if (!product) {
      await transaction.rollback();
      return res.status(404).json({ message: 'Produto não encontrado' });
    }

    await product.setCategories([], { transaction });

    await ProductImage.destroy({
      where: { product_id: product.id },
      transaction
    });

    await ProductOption.destroy({
      where: { product_id: product.id },
      transaction
    });

    await product.destroy({ transaction });

    await transaction.commit();

    return res.status(200).json({
      message: 'Produto excluído com sucesso'
    });
  } catch (error) {
    if (!transaction.finished) await transaction.rollback();

    console.error(error);
    return res.status(500).json({ message: 'Erro interno do servidor' });
  }
}

module.exports = {
  getAllProducts,
  getProductById,
  searchProducts,
  createProduct,
  updateProduct,
  deleteProduct
};
