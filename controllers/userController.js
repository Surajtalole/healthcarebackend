const User = require("../models/userModel");
const jwt = require("jsonwebtoken");

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "1d" });
}

exports.registerUser = async (req, res) => {
    const { email, password, confirmPassword } = req.body;

    if (!email) {
        return res.status(400).json({  
            status: "false",
            message: "Email is required"  
        });
    }
    if (!password) {
        return res.status(400).json({  
            status: "false",
            message: "Password is required"  
        });
    }
    if (!confirmPassword) {
        return res.status(400).json({  
            status: "false",
            message: "Confirm Password is required"  
        });
    }

    if (password !== confirmPassword) {
        return res.status(400).json({
            status: "false",
            message: "Passwords do not match"
        });
    }

    try {
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({
                status: "false",  
                message: "User already exists"
            });
        }

        const user = await User.create({ email, password });
        res.status(201).json({
            status: "success",
            data: {
                _id: user._id,
                email: user.email,
                token: generateToken(user._id),
            }
        });
    } catch (err) {
        res.status(500).json({
            status: "error",
            message: err.message
        });
    }
};

exports.loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });
    if (user && (await user.matchPassword(password))) {
      res.json({
        status: "success",
        data: {
          _id: user._id,
          email: user.email,
          token: generateToken(user._id),
        }
      });
    } else {
      res.status(401).json({ 
        status: "error",
        message: "Invalid email or password" 
      });
    }
  } catch (err) {
    res.status(500).json({ 
      status: "error",
      message: err.message 
    });
  }
};