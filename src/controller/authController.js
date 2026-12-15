const { register, login } = require("../service/authService");

const publicUser = (u) => ({
  id: u.id,
  name: u.name,
  email: u.email,
  phone: u.phone,
  role: u.role,
});

const registerUser = async (req, res) => {
  const result = await register(req.valid.body);
  res.status(201).json({
    token: result.token,
    user: publicUser(result.user),
  });
};

const loginUser = async (req, res) => {
  const result = await login(req.valid.body);
  res.json({
    token: result.token,
    user: publicUser(result.user),
  });
};

module.exports = { registerUser, loginUser };
