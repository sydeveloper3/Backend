const User = require("../model/userModel");
const bcrypt = require("bcrypt");
const { createToken } = require("../middleware/auth");

// The password hash must never leave the server.
const withoutPassword = (user) => {
  const { password, ...safeUser } = user.toObject();
  return safeUser;
};

module.exports.register = async (req, res, next) => {
  try {
    const { username, email, password } = req.body;
    // console.log(username, email, password, "Data From user");
    const userNameCheck = await User.findOne({ username });

    if (userNameCheck) {
      return res.json({ msg: "UserName Already Taken", status: false });
    }

    const emailCheck = await User.findOne({ email });

    if (emailCheck) {
      return res.json({ msg: "Email Already used", status: false });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      email,
      username,
      password: hashedPassword,
    });
    return res.json({
      status: true,
      user: withoutPassword(user),
      token: createToken(user._id),
    });
  } catch (err) {
    next(err);
  }
};
module.exports.login = async (req, res, next) => {
  try {
    const { username, password } = req.body;
    //  console.log(username,email,password,"Data From user");
    // await UserModel.find(query).maxTimeMS(30000);
    const user = await User.findOne({ username });

    if (!user) {
      return res.json({ msg: "Incorrect username or password", status: false });
    }
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.json({ msg: "Incorrect username or password", status: false });
    }
    return res.json({
      status: true,
      user: withoutPassword(user),
      token: createToken(user._id),
    });
  } catch (err) {
    next(err);
  }
};
module.exports.setAvatar = async (req, res, next) => {
  try {
    const avatarImage = req.body.image;
    const userData = await User.findByIdAndUpdate(
      req.userId,
      { isAvatarImageSet: true, avatarImage },
      { new: true }
    );
    return res.json({
      isSet: userData.isAvatarImageSet,
      image: userData.avatarImage,
    });
  } catch (err) {
    next(err);
  }
};
module.exports.getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find({ _id: { $ne: req.userId } }).select([
      "email",
      "username",
      "avatarImage",
      "_id",
    ]);
    return res.json(users);
  } catch (err) {
    next(err);
  }
};
