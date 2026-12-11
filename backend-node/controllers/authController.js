
const User = require("../models/User");
const jwt = require("jsonwebtoken");

const loginUser = async (req, res) => {
  try {
    const { username, password } = req.body;

    // Validate input
    if (!username || !password) {
      return res.status(400).json({
        message: "Please enter username and password"
      });
    }

    // Find user by username
    const user = await User.findOne({ username });

    if (!user || !user.isActive) {
      return res.status(401).json({
        message: "Invalid username or password"
      });
    }

    // Compare entered password with hashed password
    const isMatch = await user.matchPassword(password);

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid username or password"
      });
    }

    // Generate JWT
    const token = jwt.sign(
  { id: user._id, role: user.role },
  process.env.JWT_SECRET,
  { expiresIn: "30m" }
);

    res.status(200).json({
      _id: user._id,
      username: user.username,
      role: user.role,
      token
    });

  } catch (error) {
    console.error("Login error:", error.message);

    res.status(500).json({
      message: "Server error during login"
    });
  }
};

module.exports = { loginUser };
