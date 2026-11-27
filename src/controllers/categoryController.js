
const { Op } = require('sequelize');
const { Category } = require('../models');

const allowedFields = [
  'id',
  'name',
  'slug',
  'use_in_menu',
  'createdAt',
  'updatedAt'
];

function validateCategory(data, partial = false) {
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

  if (
    data.use_in_menu !== undefined &&
    typeof data.use_in_menu !== 'boolean'
  ) {
    errors.push('use_in_menu deve ser booleano');
  }

  return errors;
}

async function getAllCategories(req, res) {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 100);
    const offset = (page - 1) * limit;
    const orderBy = req.query.orderBy || 'id';
    const order = req.query.order?.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

    if (!['id', 'name', 'slug', 'createdAt'].includes(orderBy)) {
      return res.status(400).json({
        message: 'Campo de ordenação inválido'
      });
    }

    const where = {};

    if (req.query.name) {
      where.name = { [Op.like]: `%${req.query.name}%` };
    }

    if (req.query.use_in_menu !== undefined) {
      if (!['true', 'false'].includes(req.query.use_in_menu)) {
        return res.status(400).json({
          message: 'Filtro use_in_menu deve ser true ou false'
        });
      }

      where.use_in_menu = req.query.use_in_menu === 'true';
    }

    let attributes = allowedFields;

    if (req.query.fields) {
      attributes = req.query.fields.split(',').map(field => field.trim());

      if (attributes.length === 0 || attributes.some(field => !allowedFields.includes(field))) {
        return res.status(400).json({
          message: 'Um ou mais campos solicitados são inválidos'
        });
      }
    }

    const { count, rows } = await Category.findAndCountAll({
      where,
      attributes,
      limit,
      offset,
      order: [[orderBy, order]]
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
    return res.status(500).json({
      message: 'Erro interno do servidor'
    });
  }
}

async function getCategoryById(req, res) {
  try {
    const category = await Category.findByPk(req.params.id);

    if (!category) {
      return res.status(404).json({
        message: 'Categoria não encontrada'
      });
    }

    return res.status(200).json(category);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: 'Erro interno do servidor'
    });
  }
}

async function searchCategories(req, res) {
  try {
    const { name } = req.query;

    if (!name || !name.trim()) {
      return res.status(400).json({
        message: 'Informe um nome para pesquisar'
      });
    }

    const categories = await Category.findAll({
      where: {
        name: { [Op.like]: `%${name.trim()}%` }
      }
    });

    return res.status(200).json(categories);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: 'Erro interno do servidor'
    });
  }
}

async function createCategory(req, res) {
  try {
    const errors = validateCategory(req.body);

    if (errors.length) {
      return res.status(400).json({
        message: 'Dados inválidos',
        errors
      });
    }

    const category = await Category.create({
      name: req.body.name.trim(),
      slug: req.body.slug.trim(),
      use_in_menu: req.body.use_in_menu ?? false
    });

    return res.status(201).json(category);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: 'Erro interno do servidor'
    });
  }
}

async function updateCategory(req, res) {
  try {
    const category = await Category.findByPk(req.params.id);

    if (!category) {
      return res.status(404).json({
        message: 'Categoria não encontrada'
      });
    }

    const errors = validateCategory(req.body, true);

    if (errors.length) {
      return res.status(400).json({
        message: 'Dados inválidos',
        errors
      });
    }

    await category.update({
      name: req.body.name !== undefined ? req.body.name.trim() : category.name,
      slug: req.body.slug !== undefined ? req.body.slug.trim() : category.slug,
      use_in_menu: req.body.use_in_menu ?? category.use_in_menu
    });

    return res.status(200).json(category);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: 'Erro interno do servidor'
    });
  }
}

async function deleteCategory(req, res) {
  try {
    const category = await Category.findByPk(req.params.id);

    if (!category) {
      return res.status(404).json({
        message: 'Categoria não encontrada'
      });
    }

    await category.destroy();

    return res.status(200).json({
      message: 'Categoria excluída com sucesso'
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: 'Erro interno do servidor'
    });
  }
}

module.exports = {
  getAllCategories,
  getCategoryById,
  searchCategories,
  createCategory,
  updateCategory,
  deleteCategory
};
