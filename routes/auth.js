const express = require("express");
const bcrypt = require("bcryptjs");
const db = require("../database/db");

const router = express.Router();

// Register
router.post("/register", async (req,res)=>{
  const {username,email,phone,password} = req.body;
  const hashedPassword = await bcrypt.hash(password,10);
  const sql = "INSERT INTO users (username,email,phone,password) VALUES (?,?,?,?)";
  db.query(sql,[username,email,phone,hashedPassword],(err,result)=>{
    if(err) return res.status(500).json({message:"User registration failed"});
    res.json({message:"User registered successfully"});
  });
});

// Login
router.post("/login", (req,res)=>{
  const {username,password} = req.body;
  const sql = "SELECT * FROM users WHERE username=?";
  db.query(sql,[username], async (err,results)=>{
    if(err) return res.status(500).json({message:"Login failed"});
    if(results.length===0) return res.status(400).json({message:"User not found"});
    const valid = await bcrypt.compare(password,results[0].password);
    if(!valid) return res.status(400).json({message:"Incorrect password"});
    res.json({message:"Login successful", userId:results[0].id, defaultView:results[0].default_view});
  });
});

module.exports = router;