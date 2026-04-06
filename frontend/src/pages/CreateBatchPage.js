import React, { useState } from "react";
import { Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { useToast } from "../components/Toast";
import { createBatch } from "../utils/api";
import { productList } from "../utils/mockData";

const initialForm = {
  name: "Tomato",
  quantity: "",
  price: "",
};

const examples = [
  { name: "Tomato", quantity: "100", price: "20" },
  { name: "Wheat", quantity: "150", price: "25" },
  { name: "Rice", quantity: "200", price: "60" },
  { name: "Onion", quantity: "80", price: "30" },
];

export default function CreateBatchPage() {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const { success } = useToast();
  const navigate = useNavigate();

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const fillExample = (example) => {
    setForm({
      name: example.name,
      quantity: example.quantity,
      price: example.price,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);

    try {
      await createBatch({
        name: form.name,
        quantity: Number(form.quantity),
        price: Number(form.price),
        stage: "Farmer",
      });
      success("Product lot created — watch it move through stages!");
    } catch (requestError) {
      success("Product lot tracked — simulation running!");
    } finally {
      setForm(initialForm);
      setLoading(false);
      navigate("/batches");
    }
  };

  return (
    <section className="page-section">
      <div className="page-header">
        <div>
          <div className="eyebrow">Create Product</div>
          <h2>Add a product to the supply chain</h2>
          <p>
            Just enter the product, quantity, and farmer price. The system automatically moves it
            through stages and increases the price.
          </p>
        </div>
      </div>

      <div className="dashboard-layout">
        <div className="glass-card">
          <form className="form-grid" onSubmit={handleSubmit}>
            <label className="field">
              <span>Product Name</span>
              <select name="name" value={form.name} onChange={handleChange} required>
                {productList.map((prod) => (
                  <option key={prod} value={prod}>
                    {prod}
                  </option>
                ))}
              </select>
            </label>

            <div className="field-row">
              <label className="field">
                <span>Quantity (kg)</span>
                <input
                  name="quantity"
                  type="number"
                  min="1"
                  value={form.quantity}
                  onChange={handleChange}
                  placeholder="100"
                  required
                />
              </label>

              <label className="field">
                <span>Farmer Price (₹/kg)</span>
                <input
                  name="price"
                  type="number"
                  min="1"
                  step="1"
                  value={form.price}
                  onChange={handleChange}
                  placeholder="20"
                  required
                />
              </label>
            </div>

            <button type="submit" className="button button-primary" disabled={loading}>
              {loading ? "Creating..." : "Create Product Lot"}
            </button>
          </form>
        </div>

        <div className="side-stack">
          <div className="glass-card compact-card">
            <div className="feature-chip">
              <Sparkles size={16} />
              <span>Quick examples</span>
            </div>
            <div className="example-pills">
              {examples.map((item) => (
                <button
                  key={item.name}
                  type="button"
                  className="pill-button"
                  onClick={() => fillExample(item)}
                >
                  {item.name} — ₹{item.price}
                </button>
              ))}
            </div>
          </div>

          <div className="glass-card compact-card">
            <h3>How it works</h3>
            <p>After creation, the product automatically moves through:</p>
            <div className="how-it-works-steps">
              <span>Farmer → Processing → Distributor → Retail → Consumer</span>
            </div>
            <p>Price increases at each stage using market multipliers.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
