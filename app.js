const path = require('path');
require('dotenv').config();
//External Module
const express = require('express');
const session = require('express-session');

//Local Module
const storeRouter = require('./routes/storeRouter');
const { hostRouter } = require('./routes/hostRouter');
const rootDir = require('./utils/pathUtil');
const { notFound } = require('./controllers/error');
const { default: mongoose } = require('mongoose');
const authRouter = require('./routes/authRouter');
const MongoDBStore = require('connect-mongodb-session')(session);
const DB_PATH = process.env.MONGO_URI;




const app = express();
const cookieParser = require('cookie-parser');
app.use(cookieParser());

app.use(express.static("public"));

app.set('view engine', 'ejs');
//if we want to use different folder then use different name in first parameter
app.set('views', 'views');
const store = new MongoDBStore({
  uri: DB_PATH,
  collection: 'sessions'
})

app.use(express.urlencoded());
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: true,
  store: store,
}));

// app.use((req, res, next) => {
//   req.isLoggedIn = req.session.isLoggedIn
//   next();
// })

app.use((req, res, next) => {
  // console.log('Cookie check middleware',req.get('Cookie'));
  req.isLoggedIn = req.session.isLoggedIn;
  next();
})
app.use(authRouter);
app.use(storeRouter);
app.use('/host', (req, res, next) => {
  if (req.isLoggedIn) {
    next();
  } else {
    res.redirect('/login');
  }
});

app.use("/host", hostRouter);

app.use(express.static(path.join(rootDir, 'public')));

app.use(notFound);

const PORT = process.env.PORT;
// mongoConnect(() => {
//   app.listen(PORT, () => {
//     console.log(`Server running on address http://localhost:${PORT}`);
//   });
// })



mongoose.connect(DB_PATH).then(() => {
  console.log("Connected to mongo")
  app.listen(PORT, () => {
    console.log(`Server running on address http://localhost:${PORT}`);
  });
}).catch(err => {
  console.log('Error while connecting to Mongo', err);
});