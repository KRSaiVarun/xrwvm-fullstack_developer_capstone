import React, { useState, useEffect, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import "./Dealers.css";
import "../assets/style.css";
import Header from "../Header/Header";

const Dealer = () => {
  const { id } = useParams();

  const [dealer, setDealer] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const isLoggedIn = sessionStorage.getItem("username") !== null;

  const loadDealerData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [dealerResponse, reviewsResponse] = await Promise.all([
        fetch(`/djangoapp/dealer/${id}`),
        fetch(`/djangoapp/reviews/dealer/${id}`)
      ]);

      const dealerData = await dealerResponse.json();
      const reviewsData = await reviewsResponse.json();

      if (!dealerResponse.ok || dealerData.status !== 200) {
        throw new Error("Unable to find this dealership.");
      }

      setDealer(dealerData.dealer?.[0] || null);

      if (!reviewsResponse.ok || reviewsData.status !== 200) {
        throw new Error("Unable to load dealership reviews.");
      }

      setReviews(Array.isArray(reviewsData.reviews) ? reviewsData.reviews : []);
    } catch (err) {
      console.error("Dealer details error:", err);
      setError(err.message || "Unable to load dealership information.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDealerData();
  }, [loadDealerData]);

  return (
    <div className="dealer-page">
      <Header />

      <main className="container mt-4">
        <Link to="/dealers" className="btn btn-outline-secondary mb-3">
          ← Back to Dealers
        </Link>

        {loading && <p>Loading dealership information...</p>}

        {error && <div className="alert alert-danger">{error}</div>}

        {!loading && !error && dealer && (
          <>
            <section className="card p-4 mb-4">
              <h2>{dealer.full_name}</h2>
              <p><strong>City:</strong> {dealer.city}</p>
              <p><strong>Address:</strong> {dealer.address}</p>
              <p><strong>ZIP:</strong> {dealer.zip}</p>
              <p><strong>State:</strong> {dealer.state}</p>

              {isLoggedIn && (
                <div>
                  <Link
                    to={`/postreview/${id}`}
                    className="btn btn-primary"
                  >
                    Write a Review
                  </Link>
                </div>
              )}
            </section>

            <section className="dealer-reviews">
              <h2>Customer Reviews</h2>

              {reviews.length === 0 ? (
                <p>No reviews available for this dealership yet.</p>
              ) : (
                reviews.map((item, index) => (
                  <article
                    className="card p-3 mb-3"
                    key={item.id || index}
                  >
                    <h5>{item.name || "Customer"}</h5>

                    <p>{item.review}</p>

                    <p>
                      <strong>Car:</strong>{" "}
                      {item.car_make || ""} {item.car_model || ""}
                      {item.car_year ? ` (${item.car_year})` : ""}
                    </p>

                    <p>
                      <strong>Purchase date:</strong>{" "}
                      {item.purchase_date || "Not provided"}
                    </p>

                    <p>
                      <strong>Sentiment:</strong>{" "}
                      {item.sentiment || "Not analyzed"}
                    </p>
                  </article>
                ))
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
};

export default Dealer;
