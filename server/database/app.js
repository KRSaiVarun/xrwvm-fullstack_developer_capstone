
const express = require('express');
const mongoose = require('mongoose');
const fs = require('fs');
const cors = require('cors');

const app = express();
const port = 3030;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Load sample data
const reviews_data = JSON.parse(
  fs.readFileSync('reviews.json', 'utf8')
);

const dealerships_data = JSON.parse(
  fs.readFileSync('dealerships.json', 'utf8')
);

// MongoDB models
const Reviews = require('./review');
const Dealerships = require('./dealership');

// Escape special characters in regular expressions
function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Initialize database without deleting existing records
async function initializeDatabase() {
  const reviewCount = await Reviews.countDocuments();

  if (reviewCount === 0) {
    await Reviews.insertMany(reviews_data.reviews);
    console.log('Sample reviews inserted.');
  } else {
    console.log(`Existing reviews preserved: ${reviewCount}`);
  }

  const dealershipCount = await Dealerships.countDocuments();

  if (dealershipCount === 0) {
    await Dealerships.insertMany(dealerships_data.dealerships);
    console.log('Sample dealerships inserted.');
  } else {
    console.log(`Existing dealerships preserved: ${dealershipCount}`);
  }

  // Ensure review IDs remain unique
  await Reviews.collection.createIndex(
    { id: 1 },
    { unique: true }
  );

  // Initialize the atomic review ID counter
  const latestReview = await Reviews.findOne()
    .sort({ id: -1 })
    .select({ id: 1 })
    .lean();

  const maximumId = latestReview ? latestReview.id : 0;

  await mongoose.connection.collection('counters')
    .findOneAndUpdate(
      { _id: 'reviewId' },
      { $max: { seq: maximumId } },
      { upsert: true, returnDocument: 'after' }
    );

  console.log('Database initialization completed.');
}

// Home route
app.get('/', (req, res) => {
  res.send('Welcome to the Mongoose API');
});

// Fetch all reviews
app.get('/fetchReviews', async (req, res) => {
  try {
    const documents = await Reviews.find();
    res.json(documents);
  } catch (error) {
    console.error('Error fetching reviews:', error);
    res.status(500).json({
      error: 'Error fetching reviews'
    });
  }
});

// Fetch reviews by dealership
app.get('/fetchReviews/dealer/:id', async (req, res) => {
  try {
    const dealershipId = Number(req.params.id);

    if (!Number.isInteger(dealershipId)) {
      return res.status(400).json({
        error: 'Invalid dealership ID'
      });
    }

    const documents = await Reviews.find({
      dealership: dealershipId
    });

    res.json(documents);
  } catch (error) {
    console.error('Error fetching dealership reviews:', error);
    res.status(500).json({
      error: 'Error fetching dealership reviews'
    });
  }
});

// Fetch all dealerships
app.get('/fetchDealers', async (req, res) => {
  try {
    const documents = await Dealerships.find();
    res.json(documents);
  } catch (error) {
    console.error('Error fetching dealerships:', error);
    res.status(500).json({
      error: 'Error fetching dealerships'
    });
  }
});

// Fetch dealerships by state
app.get('/fetchDealers/:state', async (req, res) => {
  try {
    const state = escapeRegex(req.params.state);

    const documents = await Dealerships.find({
      state: {
        $regex: new RegExp('^' + state + '$', 'i')
      }
    });

    res.json(documents);
  } catch (error) {
    console.error('Error fetching dealerships by state:', error);
    res.status(500).json({
      error: 'Error fetching dealerships by state'
    });
  }
});

// Fetch one dealership by ID
app.get('/fetchDealer/:id', async (req, res) => {
  try {
    const dealershipId = Number(req.params.id);

    if (!Number.isInteger(dealershipId)) {
      return res.status(400).json({
        error: 'Invalid dealership ID'
      });
    }

    const document = await Dealerships.findOne({
      id: dealershipId
    });

    if (!document) {
      return res.status(404).json({
        error: 'Dealership not found'
      });
    }

    res.json(document);
  } catch (error) {
    console.error('Error fetching dealership:', error);
    res.status(500).json({
      error: 'Error fetching dealership'
    });
  }
});

// Insert a new review
app.post('/insert_review', async (req, res) => {
  try {
    const data = req.body;

    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      return res.status(400).json({
        error: 'Invalid review data'
      });
    }

    const requiredFields = [
      'name',
      'dealership',
      'review',
      'purchase',
      'purchase_date',
      'car_make',
      'car_model',
      'car_year'
    ];

    for (const field of requiredFields) {
      if (
        data[field] === undefined ||
        data[field] === null ||
        String(data[field]).trim() === ''
      ) {
        return res.status(400).json({
          error: `Missing required field: ${field}`
        });
      }
    }

    const dealershipId = Number(data.dealership);
    const carYear = Number(data.car_year);

    if (!Number.isInteger(dealershipId)) {
      return res.status(400).json({
        error: 'Invalid dealership ID'
      });
    }

    if (!Number.isInteger(carYear)) {
      return res.status(400).json({
        error: 'Invalid car year'
      });
    }

    const purchaseValue =
      data.purchase === true || data.purchase === 'true';

    if (
      data.purchase !== true &&
      data.purchase !== false &&
      data.purchase !== 'true' &&
      data.purchase !== 'false'
    ) {
      return res.status(400).json({
        error: 'Invalid purchase value'
      });
    }

    // Verify dealership exists
    const dealershipExists = await Dealerships.exists({
      id: dealershipId
    });

    if (!dealershipExists) {
      return res.status(404).json({
        error: 'Dealership not found'
      });
    }

    // Atomically generate the next review ID
    const counterResult = await mongoose.connection
      .collection('counters')
      .findOneAndUpdate(
        { _id: 'reviewId' },
        { $inc: { seq: 1 } },
        {
          upsert: true,
          returnDocument: 'after'
        }
      );

    const counter = counterResult.value || counterResult;
    const newId = counter.seq;

    const review = new Reviews({
      id: newId,
      name: String(data.name).trim(),
      dealership: dealershipId,
      review: String(data.review).trim(),
      purchase: purchaseValue,
      purchase_date: String(data.purchase_date),
      car_make: String(data.car_make).trim(),
      car_model: String(data.car_model).trim(),
      car_year: carYear
    });

    const savedReview = await review.save();

    res.status(201).json(savedReview);

  } catch (error) {
    console.error('Error inserting review:', error);

    res.status(500).json({
      error: 'Error inserting review'
    });
  }
});

// Start server only after MongoDB initialization
async function startServer() {
  try {
    await mongoose.connect('mongodb://mongo_db:27017/', {
      dbName: 'dealershipsDB'
    });

    console.log('Connected to MongoDB.');

    await initializeDatabase();

    app.listen(port, '0.0.0.0', () => {
      console.log(`Server is running on port ${port}`);
    });

  } catch (error) {
    console.error('Server initialization failed:', error);
    process.exit(1);
  }
}

startServer();
