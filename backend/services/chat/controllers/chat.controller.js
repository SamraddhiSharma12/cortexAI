import Conversation from "../models/coversation.model.js"
import Message from "../models/message.model.js"
import mongoose from "mongoose"

const owns = (id, userId) =>
  userId && mongoose.isValidObjectId(id) && Conversation.exists({ _id: id, userId })

export const createConversation=async (req,res) => {
  try {
    const userId=req.headers["x-user-id"]
    console.log("userId",userId)
    const conversation=await Conversation.create({
        userId:userId
    })

    return res.status(200).json(conversation)
  } catch (error) {
     return res.status(500).json({message:`create conversation error ${error}`})
  }
}

export const getConversations=async (req,res) => {
  try {
    const userId=req.headers["x-user-id"]
    console.log("userId",userId)
    const conversations=await Conversation.find({
        userId:userId
    }).sort({updatedAt:-1})

    return res.status(200).json(conversations)
  } catch (error) {
     return res.status(500).json({message:`get conversation error ${error}`})
  }
}

export const updateConversation=async (req,res) => {
  try {
    const {id,title}=req.body
    if (!(await owns(id, req.headers["x-user-id"]))) return res.status(404).json({ message: "not found" })

    const conversation=await Conversation.findByIdAndUpdate(id,{
        title
    })

    return res.status(200).json(conversation)
  } catch (error) {
     return res.status(500).json({message:`update conversation error ${error}`})
  }
}


export const saveMessage = async (req, res) => {
    try {
        const {
            conversationId,
            role,
            content,
            images,
            artifacts
        } = req.body

        // Verify conversation ownership before writing to database
        if (!(await owns(conversationId, req.headers["x-user-id"]))) {
            return res.status(404).json({
                message: "not found"
            })
        }

        const message = await Message.create({
            conversationId,
            content,
            role,
            images,
            artifacts
        })

        return res.status(200).json(message)

    } catch (error) {
        return res.status(500).json({
            message: `save message error ${error}`
        })
    }
}


export const getMessages=async (req,res) => {
    try {
        
        const messages=await Message.find({
            conversationId:req.params.conversationId   
        })
        if (!(await owns(req.params.conversationId, req.headers["x-user-id"]))) return res.status(404).json({ message: "not found" })
        return res.status(200).json(messages)
    } catch (error) {
        return res.status(500).json({message:`get messages error ${error}`})
    }
}


