//External Module
const express = require('express');
const storeRouter = express.Router();

const { getHomes, getBookings,getIndex,getFavouriteList,getHomeDetails, postAddToFavourite,removeFromFavourite } = require('../controllers/storeController');

storeRouter.get("/", getIndex);
storeRouter.get("/bookings", getBookings);
storeRouter.get("/homes", getHomes);
storeRouter.get("/favourites", getFavouriteList);
storeRouter.post("/favourites", postAddToFavourite);


storeRouter.get('/homes/:homeId',getHomeDetails);
storeRouter.post('/remove-favourite/:homeId',removeFromFavourite);
module.exports = storeRouter;