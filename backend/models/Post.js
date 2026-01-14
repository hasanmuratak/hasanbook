const mongoose = require('mongoose');

const postSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            
        },
        content: {
            type: String,
            required: false
        },
        likes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
        comments: [
            {
                user: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "User",
                    required: true
                },
                text: {
                    type: String,
                    required: true
                },
                createdAt: {
                    type: Date,
                    default: Date.now
                }
            }
        ],
        media: {
            type: String,
            required: false // medya adı veya yolu
        },
        mediaType : {
            type : String //  
        }
    },
    { timestamps: true }

);

module.exports = mongoose.model("Post", postSchema);