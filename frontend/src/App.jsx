import { useEffect, useState } from "react";
import "./App.css";
import API from "./services/api";
import Auth from "./components/Auth";

const initialForm = {
  title: "",
  description: "",
  category: "Electronics",
  type: "lost",
  location: "",
  date: new Date().toLocaleDateString("en-CA"),
  contactName: "",
  contactEmail: "",
};

function App() {
  const [search, setSearch] = useState("");
  const [items, setItems] = useState([]);
  const [myReports, setMyReports] = useState([]);
  const [myReportsLoading, setMyReportsLoading] = useState(false);
  const [myReportsError, setMyReportsError] = useState("");
  const [showMyReports, setShowMyReports] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("smartfind_user")) || null;
    } catch {
      return null;
    }
  });
  const [showAuth, setShowAuth] = useState(false);
  const [claimingItem, setClaimingItem] = useState(null);
  const [myClaims, setMyClaims] = useState([]);
  const [receivedClaims, setReceivedClaims] = useState([]);
  const [claimsLoading, setClaimsLoading] = useState(false);
  const [claimsError, setClaimsError] = useState("");
  const [showClaims, setShowClaims] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState("");

  const categories = [
    { name: "Electronics", count: "Devices & gadgets" },
    { name: "Bags", count: "Backpacks & luggage" },
    { name: "Wallets", count: "Wallets & purses" },
    { name: "Accessories", count: "Keys, watches & more" },
  ];

  const fetchItems = async (searchTerm = "") => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/items", {
        params: searchTerm.trim() ? { search: searchTerm.trim() } : {},
      });

      setItems(response.data.items || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load items. Please check the backend."
      );
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const openMyReports = async () => {
    if (!user) {
      setShowAuth(true);
      return;
    }

    setShowMyReports(true);
    setMyReportsLoading(true);
    setMyReportsError("");

    try {
      const response = await API.get("/items/my");
      setMyReports(response.data.items || []);
    } catch (err) {
      setMyReportsError(
        err.response?.data?.message || "Unable to load your reports."
      );
    } finally {
      setMyReportsLoading(false);
    }
  };

  const openClaims = async () => {
    if (!user) {
      setShowAuth(true);
      return;
    }

    setShowClaims(true);
    setShowMyReports(false);
    setClaimsLoading(true);
    setClaimsError("");

    try {
      const [myResponse, receivedResponse] = await Promise.all([
        API.get("/claims/my"),
        API.get("/claims/received"),
      ]);

      setMyClaims(myResponse.data.claims || []);
      setReceivedClaims(receivedResponse.data.claims || []);
    } catch (err) {
      setClaimsError(
        err.response?.data?.message || "Unable to load claims."
      );
    } finally {
      setClaimsLoading(false);
    }
  };
  const handleClaimDecision = async (claimId, decision) => {
    const action = decision === "approved" ? "approve" : "reject";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} this claim?`
    );

    if (!confirmed) return;

    try {
      await API.patch(`/claims/${claimId}/decision`, { decision });

      window.alert(`Claim ${decision} successfully!`);

      const [myResponse, receivedResponse] = await Promise.all([
        API.get("/claims/my"),
        API.get("/claims/received"),
      ]);

      setMyClaims(myResponse.data.claims || []);
      setReceivedClaims(receivedResponse.data.claims || []);

      await fetchItems(search);
      await openMyReports();
    } catch (err) {
      setClaimsError(
        err.response?.data?.message || "Unable to process claim decision."
      );
    }
  };
  const handleResolve = async (itemId) => {
    const confirmed = window.confirm("Mark this report as resolved?");
    if (!confirmed) return;

    try {
      await API.patch(`/items/${itemId}/resolve`);
      await openMyReports();
      await fetchItems(search);
    } catch (err) {
      setMyReportsError(
        err.response?.data?.message || "Unable to resolve this report."
      );
    }
  };
  const handleClaim = async (item) => {
    if (!user) {
      setShowAuth(true);
      return;
    }

    const message = window.prompt(
      `Why are you claiming "${item.title}"?`
    );

    if (message === null) return;

    if (!message.trim() || message.trim().length > 500) {
      window.alert("Please enter a message between 1 and 500 characters.");
      return;
    }

    try {
      setClaimingItem(item._id);

      const response = await API.post("/claims", {
        itemId: item._id,
        message: message.trim(),
      });

      window.alert(response.data.message);
    } catch (err) {
      window.alert(
        err.response?.data?.message || "Unable to submit your claim."
      );
    } finally {
      setClaimingItem(null);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setSearched(true);
    fetchItems(search);
  };

  const openReportForm = (type) => {
    if (!user) {
      setShowAuth(true);
      return;
    }
    setForm({ ...initialForm, type });
    setSuccess("");
    setError("");
    setShowForm(true);
    document.getElementById("report-form")?.scrollIntoView({
      behavior: "smooth",
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      await API.post("/items", form);

      setSuccess("Your item report was submitted successfully!");
      setForm(initialForm);
      setShowForm(false);
      setSearched(false);
      setSearch("");

      await fetchItems();
      document.getElementById("items")?.scrollIntoView({
        behavior: "smooth",
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not submit your report. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="app">
      <nav className="navbar">
        <a className="brand" href="#home">
          <span className="brand-icon">S</span>
          SmartFind
        </a>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#categories">Categories</a>
          <a href="#how-it-works">How it works</a>
        </div>

        <div className="nav-actions">
          {user && (
            <>
              <button className="secondary-btn" onClick={openMyReports}>
                My Reports
              </button>

              <button className="secondary-btn" onClick={openClaims}>
                My Claims
              </button>
            </>
          )}
          <button
            className="login-btn"
            onClick={() => {
              if (user) {
                localStorage.removeItem("smartfind_token");
                localStorage.removeItem("smartfind_user");
                setUser(null);
              } else {
                setShowAuth(true);
              }
            }}
          >
            {user ? "Logout" : "Login"}
          </button>
          <button className="primary-btn" onClick={() => openReportForm("lost")}>
            Get Started
          </button>
        </div>
      </nav>

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <span className="eyebrow">LOST SOMETHING? FOUND SOMETHING?</span>
            <h1>
              Lost it? <span>Find it.</span>
              <br />
              Found it? Return it.
            </h1>
            <p>
              A smarter way to reconnect people with their lost belongings.
              Search, report and help make someone's day.
            </p>

            <form className="search-box" onSubmit={handleSearch}>
              <span></span>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search for keys, bags, electronics..."
              />
              <button type="submit" disabled={loading}>Search</button>
            </form>

            <div className="hero-actions">
              <button
                className="primary-btn"
                onClick={() => openReportForm("lost")}
              >
                Report Lost Item
              </button>
              <button
                className="secondary-btn"
                onClick={() => openReportForm("found")}
              >
                Report Found Item
              </button>
            </div>
          </div>

          <div className="hero-visual">
            <div className="visual-circle"></div>
            <div className="floating-card card-one"> Lost Backpack</div>
            <div className="floating-card card-two"> Item reunited!</div>
            <div className="floating-card card-three"> Found Keys</div>
          </div>
        </section>

        {showForm && (
          <section className="form-section" id="report-form">
            <div className="section-heading">
              <span className="eyebrow">COMMUNITY CONTRIBUTION</span>
              <h2>Report an item</h2>
              <p>Provide the details below to help reconnect an item with its owner.</p>
            </div>

            <form className="report-form" onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Report type</label>
                <select name="type" value={form.type} onChange={handleChange}>
                  <option value="lost">I lost an item</option>
                  <option value="found">I found an item</option>
                </select>
              </div>

              <div className="form-group">
                <label>Item title</label>
                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="e.g. Black leather wallet"
                  required
                  maxLength={100}
                />
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Describe the item and identifying details..."
                  required
                  rows="4"
                  maxLength={1000}
                />
              </div>

              <div className="form-group">
                <label>Category</label>
                <select
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  required
                >
                  <option>Electronics</option>
                  <option>Bags</option>
                  <option>Wallets</option>
                  <option>Accessories</option>
                  <option>Documents</option>
                  <option>Clothing</option>
                  <option>Other</option>
                </select>
              </div>

              <div className="form-group">
                <label>Location</label>
                <input
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  placeholder="Where was it lost or found?"
                  required
                  maxLength={200}
                />
              </div>

              <div className="form-group">
                <label>Date</label>
                <input
                  type="date"
                  name="date"
                  value={form.date}
                  onChange={handleChange}
                  required
                  max={new Date().toLocaleDateString("en-CA")}
                />
              </div>

              <div className="form-group">
                <label>Your name</label>
                <input
                  name="contactName"
                  value={form.contactName}
                  onChange={handleChange}
                  placeholder="Enter your name"
                  required
                  maxLength={100}
                />
              </div>

              <div className="form-group">
                <label>Email address</label>
                <input
                  type="email"
                  name="contactEmail"
                  value={form.contactEmail}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  required
                />
              </div>

              <div className="form-actions">
                <button
                  className="primary-btn"
                  type="submit"
                  disabled={submitting}
                >
                  {submitting ? "Submitting..." : "Submit Report"}
                </button>
                <button
                  className="secondary-btn"
                  type="button"
                  onClick={() => setShowForm(false)}
                  disabled={submitting}
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}

        {showMyReports && (
          <section className="items-section" id="my-reports">
            <div className="section-heading">
              <span className="eyebrow">YOUR ACCOUNT</span>
              <h2>My Reports</h2>
              <p>Items you have reported on SmartFind.</p>
              <button
                className="secondary-btn"
                onClick={() => setShowMyReports(false)}
              >
                Close My Reports
              </button>
            </div>

            {myReportsLoading && <p>Loading your reports...</p>}
            {myReportsError && (
              <p className="error-message">{myReportsError}</p>
            )}
            {!myReportsLoading && !myReportsError && myReports.length === 0 && (
              <p>You haven't submitted any reports yet.</p>
            )}

            {!myReportsLoading && myReports.length > 0 && (
              <div className="category-grid">
                {myReports.map((item) => (
                  <article className="category-card" key={item._id}>
                    <span className="eyebrow">
                      {item.type === "lost" ? "LOST ITEM" : "FOUND ITEM"}
                    </span>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                    <p><strong>Category:</strong> {item.category}</p>
                    <p><strong>Location:</strong> {item.location}</p>
                    <p><strong>Status:</strong> {item.status}</p>
                    <p>
                      <strong>Date:</strong>{" "}
                      {new Date(item.date).toLocaleDateString()}
                    </p>

                    {item.status === "active" && (
                      <button
                        className="primary-btn"
                        onClick={() => handleResolve(item._id)}
                      >
                        Mark as Resolved
                      </button>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {showClaims && (
          <section className="items-section" id="my-claims">
            <div className="section-heading">
              <span className="eyebrow">YOUR ACCOUNT</span>
              <h2>My Claims</h2>
              <p>Track claims you submitted and manage claims received.</p>
              <button
                className="secondary-btn"
                onClick={() => setShowClaims(false)}
              >
                Close My Claims
              </button>
            </div>

            {claimsLoading && <p>Loading claims...</p>}

            {claimsError && (
              <p className="error-message">{claimsError}</p>
            )}

            {!claimsLoading && !claimsError && (
              <>
                <h3>My Submitted Claims</h3>

                {myClaims.length === 0 ? (
                  <p>You haven't submitted any claims yet.</p>
                ) : (
                  <div className="category-grid">
                    {myClaims.map((claim) => (
                      <article className="category-card" key={claim._id}>
                        <h3>{claim.item?.title || "Item unavailable"}</h3>
                        <p>
                          <strong>Location:</strong>{" "}
                          {claim.item?.location || "N/A"}
                        </p>
                        <p><strong>Your message:</strong> {claim.message}</p>
                        <p><strong>Claim status:</strong> {claim.status}</p>
                      </article>
                    ))}
                  </div>
                )}

                <h3>Received Claims</h3>

                {receivedClaims.length === 0 ? (
                  <p>You haven't received any claims yet.</p>
                ) : (
                  <div className="category-grid">
                    {receivedClaims.map((claim) => (
                      <article className="category-card" key={claim._id}>
                        <h3>{claim.item?.title || "Item unavailable"}</h3>
                        <p>
                          <strong>Claimant:</strong>{" "}
                          {claim.claimant?.name || "Unknown"}
                        </p>
                        <p>
                          <strong>Email:</strong>{" "}
                          {claim.claimant?.email || "N/A"}
                        </p>
                        <p><strong>Message:</strong> {claim.message}</p>
                        <p><strong>Status:</strong> {claim.status}</p>

                        {claim.status === "pending" && (
                          <div className="form-actions">
                            <button
                              className="primary-btn"
                              onClick={() =>
                                handleClaimDecision(claim._id, "approved")
                              }
                            >
                              Approve
                            </button>

                            <button
                              className="secondary-btn"
                              onClick={() =>
                                handleClaimDecision(claim._id, "rejected")
                              }
                            >
                              Reject
                            </button>
                          </div>
                        )}
                      </article>
                    ))}
                  </div>
                )}
              </>
            )}
          </section>
        )}

        {success && <p className="success-message" role="status">{success}</p>}

        <section className="items-section" id="items">
          <div className="section-heading">
            <span className="eyebrow">COMMUNITY REPORTS</span>
            <h2>{searched ? "Search results" : "Recently reported items"}</h2>
            <p>Explore the latest lost and found reports.</p>
          </div>

          {loading && <p>Loading items...</p>}
          {error && <p className="error-message" role="alert">{error}</p>}

          {!loading && !error && items.length === 0 && (
            <p>
              {searched
                ? "No matching items found. Try another search."
                : "No items have been reported yet."}
            </p>
          )}

          {!loading && !error && items.length > 0 && (
            <div className="category-grid">
              {items.map((item) => (
                <article className="category-card" key={item._id}>
                  <span className="eyebrow">
                    {item.type === "lost" ? "LOST ITEM" : "FOUND ITEM"}
                  </span>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                  <p><strong>Category:</strong> {item.category}</p>
                  <p><strong>Location:</strong> {item.location}</p>
                  <p>
                    <strong>Date:</strong>{" "}
                    {new Date(item.date).toLocaleDateString()}
                  </p>
                  {item.type === "found" && (
                    <button
                      className="primary-btn"
                      onClick={() => handleClaim(item)}
                      disabled={claimingItem === item._id}
                    >
                      {claimingItem === item._id ? "Submitting..." : "Claim This Item"}
                    </button>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="categories" id="categories">
          <div className="section-heading">
            <span className="eyebrow">EXPLORE ITEMS</span>
            <h2>Browse by category</h2>
            <p>Find what you're looking for faster.</p>
          </div>

          <div className="category-grid">
            {categories.map((category) => (
              <div className="category-card" key={category.name}>
                <span className="category-icon">{category.icon}</span>
                <h3>{category.name}</h3>
                <p>{category.count}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="how-section" id="how-it-works">
          <span className="eyebrow">SIMPLE & EASY</span>
          <h2>How SmartFind works</h2>
          <div className="steps">
            <div><span>01</span><h3>Report an item</h3><p>Share details about something lost or found.</p></div>
            <div><span>02</span><h3>Search & connect</h3><p>Explore reports and identify matching items.</p></div>
            <div><span>03</span><h3>Reunite</h3><p>Connect with the owner and return the item.</p></div>
          </div>
        </section>
      </main>

      {showAuth && (
        <Auth onLogin={setUser} onClose={() => setShowAuth(false)} />
      )}
      <footer>
        <a className="brand" href="#home">SmartFind</a>
        <p>Making lost things found again. © 2026 SmartFind.</p>
      </footer>
    </div>
  );
}

export default App;







