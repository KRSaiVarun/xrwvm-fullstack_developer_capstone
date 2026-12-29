import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import "./Dealers.css";
import "../assets/style.css";
import Header from '../Header/Header';

const PostReview = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [dealer, setDealer] = useState({});
  const [name, setName] = useState(() => {
    const first = sessionStorage.getItem("firstname") || "";
    const last = sessionStorage.getItem("lastname") || "";
    return `${first} ${last}`.trim() ||
      sessionStorage.getItem("username") || "";
  });
  const [review, setReview] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");
  const [date, setDate] = useState("");
  const [purchase, setPurchase] = useState("true");
  const [carmodels, setCarmodels] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const rootUrl = window.location.origin;

    const loadData = async () => {
      try {
        const [dealerResponse, carsResponse] = await Promise.all([
          fetch(`${rootUrl}/djangoapp/dealer/${id}`),
          fetch(`${rootUrl}/djangoapp/get_cars`)
        ]);

        const dealerData = await dealerResponse.json();
        const carsData = await carsResponse.json();

        if (dealerData.status === 200 && dealerData.dealer.length > 0) {
          setDealer(dealerData.dealer[0]);
        }

        if (Array.isArray(carsData.CarModels)) {
          setCarmodels(carsData.CarModels);
        }
      } catch (error) {
        console.error("Unable to load form data:", error);
        alert("Unable to load dealership or car details.");
      }
    };

    loadData();
  }, [id]);

  const postreview = async () => {
    if (
      !name.trim() ||
      !review.trim() ||
      !model ||
      !date ||
      !year ||
      !purchase
    ) {
      alert("Please complete all fields before submitting.");
      return;
    }

    const selectedCar = carmodels.find(
      car => `${car.CarMake}|||${car.CarModel}` === model
    );

    if (!selectedCar) {
      alert("Please select a valid car model.");
      return;
    }

    const carYear = Number(year);

    if (!Number.isInteger(carYear) || carYear < 2015 || carYear > 2023) {
      alert("Please enter a car year between 2015 and 2023.");
      return;
    }

    const reviewData = {
      name: name.trim(),
      dealership: Number(id),
      review: review.trim(),
      purchase: purchase === "true",
      purchase_date: date,
      car_make: selectedCar.CarMake,
      car_model: selectedCar.CarModel,
      car_year: carYear
    };

    setSubmitting(true);

    try {
      const response = await fetch(
        `${window.location.origin}/djangoapp/add_review`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(reviewData)
        }
      );

      const result = await response.json();

      if (response.ok && result.status === 200) {
        alert("Review submitted successfully!");
        navigate(`/dealer/${id}`);
      } else {
        alert(result.error || "Unable to submit your review.");
      }
    } catch (error) {
      console.error("Review submission failed:", error);
      alert("A network error occurred. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="review-page">
      <Header />

      <main className="review-container">
        <div className="review-heading">
          <span className="review-eyebrow">SHARE YOUR EXPERIENCE</span>
          <h1>Write a Review</h1>
          <p>
            Tell others about your experience at{" "}
            <strong>{dealer.full_name || "this dealership"}</strong>.
          </p>
        </div>

        <section className="review-form-card">
          <div className="review-form">
            <div className="review-form-group">
              <label htmlFor="reviewer-name">Your Name</label>
              <input
                id="reviewer-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                required
              />
            </div>

            <div className="review-form-group">
              <label htmlFor="review">Your Review</label>
              <textarea
                id="review"
                rows="6"
                value={review}
                onChange={(e) => setReview(e.target.value)}
                placeholder="Share your experience with this dealership..."
                required
              />
            </div>

            <div className="review-form-group">
              <label>Did you purchase a vehicle from this dealership?</label>
              <div className="purchase-options">
                <label>
                  <input
                    type="radio"
                    name="purchase"
                    value="true"
                    checked={purchase === "true"}
                    onChange={(e) => setPurchase(e.target.value)}
                  />
                  Yes
                </label>

                <label>
                  <input
                    type="radio"
                    name="purchase"
                    value="false"
                    checked={purchase === "false"}
                    onChange={(e) => setPurchase(e.target.value)}
                  />
                  No
                </label>
              </div>
            </div>

            <div className="review-form-grid">
              <div className="review-form-group">
                <label htmlFor="purchase-date">Purchase Date</label>
                <input
                  id="purchase-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </div>

              <div className="review-form-group">
                <label htmlFor="car-model">Car Make and Model</label>
                <select
                  id="car-model"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  required
                >
                  <option value="">Choose a car</option>
                  {carmodels.map((car, index) => (
                    <option
                      key={`${car.CarMake}-${car.CarModel}-${index}`}
                      value={`${car.CarMake}|||${car.CarModel}`}
                    >
                      {car.CarMake} {car.CarModel}
                    </option>
                  ))}
                </select>
              </div>

              <div className="review-form-group">
                <label htmlFor="car-year">Car Year</label>
                <input
                  id="car-year"
                  type="number"
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  placeholder="2015–2023"
                  min="2015"
                  max="2023"
                  required
                />
              </div>
            </div>

            <button
              type="button"
              className="review-submit-button"
              onClick={postreview}
              disabled={submitting}
            >
              {submitting ? "Submitting..." : "Submit Review"}
            </button>
          </div>
        </section>
      </main>
    </div>
  );
};

export default PostReview;
