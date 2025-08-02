const { check, validationResult } = require('express-validator');
const User=require('../models/user')
const bcrypt = require('bcryptjs');
const user = require('../models/user');
exports.getLogin=(req,res,next)=>{
    res.render('auth/login',{
        pageTitle:"Login",
        currentPage:"login",
        isLoggedIn:false,
        errors:[],
        oldInput: {
            email: ''
        },
        user: {},
    });
};
exports.getSignUp=(req,res,next)=>{
    res.render('auth/signup',{
        pageTitle:"SignUp",
        currentPage:"signup",
        isLoggedIn:false,
        errors:[],
        oldInput: {
            firstName: '',
            lastName: '',
            email: '',
            userType: ''
        }
    });
};
exports.postLogin=async (req,res,next)=>{
   // console.log(req.body);
    const {email, password} = req.body;
    const user = await User.findOne({email});
    if (!user) {
        return res.status(422).render("auth/login", {
        pageTitle: "Login",
        currentPage: "login",
        isLoggedIn: false,
        errors: ["User does not exist"],
        oldInput: {email},
        user: {},
        });
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
        return res.status(422).render("auth/login", {
        pageTitle: "Login",
        currentPage: "login",
        isLoggedIn: false,
        errors: ["Invalid Password"],
        oldInput: {email},
        user: {},
        });
    }
    req.session.isLoggedIn = true;
    req.session.user = user;
    await req.session.save();

    res.redirect("/");
};
exports.postSignUp=[
    check('firstName')
    .trim()
    .isLength({ min: 2 })
    .withMessage('First name must be at least 2 characters long')
    .matches(/^[A-Za-z]+$/)
    .withMessage('First name must contain only letters'),

    check('lastName')
    .matches(/^[A-Za-z]+$/)
    .withMessage('Last name must contain only letters'),
    
    check('email')
    .isEmail()
    .withMessage('Please enter a valid email address')
    .normalizeEmail(),

    check('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long')
    .matches(/[A-Z]/)
    .withMessage('Password must contain at least one uppercase letter')
    .matches(/[a-z]/)
    .withMessage('Password must contain at least one lowercase letter')
    .matches(/[0-9]/)
    .withMessage('Password must contain at least one number')
    .matches(/[@$!%*?&]/)
    .withMessage('Password must contain at least one special character'),

    check('confirmPassword')
    .trim()
    .custom((value, { req }) => {
        if (value !== req.body.password) {
            throw new Error('Passwords do not match');
        }
        return true;
    }),

    check('userType')
    .notEmpty()
    .isIn(['guest', 'host'])
    .withMessage('Please select a valid user type'),

     check("terms")
    .notEmpty()
    .withMessage("Please accept the terms and conditions")
    .custom((value, {req}) => {
        if (value !== "on") {
        throw new Error("Please accept the terms and conditions");
        }
        return true;
    }),

    (req, res, next) => {
    const {firstName, lastName, email, password, userType} = req.body;
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).render("auth/signup", {
        pageTitle: "Signup",
        currentPage: "signup",
        isLoggedIn: false,
        errors: errors.array().map(err => err.msg),
        oldInput: {firstName, lastName, email, password, userType},
      });
    }
    bcrypt.hash(password, 12)
    .then(hashedPassword => {
        const user = new User({
            firstName,
            lastName,
            email,
            password: hashedPassword,
            userType
        });
        return user.save();
    })
    .then(() => {                      
        res.redirect("/login");
    }).catch(err=>{
        return res.status(422).render("auth/signup", {
        pageTitle: "Signup",
        currentPage: "signup",
        isLoggedIn: false,
        errors: [err.message],
        oldInput: {firstName, lastName, email, password, userType},
      });
    });
    // If validation passes, proceed with signup logic
    //console.log("User signed up successfully");
    //console.log(req.body);
   // req.session.isLoggedIn=true;
    //req.isLoggedIn=true;
    
}];
exports.postLogout=(req,res,next)=>{
    req.session.destroy(()=>{
        res.redirect("/login");
    });
    
}