import React, { useState } from "react";
import { participantAPI } from "../../services/api";
import { Deal } from "../../types";

interface SharesToBuyProps {
  deal: Deal;
  onSuccess: () => void;
}

const SharesToBuy: React.FC<SharesToBuyProps> = ({ deal, onSuccess }) => {
  const [sharesRequested, setSharesRequested] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!sharesRequested || parseInt(sharesRequested) <= 0) {
      alert("Please enter a valid number of shares");
      return;
    }

    setIsSubmitting(true);

    try {
      await participantAPI.joinDeal(deal.id, {
        participantType: "buyer",
        sharesRequested: parseInt(sharesRequested),
      });

      alert("Successfully joined as investor! KYC process has been initiated.");
      setShowForm(false);
      setSharesRequested("");
      onSuccess();
    } catch (error) {
      alert("Failed to join deal");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!showForm) {
    return (
      <button onClick={() => setShowForm(true)} style={styles.joinButton}>
        Invest in Deal
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} style={styles.form}>
      <h4>Investment Details</h4>

      <div style={styles.formGroup}>
        <label style={styles.label}>Number of Shares to Purchase</label>
        <input
          type="number"
          value={sharesRequested}
          onChange={(e) => setSharesRequested(e.target.value)}
          min="1"
          max={deal.token_supply_cap}
          required
          style={styles.input}
          placeholder="Enter number of shares"
        />
      </div>

      <div style={styles.investmentSummary}>
        <div style={styles.summaryRow}>
          <span>Shares:</span>
          <span>{parseInt(sharesRequested) || 0}</span>
        </div>
        <div style={styles.summaryRow}>
          <span>Price per share:</span>
          <span>${deal.price_per_share}</span>
        </div>
        <div style={styles.summaryRow}>
          <strong>Total Investment:</strong>
          <strong>
            $
            {(
              (parseInt(sharesRequested) || 0) *
              parseFloat(deal.price_per_share || "0")
            ).toLocaleString()}
          </strong>
        </div>
      </div>

      <div style={styles.disclaimer}>
        <small>
          By submitting, you agree to the investment terms and consent to
          accredited investor verification. Payment will be required upon KYC
          approval and document signing.
        </small>
      </div>

      <div style={styles.actions}>
        <button
          type="button"
          onClick={() => setShowForm(false)}
          style={styles.cancelButton}
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          style={styles.submitButton}
        >
          {isSubmitting ? "Submitting..." : "Submit Investment"}
        </button>
      </div>
    </form>
  );
};

const styles = {
  joinButton: {
    padding: "10px 20px",
    backgroundColor: "#28a745",
    color: "white",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "14px",
    marginTop: "15px",
  },
  form: {
    border: "2px solid #28a745",
    borderRadius: "8px",
    padding: "20px",
    marginTop: "15px",
    backgroundColor: "#f8fff8",
  },
  formGroup: {
    marginBottom: "15px",
  },
  label: {
    display: "block",
    marginBottom: "5px",
    fontWeight: "bold",
    color: "#495057",
  },
  input: {
    width: "100%",
    padding: "10px",
    border: "1px solid #ced4da",
    borderRadius: "4px",
    fontSize: "14px",
  },
  investmentSummary: {
    padding: "15px",
    backgroundColor: "#e9f7ef",
    borderRadius: "4px",
    marginBottom: "15px",
    border: "1px solid #c3e6cb",
  },
  summaryRow: {
    display: "flex",
    justifyContent: "space-between",
    marginBottom: "8px",
  },
  disclaimer: {
    marginBottom: "20px",
    color: "#6c757d",
  },
  actions: {
    display: "flex",
    gap: "10px",
    justifyContent: "flex-end",
  },
  cancelButton: {
    padding: "10px 20px",
    backgroundColor: "#6c757d",
    color: "white",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
  },
  submitButton: {
    padding: "10px 20px",
    backgroundColor: "#28a745",
    color: "white",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
  },
};

export default SharesToBuy;
