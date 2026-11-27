
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { User } = require('../models');

async function getUserById(req, res) {
  try {
    const user = await User.findByPk(req.params.id, {
      attributes: ['id', 'firstname', 'surname', 'email']
    });

    if (!user) {
      return res.status(404).json({
        message: 'Usuário não encontrado'
      });
    }

    return res.status(200).json(user);
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: 'Erro interno do servidor'
    });
  }
}

async function createUser(req, res) {
  try {
    const {
      firstname,
      surname,
      email,
      password,
      confirmPassword
    } = req.body;

    if (!firstname || !surname || !email || !password || !confirmPassword) {
      return res.status(400).json({
        message: 'Todos os campos são obrigatórios'
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        message: 'As senhas não coincidem'
      });
    }

    const existingUser = await User.findOne({
      where: { email }
    });

    if (existingUser) {
      return res.status(400).json({
        message: 'Este e-mail já está cadastrado'
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      firstname,
      surname,
      email,
      password: hashedPassword
    });

    return res.status(201).json({
      id: user.id,
      firstname: user.firstname,
      surname: user.surname,
      email: user.email
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: 'Erro interno do servidor'
    });
  }
}

async function updateUser(req, res) {
  try {
    const user = await User.findByPk(req.params.id);

    if (!user) {
      return res.status(404).json({
        message: 'Usuário não encontrado'
      });
    }

    if (Number(req.params.id) !== req.userId) {
      return res.status(403).json({
        message: 'Você não tem permissão para atualizar este usuário'
      });
    }

    const {
      firstname,
      surname,
      email,
      password,
      confirmPassword
    } = req.body;

    if (password && password !== confirmPassword) {
      return res.status(400).json({
        message: 'As senhas não coincidem'
      });
    }

    if (email && email !== user.email) {
      const existingUser = await User.findOne({
        where: { email }
      });

      if (existingUser) {
        return res.status(400).json({
          message: 'Este e-mail já está cadastrado'
        });
      }
    }

    const updatedData = {
      firstname: firstname ?? user.firstname,
      surname: surname ?? user.surname,
      email: email ?? user.email
    };

    if (password) {
      updatedData.password = await bcrypt.hash(password, 10);
    }

    await user.update(updatedData);

    return res.status(200).json({
      id: user.id,
      firstname: user.firstname,
      surname: user.surname,
      email: user.email
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: 'Erro interno do servidor'
    });
  }
}

async function deleteUser(req, res) {
  try {
    const user = await User.findByPk(req.params.id);

    if (!user) {
      return res.status(404).json({
        message: 'Usuário não encontrado'
      });
    }

    if (Number(req.params.id) !== req.userId) {
      return res.status(403).json({
        message: 'Você não tem permissão para excluir este usuário'
      });
    }

    await user.destroy();

    return res.status(200).json({
      message: 'Usuário excluído com sucesso'
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: 'Erro interno do servidor'
    });
  }
}

async function generateToken(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: 'E-mail e senha são obrigatórios'
      });
    }

    const user = await User.findOne({
      where: { email }
    });

    if (!user) {
      return res.status(400).json({
        message: 'E-mail ou senha incorretos'
      });
    }

    const passwordMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatch) {
      return res.status(400).json({
        message: 'E-mail ou senha incorretos'
      });
    }

    const token = jwt.sign(
      { id: user.id },
      process.env.JWT_SECRET
    );

    return res.status(200).json({ token });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: 'Erro interno do servidor'
    });
  }
}

module.exports = {
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  generateToken
};
