const mongoose = require('mongoose');
let bcrypt   = require('bcryptjs');

const userSchema = new mongoose.Schema({
  fullname: {
    type: String,
    required: true
  },
  username: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String,
    required: true,
    enum: ['author','admin']
  }
});

userSchema.pre('save', async function () {
    this.password = await bcrypt.hash(this.password, 10);
});
const User = mongoose.model('User', userSchema);

module.exports = User;