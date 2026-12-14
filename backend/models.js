import mongoose from 'mongoose';
const { Schema, model } = mongoose;
const text = (max) => ({ type: String, trim: true, maxlength: max, default: '' });

export const User = model('User', new Schema({
  name: { ...text(60), required: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
}, { timestamps: true }));

export const Card = model('Card', new Schema({
  owner: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  slug: { type: String, required: true, unique: true },
  name: { ...text(60), required: true },
  title: text(80), bio: text(200), location: text(60), email: text(80),
  website: text(200), github: text(200), linkedin: text(200),
  skills: text(200), avatar: text(500000),
  theme: { type: String, enum: ['ink', 'coral', 'mint'], default: 'ink' },
  views: { type: Number, default: 0 },
}, { timestamps: true }));
