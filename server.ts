import express from 'express';
import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import crypto from 'crypto'; // 👈 New Import for generating tokens

// 1. Setup
dotenv.config();
const app = express();
app.use(express.json());
app.use(cors());

// 2. Connect to MongoDB
const MONGO_URI = process.env.MONGO_URI || "";

mongoose.connect(MONGO_URI)
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.log("❌ DB Error:", err));

// 3. Define Schemas
interface IOrder {
  orderId: string;
  items: string[];
  total: number;
  date: Date;
  status: string;
}

interface IUser {
  email: string;
  password: string;
  name: string;
  orderHistory: IOrder[];
  resetPasswordToken?: string;   // 👈 New Field
  resetPasswordExpires?: Date;   // 👈 New Field
}

const UserSchema = new mongoose.Schema<IUser>({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  name: { type: String, required: true },
  orderHistory: [
    {
      orderId: String,
      items: [String],
      total: Number,
      date: { type: Date, default: Date.now },
      status: String
    }
  ],
  resetPasswordToken: String,    // 👈 Added to Schema
  resetPasswordExpires: Date,    // 👈 Added to Schema
});

const User = mongoose.model<IUser>('User', UserSchema);

// 4. API Routes

// --- EXISTING ROUTES ---

app.post('/signup', async (req: Request, res: Response) => {
  try {
    const { email, password, name } = req.body;
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ message: "User already exists" });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = new User({ email, password: hashedPassword, name, orderHistory: [] });
    await newUser.save();
    res.status(201).json({ message: "User created successfully!" });
  } catch (error) {
    res.status(500).json({ error: "Signup failed" });
  }
});

app.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    console.log("----------------------------------------");
    console.log("🔍 LOGIN ATTEMPT FOR:", email);
    
    const user = await User.findOne({ email });
    if (!user) {
        console.log("❌ User not found in DB");
        return res.status(401).json({ message: "Invalid credentials" });
    }

    console.log("✅ User found!");
    console.log("🔑 Password entered:", password);
    console.log("🔒 Password in DB:", user.password);

    const isMatch = await bcrypt.compare(password, user.password);
    console.log("🧐 Password Match Result:", isMatch);

    if (!isMatch) {
        console.log("❌ Passwords do not match!");
        return res.status(401).json({ message: "Invalid credentials" });
    }

    console.log("🚀 Login Successful!");
    res.json({ message: "Login successful", user: { name: user.name, email: user.email, history: user.orderHistory } });
  } catch (error) {
    console.log("💥 Server Error:", error);
    res.status(500).json({ error: "Login failed" });
  }
});

app.get('/user/:email', async (req: Request, res: Response) => {
  try {
    const user = await User.findOne({ email: req.params.email });
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ name: user.name, email: user.email, orderHistory: user.orderHistory });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch profile" });
  }
});

app.post('/add-order', async (req: Request, res: Response) => {
  try {
    const { email, orderDetails } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });
    user.orderHistory.push(orderDetails);
    await user.save();
    res.json({ message: "Order saved successfully!" });
  } catch (error) {
    res.status(500).json({ error: "Failed to save order" });
  }
});

app.post('/update-order', async (req: Request, res: Response) => {
  try {
    const { email, orderId, status } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });
    const order = user.orderHistory.find(o => o.orderId === orderId);
    if (order) {
      order.status = status;
      await user.save();
      res.json({ message: "Order status updated!" });
    } else {
      res.status(404).json({ message: "Order not found" });
    }
  } catch (error) {
    res.status(500).json({ error: "Failed to update status" });
  }
});

// --- 🆕 NEW FORGOT PASSWORD ROUTES ---

// Step 1: Request Token
app.post('/forgot-password', async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });

    // Generate Token
    const token = crypto.randomBytes(20).toString('hex');
    user.resetPasswordToken = token;
    user.resetPasswordExpires = new Date(Date.now() + 3600000); // 1 Hour
    await user.save();

    // 🛑 DEMO MODE: Log to console instead of Email
    console.log("==================================================");
    console.log("🔒 SECURITY ALERT: Password Reset Requested");
    console.log(`📧 To: ${email}`);
    console.log(`🔑 RESET TOKEN: ${token}`);
    console.log("==================================================");

    res.json({ message: "Reset token generated. Check server console!" });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
});

// Step 2: Reset Password
app.post('/reset-password', async (req: Request, res: Response) => {
  try {
    const { token, newPassword } = req.body;
    const user = await User.findOne({ 
      resetPasswordToken: token, 
      resetPasswordExpires: { $gt: Date.now() } 
    });

    if (!user) return res.status(400).json({ message: "Token is invalid or has expired." });

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);

    // Clear token
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    res.json({ message: "Password successfully updated!" });
  } catch (error) {
    res.status(500).json({ error: "Reset failed" });
  }
});

const PORT = 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));