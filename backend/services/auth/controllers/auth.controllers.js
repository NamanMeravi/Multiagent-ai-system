import User from "../models/auth.model.js";
import bcrypt from "bcryptjs";
import { createSession, deleteSession } from "../../../shared/redis/session.js";

import jwt from 'jsonwebtoken'

// Shared cookie settings. `secure` (HTTPS-only) is turned on in production;
// maxAge matches the 1-day JWT lifetime so the cookie and token expire together.
const cookieOptions = {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 24 * 60 * 60 * 1000
}

// Creates a Redis session, signs a JWT that carries the session id (sid), and sets the cookie
const startSession = async(req, res, user)=>{
    const sid = await createSession(user, {
        ip: req.ip,
        userAgent: req.get("user-agent")
    })

    const token = jwt.sign({id:user._id,username:user.username,sid},process.env.JWT_KEY,{
        expiresIn:"1d"
    })

    res.cookie("token",token,cookieOptions);
}

export const signup = async(req,res,next)=>{
    try {
        const {username,email,password} = req.body;

    if(!username || !email || !password){
        return res.status(400).json({
            message:"Please provide all field"
        })
    }

    const userexist = await User.findOne({
        $or:[{username},{email}]
    });

    if(userexist){
        return res.status(409).json({
            message:"user already exist"
        })
    }

    const hash = await bcrypt.hash(password,10);

    const user = await User.create({

        username,
        email,
        password:hash
    }
    )


    await startSession(req, res, user)

    res.status(201).json({
        message:"User registered successfully",
        user:{
            id:user._id,
            username:user.username,
            email:user.email
        }
    })
    } catch (error) {
        console.log(error, "error in signup controller");
        return res.status(500).json({
            message:"Unable to register user"
        })
    }

}


export const login = async(req,res,next)=>{
  try {
      
    const {email,password} = req.body;

    if(!email || !password){
        return res.status(400).json({
            message:"Please provide email and password"
        })
    }

    const user = await User.findOne({email}).select('+password');

    if(!user){
        return res.status(400).json({
            message:"Invalid email or password"
        })
    }


    const isPasswordValid = await bcrypt.compare(password,user.password);
    
    if(!isPasswordValid){
        return res.status(400).json({
            message:"Invalid email or password"
        })
    }

    await startSession(req, res, user)

    res.status(200).json({
        message:"User logged in successfully",
        user:{
            id:user._id,
            username:user.username,
            email:user.email
        }
    })


  } catch (error) {
    console.log(error, "error in login controller");
    return res.status(500).json({
        message:"Unable to login"
    })
  }
}


export const logout = async(req, res)=> {
    const token = req.cookies?.token

    if (token) {
        try {
            // ignoreExpiration: still clean up the session if the JWT just expired
            const { sid } = jwt.verify(token, process.env.JWT_KEY, { ignoreExpiration: true })
            await deleteSession(sid)
        } catch (error) {
            // Invalid/tampered token: there is no session to delete, just clear the cookie
        }
    }

    res.clearCookie("token",cookieOptions)

    res.status(200).json({
        message: "User logged out successfully"
    })
}


export const getMe = async(req, res)=> {
    try {
        const user = await User.findById(req.user.id)

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            })
        }

        return res.status(200).json({
            message: "User details fetched successfully",
            user: {
                id: user._id,
                username: user.username,
                email: user.email
            }
        })
    } catch (error) {
        console.log(error, "error in getMe controller")
        return res.status(500).json({
            message: "Unable to fetch user details"
        })
    }
}


